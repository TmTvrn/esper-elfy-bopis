import bpy, bmesh, math, os, sys
from math import sin, cos, pi, tau, radians, atan2, sqrt
from mathutils import Vector, Matrix, Euler
from pathlib import Path

HERE = Path(__file__).resolve().parent

def hexlin(h):
    h = h.lstrip('#')
    vals = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in vals)

def _rot_matrix(rot):
    return Euler(rot, 'XYZ').to_matrix().to_4x4()

def _xf(pts, center=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    M = Matrix.Translation(center) @ _rot_matrix(rot) @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    return [tuple(M @ Vector(p)) for p in pts]

class Builder:
    def __init__(self):
        self.target = 'body'
        self.buckets = {}
        self.mats = {}
        self.move_pivot = None
        self._matobj = {}
        self.extra_objects = []

    # ---- low level
    def _tri(self, tri, color, kind='solid'):
        if len(tri) != 3: raise ValueError('tri')
        a, b, c = tri
        # skip exact degenerate
        ux, uy, uz = b[0]-a[0], b[1]-a[1], b[2]-a[2]
        vx, vy, vz = c[0]-a[0], c[1]-a[1], c[2]-a[2]
        nx, ny, nz = uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx
        if nx*nx + ny*ny + nz*nz < 1e-16: return
        key = (self.target, color.lower(), kind)
        self.buckets.setdefault(key, []).append((a, b, c))

    def add(self, verts, faces, color, kind='solid'):
        cols = color if isinstance(color, list) else None
        for i, f in enumerate(faces):
            c = cols[i] if cols else color
            for k in range(1, len(f) - 1):
                self._tri((verts[f[0]], verts[f[k]], verts[f[k + 1]]), c, kind)

    # ---- primitives
    def box(self, center, size, color, rot=(0, 0, 0), kind='solid', colors=None, taper=None):
        sx, sy, sz = size[0]/2.0, size[1]/2.0, size[2]/2.0
        tx = taper[0] if taper else 1.0
        tz = taper[1] if taper else 1.0
        verts = [
            (-sx, -sy, -sz), (sx, -sy, -sz), (sx, -sy, sz), (-sx, -sy, sz),
            (-sx*tx, sy, -sz*tz), (sx*tx, sy, -sz*tz), (sx*tx, sy, sz*tz), (-sx*tx, sy, sz*tz),
        ]
        verts = _xf(verts, center, rot, (1, 1, 1))
        faces = [(0,1,2,3), (4,7,6,5), (0,4,5,1), (1,5,6,2), (2,6,7,3), (3,7,4,0)]
        self.add(verts, faces, colors if colors else color, kind)

    def prism(self, points, depth, center=(0, 0, 0), rot=(0, 0, 0), color='#ffffff', kind='solid', colors=None, scale=(1, 1, 1)):
        """Vertical slab: polygon in local XY, extruded along local Z by depth."""
        n = len(points)
        z0, z1 = -depth/2.0, depth/2.0
        verts = [(x, y, z0) for x, y in points] + [(x, y, z1) for x, y in points]
        faces = []
        # caps: fan triangulation from vertex 0 (convex polygons)
        for i in range(1, n - 1):
            faces.append((0, i, i + 1))
            faces.append((n, n + i + 1, n + i))
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, j, n + j, n + i))
        verts = _xf(verts, center, rot, scale)
        if colors is None:
            self.add(verts, faces, color, kind)
        else:
            # colors: dict {'side':c,'cap0':c,'cap1':c} or single
            cs = []
            for i in range(1, n - 1):
                cs.append(colors.get('cap0', color)); cs.append(colors.get('cap1', color))
            for i in range(n):
                cs.append(colors.get('side', color))
            self.add(verts, faces, cs, kind)

    def plate(self, points, thickness, center=(0, 0, 0), rot=(0, 0, 0), color='#ffffff', kind='solid', colors=None, scale=(1, 1, 1)):
        """Horizontal slab: polygon in local XZ plane, thickness along local Y."""
        n = len(points)
        y0, y1 = -thickness/2.0, thickness/2.0
        verts = [(x, y0, z) for x, z in points] + [(x, y1, z) for x, z in points]
        faces = []
        for i in range(1, n - 1):
            faces.append((0, i, i + 1))
            faces.append((n, n + i + 1, n + i))
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, j, n + j, n + i))
        verts = _xf(verts, center, rot, scale)
        if colors is None:
            self.add(verts, faces, color, kind)
        else:
            cs = []
            for i in range(1, n - 1):
                cs.append(colors.get('bottom', color)); cs.append(colors.get('top', color))
            for i in range(n):
                cs.append(colors.get('side', color))
            self.add(verts, faces, cs, kind)

    def lathe(self, profile, n=8, center=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), color='#ffffff', kind='solid', seg_colors=None, phase=0.0, caps=True):
        """Turned shape around local Y. profile: [(r, y), ...] foot to top. r=0 makes a pole."""
        rows = []
        for item in profile:
            r, y = item[0], item[1]
            if r <= 1e-9:
                rows.append([(0.0, y, 0.0)])
            else:
                rows.append([(r*cos(phase + tau*k/n), y, r*sin(phase + tau*k/n)) for k in range(n)])
        verts = []
        idx = []
        for row in rows:
            ids = []
            for p in row:
                ids.append(len(verts)); verts.append(p)
            idx.append(ids)
        faces = []
        fcols = []
        for i in range(len(rows) - 1):
            a, b = idx[i], idx[i + 1]
            c = seg_colors[i] if seg_colors else color
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1:
                for k in range(n):
                    faces.append((a[0], b[(k+1) % n], b[k])); fcols.append(c)
            elif len(b) == 1:
                for k in range(n):
                    faces.append((a[k], a[(k+1) % n], b[0])); fcols.append(c)
            else:
                for k in range(n):
                    k2 = (k+1) % n
                    faces.append((a[k], a[k2], b[k2], b[k])); fcols.append(c)
        if caps:
            if len(idx[0]) > 1:
                ci = len(verts); verts.append((0.0, profile[0][1], 0.0))
                c = seg_colors[0] if seg_colors else color
                for k in range(n):
                    faces.append((ci, idx[0][(k+1) % n], idx[0][k])); fcols.append(c)
            if len(idx[-1]) > 1:
                ci = len(verts); verts.append((0.0, profile[-1][1], 0.0))
                c = seg_colors[-1] if seg_colors else color
                for k in range(n):
                    faces.append((ci, idx[-1][k], idx[-1][(k+1) % n])); fcols.append(c)
        verts = _xf(verts, center, rot, scale)
        self.add(verts, faces, fcols if seg_colors else color, kind)

    def ball(self, center, r, color='#ffffff', n=8, m=5, scale=(1, 1, 1), rot=(0, 0, 0), kind='solid', bands=None):
        """Low-poly UV sphere. Optional bands: list of m colors bottom to top."""
        prof = []
        for k in range(m + 1):
            a = -pi/2 + pi * k / m
            prof.append((0.0 if k in (0, m) else r * cos(a), r * sin(a)))
        cols = bands if bands else None
        seg_colors = None
        if cols:
            seg_colors = [cols[min(i, len(cols) - 1)] for i in range(m)]
        self.lathe(prof, n=n, center=center, rot=rot, scale=scale, color=color, kind=kind, seg_colors=seg_colors)

    def ellipsoid(self, center, radii, color='#ffffff', n=8, m=5, rot=(0, 0, 0), kind='solid', bands=None):
        self.ball(center, 1.0, color, n=n, m=m, scale=radii, rot=rot, kind=kind, bands=bands)

    def cyl(self, center, r, h, color='#ffffff', n=8, r_top=None, kind='solid', rot=(0, 0, 0), scale=(1, 1, 1), caps=True):
        """Cylinder/conical frustum along local Y."""
        rt = r if r_top is None else r_top
        self.lathe([(r, -h/2.0), (rt, h/2.0)], n=n, center=center, rot=rot, scale=scale, color=color, kind=kind, caps=caps)

    def tube(self, points, radii, n=6, color='#ffffff', kind='solid', seg_colors=None, caps=True):
        pts = [Vector(p) for p in points]
        if isinstance(radii, (int, float)): radii = [radii] * len(pts)
        rings = []
        for i, p in enumerate(pts):
            if i == 0: t = pts[1] - pts[0]
            elif i == len(pts) - 1: t = pts[-1] - pts[-2]
            else: t = pts[i+1] - pts[i-1]
            if t.length < 1e-9: t = Vector((0, 1, 0))
            t.normalize()
            ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
            s = t.cross(ref); s.normalize()
            u = s.cross(t); u.normalize()
            ring = []
            for k in range(n):
                a = tau * k / n
                q = p + (s * cos(a) + u * sin(a)) * radii[i]
                ring.append((q.x, q.y, q.z))
            rings.append(ring)
        verts = [p for ring in rings for p in ring]
        faces = []; fcols = []
        for i in range(len(rings) - 1):
            c = seg_colors[i] if seg_colors else color
            a0, b0 = i * n, (i + 1) * n
            for k in range(n):
                k2 = (k + 1) % n
                faces.append((a0 + k, a0 + k2, b0 + k2, b0 + k)); fcols.append(c)
        if caps:
            c0 = seg_colors[0] if seg_colors else color
            c1 = seg_colors[-1] if seg_colors else color
            i0 = len(verts); verts.append(tuple(pts[0]))
            for k in range(n):
                faces.append((i0, (k + 1) % n, k)); fcols.append(c0)
            i1 = len(verts); verts.append(tuple(pts[-1]))
            base = (len(rings) - 1) * n
            for k in range(n):
                faces.append((i1, base + k, base + (k + 1) % n)); fcols.append(c1)
        self.add(verts, faces, fcols if seg_colors else color, kind)


    def taper(self, points, radii, n=5, color='#ffffff', kind='solid', seg_colors=None):
        """Tapered tube/spike. Last radius 0 gives a single pole tip (cheap flame/finger/claw). Closed base cap."""
        pts = [Vector(p) for p in points]
        if isinstance(radii, (int, float)): radii = [radii] * len(pts)
        rows = []
        for i, p in enumerate(pts):
            r = radii[i]
            if i > 0 and r <= 1e-9:
                rows.append([(p.x, p.y, p.z)])
                continue
            if i == 0: t = pts[1] - pts[0]
            elif i == len(pts) - 1: t = pts[-1] - pts[-2]
            else: t = pts[i+1] - pts[i-1]
            if t.length < 1e-9: t = Vector((0, 1, 0))
            t.normalize()
            ref = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
            s = t.cross(ref); s.normalize()
            u = s.cross(t); u.normalize()
            ring = []
            for k in range(n):
                a = tau * k / n
                q = p + (s * cos(a) + u * sin(a)) * r
                ring.append((q.x, q.y, q.z))
            rows.append(ring)
        verts = [p for row in rows for p in row]
        idx = []; at = 0
        for row in rows:
            idx.append(list(range(at, at + len(row)))); at += len(row)
        faces = []; fcols = []
        for i in range(len(rows) - 1):
            a, b2 = idx[i], idx[i+1]
            c = seg_colors[i] if seg_colors else color
            if len(a) == 1 and len(b2) == 1: continue
            if len(b2) == 1:
                for k in range(n):
                    faces.append((a[k], a[(k+1) % n], b2[0])); fcols.append(c)
            elif len(a) == 1:
                for k in range(n):
                    faces.append((a[0], b2[(k+1) % n], b2[k])); fcols.append(c)
            else:
                for k in range(n):
                    k2 = (k+1) % n
                    faces.append((a[k], a[k2], b2[k2], b2[k])); fcols.append(c)
        if len(idx[0]) > 1:
            ci = len(verts); verts.append(tuple(pts[0]))
            c = seg_colors[0] if seg_colors else color
            for k in range(n):
                faces.append((ci, idx[0][(k+1) % n], idx[0][k])); fcols.append(c)
        if len(idx[-1]) > 1:
            ci = len(verts); verts.append(tuple(pts[-1]))
            c = seg_colors[-1] if seg_colors else color
            for k in range(n):
                faces.append((ci, idx[-1][k], idx[-1][(k+1) % n])); fcols.append(c)
        self.add(verts, faces, fcols if seg_colors else color, kind)

    def torus(self, center, R, r, color='#ffffff', major=16, minor=6, rot=(0, 0, 0), scale=(1, 1, 1), kind='solid', arc=None):
        """Torus around local Y axis. Full torus if arc is None, else arc=(a0,a1) tube-like with caps."""
        if arc is None:
            verts = []
            for i in range(major):
                a = tau * i / major
                for j in range(minor):
                    b = tau * j / minor
                    rr = R + r * cos(b)
                    verts.append((rr * cos(a), r * sin(b), rr * sin(a)))
            faces = []
            for i in range(major):
                i2 = (i + 1) % major
                for j in range(minor):
                    j2 = (j + 1) % minor
                    faces.append((i * minor + j, i2 * minor + j, i2 * minor + j2, i * minor + j2))
            verts = _xf(verts, center, rot, scale)
            self.add(verts, faces, color, kind)
        else:
            a0, a1 = arc
            steps = max(2, major)
            pts = []
            for i in range(steps + 1):
                a = a0 + (a1 - a0) * i / steps
                pts.append((R * cos(a), 0, R * sin(a)))
            # local tube around arc points, then transform
            sub = Builder(); sub.target = self.target
            sub.tube(pts, r, n=minor, color=color, kind=kind, caps=True)
            for (tg, col, kd), tris in sub.buckets.items():
                for tri in tris:
                    tt = _xf(tri, center, rot, scale)
                    self._tri(tt, col, kd)

    def gem(self, center, r, h_top, h_bot, n=6, color='#ffffff', rot=(0, 0, 0), kind='solid', seg_colors=None, top_color=None, bottom_color=None):
        verts = []
        for k in range(n):
            a = tau * k / n
            verts.append((r * cos(a), 0.0, r * sin(a)))
        verts.append((0.0, h_top, 0.0)); verts.append((0.0, -h_bot, 0.0))
        top, bot = n, n + 1
        faces = []
        for k in range(n):
            k2 = (k + 1) % n
            faces.append((k, k2, top))
            faces.append((k2, k, bot))
        cols = [top_color or (seg_colors[1] if seg_colors else color)] * n + [bottom_color or (seg_colors[0] if seg_colors else color)] * n
        verts = _xf(verts, center, rot, (1, 1, 1))
        self.add(verts, faces, cols, kind)

    def cone(self, center, r, h, color='#ffffff', n=6, rot=(0,0,0), kind='solid'):
        self.lathe([(r, -h/2.0), (0.0, h/2.0)], n=n, center=center, rot=rot, color=color, kind=kind)

    # ---- finish / export
    def _material(self, color, kind):
        key = (color.lower(), kind)
        if key in self._matobj: return self._matobj[key]
        m = bpy.data.materials.new(f"{kind}_{color.lstrip('#')}")
        m.use_nodes = True
        bs = m.node_tree.nodes.get('Principled BSDF')
        r, g, b = hexlin(color)
        bs.inputs['Base Color'].default_value = (r, g, b, 1.0)
        bs.inputs['Roughness'].default_value = 0.72
        bs.inputs['Metallic'].default_value = 0.0
        if kind == 'glow':
            bs.inputs['Emission Color'].default_value = (r, g, b, 1.0)
            bs.inputs['Emission Strength'].default_value = 1.0
        m.diffuse_color = (r, g, b, 1.0)
        self._matobj[key] = m
        return m

    def finish(self, out_path=None):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        totals = {}
        # create part empties first
        empties = {}
        targets = sorted(set(k[0] for k in self.buckets.keys()))
        if any(t == 'move' for t in targets) or self.move_pivot is not None:
            px, py, pz = self.move_pivot or (0, 0, 0)
            emp = bpy.data.objects.new('move', None)
            scene.collection.objects.link(emp)
            # design (x,y,z) -> Blender (x, -z, y)
            emp.location = (px, -pz, py)
            empties['move'] = emp
        objs = []
        for gi, ((target, color, kind), tris) in enumerate(sorted(self.buckets.items())):
            verts = []
            faces = []
            for a, b, c in tris:
                i = len(verts); verts.extend([a, b, c]); faces.append((i, i + 1, i + 2))
            if target == 'move':
                # local design coordinates relative to pivot
                verts = [(x, -z, y) for x, y, z in verts]
            else:
                verts = [(x, -z, y) for x, y, z in verts]
            me = bpy.data.meshes.new(f"{target}_{color.lstrip('#')}_{kind}_{gi}")
            me.from_pydata(verts, [], faces)
            bm = bmesh.new(); bm.from_mesh(me)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(me); bm.free()
            me.update()
            for poly in me.polygons: poly.use_smooth = False
            me.materials.append(self._material(color, kind))
            ob = bpy.data.objects.new(me.name, me)
            scene.collection.objects.link(ob)
            if target == 'move':
                ob.parent = empties['move']
            objs.append(ob)
            totals[target] = totals.get(target, 0) + len(tris)
        for eo in self.extra_objects:
            scene.collection.objects.link(eo)
        if out_path is None: out_path = HERE / 'model.glb'
        out_path = str(out_path)
        bpy.ops.export_scene.gltf(filepath=out_path, export_format='GLB', export_yup=True,
                                  export_texcoords=False, export_normals=True, export_materials='EXPORT',
                                  export_animations=False, export_cameras=False, export_lights=False)
        print('TRIS', totals, 'TOTAL', sum(totals.values()), 'COLORS', len(self.buckets), '->', out_path)
