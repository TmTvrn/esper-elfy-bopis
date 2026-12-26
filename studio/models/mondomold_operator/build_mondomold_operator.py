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
            c = seg_colors[min(i, len(seg_colors)-1)] if seg_colors else color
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
                c = seg_colors[min(0, len(seg_colors)-1)] if seg_colors else color
                for k in range(n):
                    faces.append((ci, idx[0][(k+1) % n], idx[0][k])); fcols.append(c)
            if len(idx[-1]) > 1:
                ci = len(verts); verts.append((0.0, profile[-1][1], 0.0))
                c = seg_colors[min(len(seg_colors)-1, len(rows)-2)] if seg_colors else color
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
# Mondomold Operator — second pass: non-dog alien crests, orange caster with violet apron/gloves, goggles up, pouring into a mold.
b = Builder()
ORANGE='#ff9c24'; ORANGE_L='#ffbc58'; ORANGE_M='#ee8a1c'; ORANGE_D='#b85c12'; ORANGE_DD='#7e3a0c'
CREAM='#fff0c4'; CREAM_D='#d8bc84'
VIO='#763cd6'; VIO_L='#9a6ae8'; VIO_M='#5c2cba'; VIO_D='#3e1c88'; VIO_DD='#281056'
GOLD='#ffd22c'; GOLD_L='#ffe98a'; GOLD_D='#a87a12'
GLOW='#d8ff1a'; GLOW_W='#f6ffb0'; GLOW_D='#8ac800'; CYAN='#28f6ff'; CYAN_L='#c8fdff'; CYAN_D='#0a94a8'
DARK='#1a1428'; IRON='#3a3448'; IRON_L='#6e6882'; STONE='#5c5a70'; STONE_L='#8a88a0'
EYE_W='#fff6da'; EYE_IRIS='#7a4a10'; PUPIL='#1a1014'; MOUTH='#5a2214'; TONGUE='#d85038'

# ---------------- stout heavy boots ----------------
for s in (-1, 1):
    x = s * 0.18
    b.box((x, 0.055, 0.06), (0.27, 0.11, 0.40), DARK, rot=(0, s*0.08, 0), colors=[DARK, IRON, DARK, DARK, DARK, DARK])
    b.ellipsoid((x, 0.15, 0.07), (0.135, 0.115, 0.19), VIO_D, n=6, m=3, rot=(0, s*0.08, 0), bands=[VIO_DD, VIO_D, VIO])
    b.lathe([(0.13, 0.16), (0.155, 0.27)], n=6, center=(x+s*0.006, 0, -0.01), color=VIO, seg_colors=[VIO_M, VIO_L])
    b.box((x, 0.17, 0.225), (0.16, 0.055, 0.04), GOLD, rot=(0.1, s*0.08, 0))
    # short orange leg above boot
    b.lathe([(0.12, 0.26), (0.135, 0.38), (0.14, 0.48)], n=6, center=(x+s*0.01, 0, -0.01), color=ORANGE_M, seg_colors=[ORANGE_D, ORANGE])

# ---------------- one strong round orange body, leaning toward the mold ----------------
b.lathe([(0.20, 0.34), (0.30, 0.42), (0.35, 0.58), (0.36, 0.74), (0.32, 0.88), (0.24, 0.98), (0.15, 1.02)], n=10, center=(0, 0, 0.015), scale=(1.0, 1.0, 0.82),
        color=ORANGE, seg_colors=[ORANGE_D, ORANGE_M, ORANGE, ORANGE_L, ORANGE, ORANGE_M])
# belly orange stripes/spots on shoulders & sides
for s in (-1, 1):
    b.ellipsoid((s*0.30, 0.72, 0.02), (0.09, 0.13, 0.15), ORANGE_L, n=5, m=2)
# small stubby alien tail at back with glow tip
b.taper([(0, 0.42, -0.23), (0.03, 0.32, -0.325), (0.06, 0.22, -0.345)], [0.085, 0.06, 0.0], n=5, color=ORANGE_M, seg_colors=[ORANGE_D, ORANGE])
b.gem((0.06, 0.225, -0.345), 0.032, 0.045, 0.028, n=4, color=GLOW, kind='glow', rot=(0.4, 0, 0))