# Fuzzwick — second pass: layered wool tufts, soft wide alien muzzle, spoon held clear of mouth.
b = Builder()
WOOL_HI='#f6e3c4'; WOOL='#e8cba2'; WOOL_MID='#d4b287'; WOOL_LO='#b08a65'; WOOL_SH='#89674c'
MUZ='#ecc09a'; MUZ_L='#f8d6b2'; MUZ_D='#c4946c'
MINT='#66c8aa'; MINT_M='#369c8a'; MINT_D='#1c6d66'; MINT_L='#9ce6cc'
APRON='#dfa24f'; APRON_D='#b27432'; APRON_L='#f1bd6f'
RUSSET='#8e2d17'; RUSSET_L='#b64c2a'; GOLD='#e2a63a'; GOLD_L='#ffd166'
BOOT='#7c3f26'; BOOT_D='#4d2218'; SOLE='#2b161a'; BOOT_L='#a65c3a'
IRON='#3a3542'; IRON_L='#6e687a'; WOOD='#b47a44'; WOOD_D='#704424'
EYE_D='#1b1228'; EYE_W='#fbf4e8'; EYE_BR='#ffbe7a'; NOSE='#7a4a34'; MOUTH='#5a2a22'
TRAY='#c88a48'; TRAY_D='#8a5628'; BUN='#f0b24e'; BUN_L='#ffd680'; BUN_D='#c67a2a'; BERRY='#d8385a'; ICING='#fff2dc'

def wool_tuft(c, s, rot=(0, 0, 0), col=WOOL, hi=WOOL_HI, lo=WOOL_LO, n=5, m=3):
    b.ball(c, 1.0, col, n=n, m=m, scale=s, rot=rot, bands=[lo, col if col != WOOL else WOOL_MID, hi])

# ---------------- sturdy boots ----------------
for s in (-1, 1):
    x = s * 0.27
    b.box((x, 0.05, 0.09), (0.31, 0.10, 0.46), SOLE, rot=(0, s*0.08, 0), colors=[SOLE, BOOT_D, BOOT_D, SOLE, SOLE, SOLE])
    b.ellipsoid((x, 0.165, 0.12), (0.145, 0.12, 0.225), BOOT, n=6, m=3, rot=(0, s*0.08, 0), bands=[BOOT_D, BOOT, BOOT_L])
    b.lathe([(0.135, 0.17), (0.15, 0.30), (0.172, 0.375)], n=6, center=(x+s*0.008, 0, -0.01), rot=(0, s*0.08, 0), color=BOOT, seg_colors=[BOOT_D, BOOT])
    b.lathe([(0.168, 0.33), (0.19, 0.375), (0.176, 0.42)], n=6, center=(x+s*0.008, 0, -0.01), color=WOOL, seg_colors=[WOOL_LO, WOOL_HI])
    b.box((x+s*0.008, 0.235, 0.155), (0.17, 0.045, 0.035), RUSSET, rot=(0, s*0.08, 0))
    b.box((x+s*0.008-0.02*s, 0.235, 0.176), (0.055, 0.055, 0.018), GOLD)