# ---------------- heavy violet work apron, straps, belt, back bow & tool loop ----------------
# broad thick apron panel over belly front
b.ellipsoid((0, 0.61, 0.275), (0.33, 0.33, 0.085), VIO_M, n=8, m=4, bands=[VIO_D, VIO_M, VIO, VIO_L])
b.ellipsoid((0, 0.57, 0.315), (0.27, 0.27, 0.065), VIO, n=8, m=4, bands=[VIO_M, VIO, VIO_L, VIO])
# apron bib up the chest with neck strap
b.prism([(-0.16, 0.76), (0.16, 0.76), (0.14, 0.94), (-0.14, 0.94)], 0.05, center=(0, 0, 0.245), rot=(-0.10, 0, 0), color=VIO, colors={'cap0': VIO_M, 'cap1': VIO_L, 'side': VIO_D})
b.tube([(-0.11, 0.93, 0.22), (-0.14, 1.01, 0.10), (-0.10, 1.03, -0.08)], 0.028, n=4, color=VIO_D)
b.tube([(0.11, 0.93, 0.22), (0.14, 1.01, 0.10), (0.10, 1.03, -0.08)], 0.028, n=4, color=VIO_D)
# crossed back straps
b.tube([(-0.11, 1.01, -0.10), (-0.03, 0.80, -0.295), (0.16, 0.62, -0.255)], 0.030, n=4, color=VIO_D)
b.tube([(0.11, 1.01, -0.10), (0.03, 0.80, -0.295), (-0.16, 0.62, -0.255)], 0.030, n=4, color=VIO_D)
# thick pocket with gold stitch & glowing sample vial on apron
b.box((0, 0.55, 0.365), (0.27, 0.20, 0.045), VIO_L, rot=(-0.05, 0, 0), colors=[VIO_D, VIO_L, VIO_D, VIO, VIO, VIO])
b.box((0, 0.645, 0.370), (0.29, 0.035, 0.05), GOLD)
b.gem((0.075, 0.53, 0.392), 0.036, 0.07, 0.035, n=4, color=GLOW, top_color=GLOW_W, bottom_color=GLOW_D, kind='glow')
b.gem((-0.065, 0.53, 0.392), 0.032, 0.055, 0.03, n=4, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, kind='glow')
# belt with big gold buckle
b.lathe([(0.335, 0.50), (0.365, 0.535), (0.335, 0.57)], n=10, center=(0, 0, 0.015), scale=(1,1,0.82), color=VIO_D, seg_colors=[VIO_DD, VIO])
b.box((0, 0.535, 0.305), (0.16, 0.115, 0.045), GOLD, colors=[GOLD_D, GOLD_L, GOLD_D, GOLD, GOLD, GOLD])
b.box((0, 0.535, 0.332), (0.085, 0.065, 0.03), VIO_D)
# tied apron bow & small tool loop on back
for s in (-1, 1):
    b.ellipsoid((s*0.15, 0.575, -0.31), (0.14, 0.09, 0.06), VIO, n=5, m=3, rot=(0, 0, s*0.25), bands=[VIO_D, VIO, VIO_L])
    b.taper([(s*0.06, 0.53, -0.31), (s*0.14, 0.40, -0.33)], [0.055, 0.0], n=4, color=VIO_L)
b.ellipsoid((0, 0.57, -0.315), (0.07, 0.075, 0.06), VIO_L, n=5, m=2)
# small tongs hanging from belt loop at right-back
b.tube([(0.31, 0.51, -0.16), (0.36, 0.36, -0.20), (0.33, 0.24, -0.22)], 0.018, n=4, color=IRON_L)
b.tube([(0.31, 0.51, -0.16), (0.38, 0.38, -0.17), (0.39, 0.25, -0.17)], 0.018, n=4, color=IRON)