# ---------------- big wool body core + layered tufts ----------------
b.lathe([(0.36, 0.38), (0.52, 0.56), (0.60, 0.88), (0.55, 1.23), (0.42, 1.53), (0.22, 1.70)], n=8, center=(0, 0, -0.01), scale=(1.0, 1.0, 0.78), color=WOOL, seg_colors=[WOOL_LO, WOOL_SH, WOOL, WOOL_MID, WOOL_MID])
# three overlapping tiers of big wool tufts around the body (layered, falling downward)
tiers = [(0.55, 0.50, 0.66, 0.88, 7), (0.92, 0.58, 0.62, 0.94, 7), (1.28, 0.54, 0.54, 0.96, 6)]
for ti, (y, r, wide, deep, count) in enumerate(tiers):
    for k in range(count):
        a = tau * k / count + 0.22 * (ti % 2)
        x = r * sin(a); z = -0.01 + r * 0.72 * cos(a)
        sz = wide * (0.92 + 0.15 * ((k * 7 + ti * 3) % 5) / 4)
        col = [WOOL, WOOL_MID, WOOL, WOOL_HI][(k + ti) % 4]
        wool_tuft((x * 0.92, y - (0.075 if k % 2 else 0.0), z), (0.19*sz/0.6, 0.25*((k%3)+7)/9, 0.155*sz/0.6),
                  rot=(0.22 if k%2 else -0.10, a*0.22, 0.16*sin(a*2)), col=col, hi=WOOL_HI, lo=WOOL_LO)
# hanging wool skirt locks around lower rim (single tapered tufts)
for k in range(8):
    a = tau * k / 8 + 0.15
    x = 0.52 * sin(a); z = -0.01 + 0.38 * cos(a)
    y0 = 0.58 - 0.03 * (k % 2)
    b.taper([(x*0.95, y0+0.10, z), (x*0.95, y0-0.14, z)], [0.15, 0.0], n=5, color=[WOOL, WOOL_LO][k%2])
# mint shoulder tufts
for s in (-1, 1):
    for (dx, dy, dz, rr) in ((0.36, 1.52, 0.13, 0.105), (0.43, 1.47, -0.04, 0.09)):
        b.ball((s*dx, dy, dz), rr, MINT, n=6, m=3, scale=(1.1, 0.85, 1.0), rot=(0, 0, s*-0.3), bands=[MINT_D, MINT, MINT_L])

# ---------------- head, wool cap, antennae ----------------
HC = (0, 1.78, -0.02)
b.ellipsoid(HC, (0.34, 0.30, 0.29), WOOL, n=8, m=4, bands=[WOOL_LO, WOOL_MID, WOOL, WOOL_HI])
# fluffy cheek/back tufts around head
for s in (-1, 1):
    wool_tuft((s*0.30, 1.72, -0.03), (0.15, 0.17, 0.15), rot=(0, 0, s*0.25), col=WOOL_MID, hi=WOOL_HI)
    wool_tuft((s*0.23, 1.94, -0.04), (0.14, 0.13, 0.13), rot=(0, 0, s*-0.2), col=WOOL, hi=WOOL_HI)