# ---------------- head with non-dog alien crest fins & feelers ----------------
HC = (0, 1.13, 0.075)
b.ellipsoid(HC, (0.235, 0.225, 0.215), ORANGE, n=8, m=5, rot=(0.06, 0, 0), bands=[ORANGE_D, ORANGE_M, ORANGE, ORANGE_L, ORANGE])
# round cheeks
for s in (-1, 1):
    b.ellipsoid((s*0.13, 1.075, 0.205), (0.095, 0.075, 0.065), ORANGE_L, n=5, m=2)
# wide soft snout/muzzle with nostrils
b.ellipsoid((0, 1.095, 0.255), (0.135, 0.085, 0.075), ORANGE_L, n=6, m=3, bands=[ORANGE_M, ORANGE_L, CREAM])
for s in (-1, 1):
    b.gem((s*0.05, 1.125, 0.32), 0.022, 0.015, 0.012, n=4, color=MOUTH, rot=(pi/2, 0, 0))
# big kind determined eyes with amber irises
for s in (-1, 1):
    ex = s * 0.095; ey = 1.195
    b.ellipsoid((ex, ey, 0.235), (0.082, 0.09, 0.052), ORANGE_D, n=6, m=2)
    b.ellipsoid((ex, ey, 0.258), (0.067, 0.076, 0.040), EYE_W, n=6, m=3, bands=[CREAM_D, EYE_W, '#ffffff'])
    b.ellipsoid((ex + s*0.008, ey - 0.006, 0.288), (0.040, 0.047, 0.020), EYE_IRIS, n=5, m=2)
    b.ellipsoid((ex + s*0.008, ey - 0.006, 0.302), (0.022, 0.026, 0.012), PUPIL, n=5, m=2)
    b.gem((ex + s*0.022, ey + 0.018, 0.312), 0.014, 0.010, 0.008, n=4, color='#ffffff', kind='glow')
    # cheerful brow ridge
    b.box((ex, ey + 0.095, 0.265), (0.125, 0.026, 0.045), ORANGE_D, rot=(0.12, 0, s*-0.12))