# crown wool tufts
for (x, y, z, sz, col) in ((0.0, 2.01, -0.02, 0.15, WOOL_HI), (-0.17, 1.99, 0.02, 0.13, WOOL), (0.17, 1.99, 0.02, 0.13, WOOL), (0, 1.99, -0.16, 0.14, WOOL_MID)):
    wool_tuft((x, y, z), (sz*1.05, sz*0.95, sz*0.95), col=col, hi='#f4e3c4')
# antennae with mint-tipped tufts (two curved feelers)
for s in (-1, 1):
    pts = [(s*0.17, 2.0, 0.02), (s*0.24, 2.09, 0.035), (s*0.275, 2.18, 0.03), (s*0.265, 2.245, 0.015)]
    b.taper(pts, [0.045, 0.037, 0.028, 0.0], n=5, color=WOOL, seg_colors=[WOOL_MID, WOOL, WOOL_HI])
    b.ball((s*0.267, 2.252, 0.012), 0.05, MINT, n=6, m=3, bands=[MINT_D, MINT, MINT_L])
    b.ball((s*0.185, 2.005, 0.015), 0.05, MINT_M, n=5, m=2)

# ---------------- face: soft wide muzzle, dark kind eyes, whisker-fronds ----------------
# pale eye mask patches
for s in (-1, 1):
    b.ellipsoid((s*0.145, 1.84, 0.235), (0.115, 0.105, 0.065), WOOL_HI, n=6, m=2)
    # big glossy dark eye
    b.ellipsoid((s*0.145, 1.845, 0.278), (0.064, 0.068, 0.032), EYE_D, n=7, m=4, bands=[EYE_D, EYE_D, '#2c1c3a', '#2c1c3a'])
    b.ellipsoid((s*0.145, 1.832, 0.300), (0.030, 0.030, 0.012), '#4a2c44', n=6, m=2)
    b.gem((s*0.125, 1.868, 0.307), 0.019, 0.010, 0.008, n=4, color='#ffffff', kind='glow')
    b.gem((s*0.170, 1.824, 0.304), 0.010, 0.006, 0.005, n=4, color='#ffffff', kind='glow')
    # gentle eyelid & brow tuft
    b.box((s*0.145, 1.915, 0.272), (0.125, 0.022, 0.035), WOOL_MID, rot=(0.15, 0, s*0.12))
    b.ellipsoid((s*0.16, 1.94, 0.235), (0.085, 0.025, 0.04), WOOL_HI, n=5, m=2, rot=(0.1, 0, s*-0.18))
# soft wide muzzle bridging both cheeks (no beak)
b.ellipsoid((0, 1.735, 0.275), (0.235, 0.125, 0.115), MUZ, n=8, m=4, bands=[MUZ_D, MUZ, MUZ_L, MUZ_L])
b.ellipsoid((0, 1.755, 0.335), (0.15, 0.075, 0.06), MUZ_L, n=7, m=3, bands=[MUZ, MUZ_L, MUZ_L])
# small nostrils on top of muzzle
for s in (-1, 1):
    b.ellipsoid((s*0.05, 1.79, 0.378), (0.022, 0.014, 0.012), NOSE, n=5, m=2)
# wide gentle smile mouth + lower lip & two tiny teeth
b.tube([(-0.115, 1.725, 0.36), (0, 1.692, 0.388), (0.115, 1.725, 0.36)], 0.017, n=4, color=MOUTH)
b.tube([(-0.085, 1.716, 0.368), (0, 1.698, 0.39), (0.085, 1.716, 0.368)], 0.007, n=4, color='#e8a08a')
for s in (-1, 1):
    b.box((s*0.035, 1.716, 0.384), (0.032, 0.026, 0.018), '#fff8e8')
# soft lower chin/lip
b.ellipsoid((0, 1.665, 0.31), (0.13, 0.05, 0.07), MUZ, n=6, m=3, bands=[MUZ_D, MUZ, MUZ_L])
# side whisker-fronds: two per side, soft pale tapered alien frills
for s in (-1, 1):
    for k, (dy, dz, tipx, tipy, tipz) in enumerate(((0.02, 0.02, 0.35, 0.045, 0.02), (-0.045, -0.02, 0.34, -0.065, -0.04))):
        base = (s*0.215, 1.74 + dy, 0.26 + dz)
        mid = (s*(0.285), 1.74 + dy + tipy*0.3, 0.27 + dz + 0.0)
        tip = (s*tipx, 1.74 + dy + tipy, 0.25 + dz*0.4 + tipz)
        b.taper([base, mid, tip], [0.036, 0.028, 0.0], n=4, color=MUZ_L, seg_colors=[MUZ, MUZ_L])
        b.ball(mid, 0.034, MUZ_L, n=5, m=2)

# ---------------- arms: left holds tray, right holds spoon OUT to the side ----------------
# Left arm (x negative) extends down/out to carry tray
b.tube([(-0.43, 1.47, 0.0), (-0.545, 1.30, 0.09), (-0.57, 1.10, 0.18)], [0.145, 0.135, 0.115], n=6, color=WOOL, seg_colors=[WOOL_MID, WOOL])
# sleeve wool tufts
for (x, y, z, r) in ((-0.47, 1.45, 0.02, 0.135), (-0.545, 1.29, 0.09, 0.125), (-0.57, 1.13, 0.165, 0.105)):
    wool_tuft((x, y, z), (r*1.1, r, r), col=WOOL_MID if y < 1.35 else WOOL, hi=WOOL_HI)
# cuff
b.lathe([(0.10, 0.0), (0.116, 0.06), (0.10, 0.085)], n=6, center=(-0.57, 1.075, 0.185), rot=(0.25, 0.35, -0.15), color=WOOL_HI, seg_colors=[WOOL_MID, WOOL_HI])
# left hand/mitt beneath tray
b.ellipsoid((-0.565, 1.03, 0.20), (0.10, 0.075, 0.09), MUZ, n=6, m=3, bands=[MUZ_D, MUZ, MUZ_L])
# Tray with treats (held out to viewer-left, clear of face)
TR = (-0.485, 1.085, 0.255)
b.lathe([(0.20, -0.022), (0.30, -0.012), (0.32, 0.018), (0.285, 0.028), (0.19, 0.02)], n=9, center=TR, rot=(0.06, -0.06, 0.06), scale=(1.08, 1.0, 0.84), color=TRAY, seg_colors=[TRAY_D, TRAY, GOLD, TRAY])
# five golden baked treats & berries
for i, (dx, dz, kind) in enumerate(((-0.155, 0.025, 0), (-0.055, -0.105, 1), (-0.015, 0.095, 0), (0.09, -0.02, 2), (0.16, 0.09, 1))):
    px, pz = TR[0] + dx, TR[2] + dz
    py = TR[1] + 0.065
    b.ellipsoid((px, py, pz), (0.068, 0.048, 0.064), BUN, n=6, m=3, bands=[BUN_D, BUN, BUN_L])
    if kind == 0:
        b.gem((px, py+0.052, pz), 0.024, 0.02, 0.012, n=4, color=BERRY)
        b.gem((px+0.02, py+0.054, pz+0.01), 0.018, 0.016, 0.01, n=4, color=BERRY)
    elif kind == 1:
        b.ellipsoid((px, py+0.046, pz), (0.048, 0.016, 0.044), ICING, n=5, m=2)
        b.gem((px, py+0.066, pz), 0.016, 0.012, 0.008, n=4, color=GOLD_L)
    else:
        b.gem((px, py+0.055, pz), 0.028, 0.032, 0.01, n=4, color=MINT, rot=(0.2, 0.5, 0))

# Right arm (x positive) bent outward, holding spoon clear of face
b.tube([(0.43, 1.47, 0.0), (0.555, 1.33, 0.06), (0.58, 1.14, 0.145)], [0.145, 0.135, 0.11], n=6, color=WOOL, seg_colors=[WOOL_MID, WOOL])
for (x, y, z, r) in ((0.47, 1.45, 0.02, 0.135), (0.555, 1.31, 0.06, 0.125), (0.58, 1.16, 0.135, 0.10)):
    wool_tuft((x, y, z), (r*1.1, r, r), col=WOOL_MID if y < 1.35 else WOOL, hi=WOOL_HI)