# crooked friendly mouth with small tusk/tooth
b.tube([(-0.095, 1.045, 0.285), (-0.035, 1.028, 0.318), (0.035, 1.03, 0.318), (0.10, 1.06, 0.278)], 0.028, n=4, color=MOUTH)
b.box((-0.05, 1.03, 0.315), (0.045, 0.04, 0.025), CREAM, rot=(0, 0.2, 0.2))
# goggles pushed up on forehead (brass band, twin cyan lenses above eyes)
b.lathe([(0.238, 1.275), (0.255, 1.30), (0.236, 1.33)], n=8, center=(0, 0, 0.045), rot=(0.14, 0, 0), scale=(1.0, 1.0, 0.94), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
for s in (-1, 1):
    gx = s * 0.105; gy = 1.315; gz = 0.245
    b.lathe([(0.088, -0.02), (0.095, 0.025), (0.070, 0.04)], n=7, center=(gx, gy, gz), rot=(0.95, 0, s*0.15), color=GOLD, seg_colors=[GOLD_D, GOLD_L, GOLD])
    b.lathe([(0.068, 0.04), (0.0, 0.052)], n=7, center=(gx, gy, gz), rot=(0.95, 0, s*0.15), color=CYAN, kind='glow', seg_colors=[CYAN, CYAN_L])
    b.gem((gx - 0.018, gy + 0.03, gz + 0.045), 0.016, 0.01, 0.008, n=4, color='#ffffff', kind='glow')
# nose bridge between lenses
b.box((0, 1.302, 0.285), (0.035, 0.042, 0.03), GOLD_D, rot=(0.3, 0, 0))

# alien crest fins: three swept-back faceted fins going UP/BACK (no dog ears)
# gold/plum base band around crown
b.lathe([(0.15, 1.31), (0.19, 1.34), (0.16, 1.37)], n=8, center=(0, 0, -0.02), scale=(1,1,0.9), color=VIO_D, seg_colors=[VIO_DD, VIO])
crest = [
    (0.0, 1.44, -0.06, 0.18, 0.16, ORANGE_L, GOLD_L, 0.0),
    (-0.105, 1.40, -0.05, 0.105, 0.12, ORANGE, GOLD, -0.42),
    (0.105, 1.40, -0.05, 0.105, 0.12, ORANGE, GOLD, 0.42),
    (-0.175, 1.33, -0.04, 0.07, 0.085, ORANGE_M, VIO_L, -0.78),
    (0.175, 1.33, -0.04, 0.07, 0.085, ORANGE_M, VIO_L, 0.78),
]
for (cx, cy, cz, w, h, col, tipcol, rz) in crest:
    # flat fin blade with tapered top, pointing up/back; thickness .045 (local base at y=0)
    pts = [(-w, 0.0), (w, 0.0), (w*0.62, h*0.58), (0.0, h), (-w*0.62, h*0.58)]
    b.prism(pts, 0.05, center=(cx, 1.29, cz), rot=(0.26, 0.0, rz), color=col, colors={'cap0': col, 'cap1': col, 'side': tipcol})
    # glowing amber crest tip bead
    b.gem((cx*1.16, cy-0.025, cz-0.045), 0.030, 0.046, 0.030, n=4, color=tipcol, kind='glow', rot=(0.2, 0, rz))
# two small forward feeler antennae with glowing beads above brow
for s in (-1, 1):
    b.taper([(s*0.06, 1.345, 0.03), (s*0.09, 1.40, 0.06), (s*0.11, 1.425, 0.075)], [0.018, 0.014, 0.006], n=4, color=ORANGE_M)
    b.ball((s*0.112, 1.428, 0.076), 0.026, GLOW, n=5, m=2, kind='glow')

# ---------------- arms with thick violet gloves ----------------
def glove(pos, side, pose='hold'):
    px, py, pz = pos
    b.lathe([(0.088, -0.035), (0.10, 0.015), (0.085, 0.04)], n=6, center=(px, py, pz), rot=(0.4, 0, side*0.2), color=VIO_L, seg_colors=[VIO_D, VIO_L])
    b.ellipsoid((px, py, pz), (0.098, 0.085, 0.092), VIO, n=6, m=3, bands=[VIO_M, VIO, VIO_L])
    # chunky fingers curling around tool
    for i in range(4):
        dx = (i-1.5)*0.042
        base = (px + dx*0.6, py + 0.045, pz + 0.055)
        tip = (px + dx*0.95, py + 0.015 + (0.01 if i in (1,2) else 0), pz + 0.125)
        b.taper([base, tip], [0.033, 0.0], n=4, color=VIO_L)
    b.taper([(px - side*0.075, py + 0.01, pz + 0.02), (px - side*0.10, py - 0.005, pz + 0.085), (px - side*0.085, py - 0.02, pz + 0.115)], [0.034, 0.03, 0.0], n=4, color=VIO_L)

# left arm (x negative) holds crucible handle
b.tube([(-0.28, 0.86, 0.02), (-0.40, 0.78, 0.08), (-0.45, 0.68, 0.17)], [0.095, 0.088, 0.08], n=6, color=ORANGE, seg_colors=[ORANGE_D, ORANGE])
b.tube([(-0.45, 0.68, 0.17), (-0.42, 0.58, 0.26), (-0.34, 0.54, 0.30)], [0.082, 0.075, 0.068], n=6, color=ORANGE, seg_colors=[ORANGE_M, ORANGE_L])
glove((-0.31, 0.545, 0.315), -1, 'hold')
# right arm (x positive) steadies crucible rim with second glove / holding stirring poker
b.tube([(0.28, 0.86, 0.02), (0.40, 0.78, 0.08), (0.43, 0.68, 0.17)], [0.095, 0.088, 0.08], n=6, color=ORANGE, seg_colors=[ORANGE_D, ORANGE])
b.tube([(0.43, 0.68, 0.17), (0.38, 0.60, 0.25), (0.27, 0.58, 0.30)], [0.082, 0.075, 0.068], n=6, color=ORANGE, seg_colors=[ORANGE_M, ORANGE_L])
glove((0.245, 0.585, 0.31), 1, 'hold')
# small curved shoulder plates on orange arms (violet work pads)
for s in (-1, 1):
    b.ellipsoid((s*0.28, 0.875, 0.02), (0.10, 0.07, 0.10), VIO_M, n=6, m=3, bands=[VIO_D, VIO_M, VIO])

# ---------------- crucible, pouring stream and floor mold (creature + its tools only) ----------------
CR = (-0.16, 0.67, 0.285)
# iron crucible bowl tipped toward the mold (+x/-y), with glowing molten surface
b.lathe([(0.075, -0.11), (0.11, -0.07), (0.145, 0.02), (0.135, 0.075), (0.115, 0.08)], n=8, center=CR, rot=(0.25, 0, -0.62), color=IRON, seg_colors=[DARK, IRON, IRON_L, GOLD_D])
b.lathe([(0.105, 0.075), (0.085, 0.092), (0.0, 0.10)], n=8, center=CR, rot=(0.25, 0, -0.62), color=GLOW, kind='glow', seg_colors=[GLOW, GLOW_W])
# handle bar from crucible to left glove
b.tube([(-0.20, 0.69, 0.275), (-0.27, 0.62, 0.30), (-0.33, 0.555, 0.31)], 0.032, n=5, color=IRON_L, seg_colors=[IRON, IRON_L])
# glowing molten pour stream from crucible lip down into the mold
POUR_TOP = (-0.075, 0.685, 0.335)
POUR_BOT = (0.075, 0.275, 0.325)
b.taper([POUR_TOP, (-0.01, 0.50, 0.335), (0.055, 0.33, 0.33), POUR_BOT], [0.042, 0.036, 0.032, 0.05], n=6, color=GLOW, kind='glow', seg_colors=[GLOW_W, GLOW, GLOW, GLOW_D])
# bright lip blob & splash sparks
b.ball((-0.07, 0.695, 0.335), 0.045, GLOW_W, n=5, m=2, kind='glow')
b.ellipsoid((0.075, 0.28, 0.325), (0.085, 0.035, 0.075), GLOW, n=6, m=2, kind='glow', bands=[GLOW_D, GLOW, GLOW_W])
for (dx, dy, dz) in ((-0.07, 0.36, 0.36), (0.14, 0.36, 0.34), (0.03, 0.42, 0.38)):
    b.gem((dx, dy, dz), 0.022, 0.045, 0.02, n=4, color=GLOW_W, kind='glow')
# floor casting mold: dark iron open tray with cavity full of glowing melt, brass rim and sprue funnel
MX, MZ = 0.10, 0.30
b.box((MX, 0.035, MZ), (0.40, 0.07, 0.30), IRON, colors=[DARK, IRON, DARK, DARK, DARK, DARK])
# hollow mold walls (front/back/left/right)
b.box((MX, 0.12, MZ - 0.125), (0.40, 0.13, 0.05), STONE, colors=[IRON, STONE_L, IRON, STONE, STONE, STONE])
b.box((MX, 0.12, MZ + 0.125), (0.40, 0.13, 0.05), STONE, colors=[IRON, STONE_L, IRON, STONE, STONE, STONE])
b.box((MX - 0.175, 0.12, MZ), (0.05, 0.13, 0.25), STONE, colors=[IRON, STONE_L, IRON, STONE, STONE, STONE])
b.box((MX + 0.175, 0.12, MZ), (0.05, 0.13, 0.25), STONE, colors=[IRON, STONE_L, IRON, STONE, STONE, STONE])
# glowing melt surface inside cavity + tiny cast piece shape
b.box((MX, 0.115, MZ), (0.30, 0.075, 0.20), GLOW, kind='glow', colors=[GLOW_D, GLOW_W, GLOW, GLOW, GLOW, GLOW])
b.gem((MX + 0.04, 0.165, MZ + 0.01), 0.05, 0.045, 0.02, n=5, color=GLOW_W, kind='glow')
# brass pouring funnel/cup at stream landing point
b.lathe([(0.055, 0.0), (0.095, 0.09), (0.085, 0.10)], n=7, center=(0.085, 0.20, 0.325), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# side clamping handles on mold
for s in (-1, 1):
    b.box((MX + s*0.215, 0.105, MZ), (0.045, 0.05, 0.12), GOLD, colors=[GOLD_D, GOLD_L, GOLD_D, GOLD, GOLD, GOLD])

b.finish()