b.lathe([(0.095, 0.0), (0.11, 0.058), (0.098, 0.082)], n=6, center=(0.58, 1.095, 0.16), rot=(0.2, -0.35, 0.2), color=WOOL_HI, seg_colors=[WOOL_MID, WOOL_HI])
# right hand (mitt) gripping spoon handle
b.ellipsoid((0.585, 1.045, 0.178), (0.095, 0.082, 0.085), MUZ, n=6, m=3, bands=[MUZ_D, MUZ, MUZ_L])
# wooden spoon held upright/outward at right side — far clear of mouth!
SP0 = (0.59, 1.00, 0.19)
SP1 = (0.655, 1.49, 0.175)
b.taper([SP0, (0.665, 1.25, 0.20), SP1], [0.026, 0.026, 0.030], n=6, color=WOOD, seg_colors=[WOOD_D, WOOD])
b.ellipsoid((SP1[0]+0.006, SP1[1]+0.085, SP1[2]), (0.068, 0.10, 0.042), WOOD, n=7, m=4, rot=(0.05, 0, -0.12), bands=[WOOD_D, WOOD, '#d8a05e', WOOD])
b.ellipsoid((SP1[0]+0.008, SP1[1]+0.09, SP1[2]+0.022), (0.046, 0.074, 0.022), TRAY, n=6, m=3, rot=(0.05, 0, -0.12), bands=[WOOD, TRAY, '#e8b878'])
# fingers wrapped around handle
for i, dy in enumerate((-0.03, 0.01, 0.05)):
    b.ellipsoid((0.585, 1.05 + dy, 0.212), (0.072, 0.030, 0.042), MUZ_L, n=5, m=2, rot=(0.15, 0, -0.1))

# ---------------- apron, belt, pocket, sprout, bow & pan on back ----------------
# warm ochre apron panel over belly front (layered thick)
b.ellipsoid((0, 1.08, 0.35), (0.33, 0.47, 0.13), APRON_D, n=8, m=3)
b.ellipsoid((0, 1.09, 0.385), (0.29, 0.43, 0.11), APRON, n=8, m=3, bands=[APRON_D, APRON, APRON_L])
# neck straps & top bib
for s in (-1, 1):
    b.tube([(s*0.17, 1.45, 0.27), (s*0.20, 1.62, 0.18), (s*0.15, 1.73, 0.12)], 0.028, n=4, color=APRON_D)
b.box((0, 1.40, 0.31), (0.36, 0.19, 0.055), APRON, rot=(-0.22, 0, 0), colors=[APRON_D, APRON_L, APRON_D, APRON, APRON, APRON])
# large front pocket with stitched edge
b.box((0, 1.04, 0.505), (0.34, 0.24, 0.055), APRON, rot=(-0.05, 0, 0), colors=[APRON_D, APRON_L, APRON_D, APRON, APRON, APRON])
b.box((0, 1.155, 0.505), (0.36, 0.035, 0.065), APRON_D, rot=(-0.05, 0, 0))
# little green sprout emblem on pocket
b.tube([(0, 1.02, 0.538), (0, 1.09, 0.54)], 0.014, n=4, color=MINT_D)
for s in (-1, 1):
    b.gem((s*0.055, 1.09, 0.54), 0.035, 0.055, 0.03, n=4, color=MINT, rot=(0.2, 0.3, s*0.85), top_color=MINT_L, bottom_color=MINT_M)
# belt with gold buckle
b.lathe([(0.58, 0.985), (0.605, 1.02), (0.58, 1.055)], n=12, center=(0, 0, -0.005), scale=(1.0, 1.0, 0.82), color=RUSSET, seg_colors=[RUSSET, RUSSET_L])
b.box((0, 1.02, 0.492), (0.16, 0.105, 0.04), GOLD)
b.box((0, 1.02, 0.515), (0.09, 0.06, 0.03), APRON_D)
# apron bow & tails on back
BOW = (0, 0.98, -0.475)
for s in (-1, 1):
    b.ellipsoid((s*0.19, 1.02, -0.48), (0.19, 0.115, 0.075), RUSSET, n=6, m=3, rot=(0, 0, s*0.22), bands=[RUSSET, RUSSET_L, RUSSET_L])
    b.taper([(s*0.07, 0.94, -0.49), (s*0.20, 0.80, -0.53), (s*0.27, 0.66, -0.50)], [0.065, 0.075, 0.0], n=5, color=RUSSET, seg_colors=[RUSSET, RUSSET_L])
b.ellipsoid(BOW, (0.085, 0.09, 0.075), RUSSET_L, n=6, m=3)
# hanging iron skillet on back-left hip by a hook
PAN = (-0.30, 0.78, -0.455)
b.lathe([(0.155, -0.025), (0.16, 0.0), (0.145, 0.022), (0.125, 0.0)], n=8, center=PAN, rot=(1.25, 0.15, 0.2), color=IRON, seg_colors=[IRON_L, IRON, IRON])
b.box((PAN[0]-0.03, PAN[1]+0.175, PAN[2]-0.03), (0.055, 0.24, 0.035), IRON, rot=(0.2, 0, 0.36))
b.box((-0.30, 0.99, -0.47), (0.07, 0.07, 0.03), IRON_L, rot=(0.4, 0, 0.78))

b.finish()
