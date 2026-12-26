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
# Isolde Coldfire — second pass: clear face, untangled arms, cold fire raised in her hand.
b = Builder()
SKIN='#a8c4ec'; SKIN_L='#c8ddf8'; SKIN_D='#7e9bd2'; SKIN_DD='#5f79b5'
LIP='#8a6fc4'; LIP_L='#b79be2'; CHEEK='#d9a6df'
HAIR_D='#245fc0'; HAIR='#3b8fe6'; HAIR_L='#8ed4ff'; HAIR_W='#e8fbff'
COAT='#f2eff4'; COAT_L='#fcfaff'; COAT_D='#d5d2e2'
FUR='#f4e8d2'; FUR_D='#d6c2a2'
PANT='#a08ec8'; PANT_D='#7c69a8'; PANT_L='#c0b0e0'
BOOT='#eef0f6'; BOOT_D='#c6cbdc'; SOLE='#9aa0b8'
COPPER='#c96734'; COPPER_L='#e89254'
ICE='#58b6ee'; ICE_L='#effcff'
GLOW_C='#7fe4ff'; GLOW_W='#ffffff'; GLOW_B='#3a86ff'; HAIR_GLOW='#3b8fe6'
EYE_W='#f4fbff'; EYE_DARK='#1d2a58'; EYE_IRIS='#4e7ec9'

def flare(base, tip, r, colors, n=4):
    """Curved flame/frond lock: 3 rings tapering to a pole."""
    mx = base[0] + (tip[0]-base[0])*0.5
    my = base[1] + (tip[1]-base[1])*0.55
    mz = base[2] + (tip[2]-base[2])*0.5
    mid = (mx + 0.02*((tip[2]-base[2]) or 0.15), my, mz)
    b.taper([base, mid, tip], [r, r*0.62, 0.0], n=n, color=colors[0], seg_colors=colors[:2] if len(colors)>1 else None)

# ---------------- boots ----------------
for s in (-1, 1):
    x = s * 0.135; yaw = s * 0.09
    b.box((x, 0.035, 0.06), (0.205, 0.07, 0.30), SOLE, rot=(0, yaw, 0), colors=[SOLE, BOOT_D, BOOT_D, SOLE, SOLE, SOLE])
    b.lathe([(0.10, 0.06), (0.108, 0.14), (0.095, 0.27), (0.104, 0.34)], n=6, center=(x, 0, 0.02), rot=(0, yaw, 0), color=BOOT, seg_colors=[BOOT_D, BOOT, COAT_L])
    b.lathe([(0.105, 0.325), (0.112, 0.355)], n=6, center=(x, 0, 0.02), rot=(0, yaw, 0), color=COAT_D)
    b.box((x, 0.10, 0.19), (0.14, 0.07, 0.07), COAT_L, rot=(0.18, yaw, 0))
    for k, dx in enumerate((-0.042, 0.0, 0.042)):
        b.gem((x + dx, 0.075, 0.222), 0.028, 0.058, 0.012, n=4, color=ICE, top_color=ICE_L, bottom_color=ICE, rot=(1.28, 0, 0))
        b.gem((x + dx*1.05, 0.062, 0.247), 0.017, 0.035, 0.008, n=4, color=ICE_L, top_color='#ffffff', bottom_color=ICE, rot=(1.34, 0, 0), kind='glow')

# ---------------- leggings & hips ----------------
for s in (-1, 1):
    x = s * 0.128
    b.lathe([(0.085, 0.34), (0.102, 0.46), (0.114, 0.56), (0.118, 0.66), (0.10, 0.72)], n=6, center=(x, 0, 0.005), scale=(1.0, 1.0, 0.92), color=PANT, seg_colors=[PANT_D, PANT, PANT_L, PANT])
    for dx in (-0.045, 0.0, 0.045):
        b.tube([(x+dx, 0.37, 0.098), (x+dx, 0.65, 0.105)], 0.010, n=3, color=PANT_D)
b.ball((0, 0.70, 0.0), 1.0, PANT, n=8, m=3, scale=(0.268, 0.145, 0.185), bands=[PANT_D, PANT, PANT_L])
b.lathe([(0.238, 0.79), (0.246, 0.81), (0.242, 0.835)], n=8, center=(0, 0, 0.005), scale=(1.0, 1.0, 0.74), color=PANT_D)

# ---------------- quilted white jacket ----------------
b.lathe([(0.235, 0.81), (0.278, 0.88), (0.292, 0.98), (0.278, 1.07), (0.225, 1.135), (0.16, 1.17)], n=8, center=(0, 0, 0.01), scale=(1.0, 1.0, 0.74), color=COAT, seg_colors=[COAT_D, COAT, COAT_L, COAT, COAT_D])
for s in (-1, 1):
    for dx in (0.075, 0.155):
        b.tube([(s*dx, 0.845, 0.178), (s*(dx+0.07), 1.07, 0.165)], 0.009, n=3, color=COAT_D if dx < 0.1 else COAT_L)
        b.tube([(s*dx, 0.845, 0.178), (s*max(0.03, dx-0.06), 1.07, 0.165)], 0.008, n=3, color=COAT_L if dx < 0.1 else COAT_D)
b.box((0, 0.955, 0.198), (0.06, 0.24, 0.025), COAT_L, rot=(-0.09, 0, 0))
for yy in (0.875, 0.955, 1.035):
    b.box((0, yy, 0.216), (0.115, 0.022, 0.022), COPPER)
    for sx in (-0.064, 0.064):
        b.ball((sx, yy, 0.215), 0.023, COPPER_L, n=5, m=2)
b.tube([(0, 0.82, -0.185), (0, 1.10, -0.158)], 0.010, n=3, color=COAT_D)
for s in (-1, 1):
    b.tube([(s*0.18, 0.84, -0.165), (s*0.04, 1.08, -0.168)], 0.008, n=3, color=COAT_D)

# ---------------- thick fur collar (open at front under chin) ----------------
collar = [
    (-0.238, 1.13, 0.025, 0.088), (-0.205, 1.165, 0.085, 0.078), (-0.145, 1.155, 0.105, 0.068),
    (0.145, 1.155, 0.105, 0.068), (0.205, 1.165, 0.085, 0.078), (0.238, 1.13, 0.025, 0.088),
    (-0.18, 1.13, -0.09, 0.09), (0, 1.155, -0.15, 0.092), (0.18, 1.13, -0.09, 0.09),
    (-0.10, 1.15, -0.125, 0.075), (0.10, 1.15, -0.125, 0.075),
]
for i, (x, y, z, r) in enumerate(collar):
    b.ball((x, y, z), r, FUR, n=6, m=3, scale=(1.12, 0.9, 1.0), bands=[FUR_D, FUR if i % 2 else COAT_L, COAT_L])
for x, y, z in ((-0.24, 1.19, 0.04), (0.24, 1.19, 0.04), (0, 1.19, -0.19), (-0.155, 1.195, 0.08), (0.155, 1.195, 0.08)):
    b.ball((x, y, z), 0.05, COAT_L, n=5, m=2)

# ---------------- head & clear sideways face ----------------
b.lathe([(0.06, 1.16), (0.058, 1.245)], n=6, center=(0, 0, 0.012), color=SKIN_D)
b.ellipsoid((0, 1.335, 0.025), (0.138, 0.15, 0.130), SKIN, n=9, m=5, bands=[SKIN_D, SKIN_D, SKIN, SKIN_L, SKIN_L])
for s in (-1, 1):
    b.gem((s*0.13, 1.365, 0.005), 0.038, 0.075, 0.045, n=4, color=SKIN_D, rot=(0.1, s*0.25, s*-0.85), top_color=SKIN, bottom_color=SKIN_D)
    b.gem((s*0.122, 1.392, -0.03), 0.024, 0.05, 0.028, n=4, color=SKIN_L, rot=(0.25, s*0.3, s*-1.0))
    b.ellipsoid((s*0.086, 1.288, 0.128), (0.038, 0.026, 0.022), CHEEK, n=5, m=2)
b.ball((0, 1.304, 0.153), 0.023, SKIN_D, n=5, m=2, scale=(0.8, 1.0, 0.8))
for s in (-1, 1):
    ex = s * 0.062
    b.ellipsoid((ex, 1.345, 0.14), (0.046, 0.041, 0.027), EYE_W, n=6, m=3)
    b.ellipsoid((ex + 0.013, 1.344, 0.159), (0.024, 0.027, 0.015), EYE_IRIS, n=6, m=2)
    b.ellipsoid((ex + 0.015, 1.344, 0.168), (0.012, 0.016, 0.010), EYE_DARK, n=5, m=2)
    b.gem((ex + 0.019, 1.356, 0.176), 0.008, 0.007, 0.007, n=4, color='#ffffff', kind='glow')
    b.box((ex + 0.006, 1.388, 0.15), (0.088, 0.011, 0.016), HAIR_D, rot=(0.05, 0, s*-0.08))
b.tube([(-0.030, 1.262, 0.145), (0, 1.255, 0.156), (0.030, 1.262, 0.145)], 0.011, n=4, color=LIP)
b.box((0, 1.258, 0.157), (0.046, 0.010, 0.013), LIP_L)

# ---------------- blue flame hair (swept up & back) ----------------
b.ellipsoid((0, 1.455, -0.03), (0.165, 0.11, 0.15), HAIR_D, n=7, m=3, bands=[HAIR_D, HAIR, HAIR_L])
locks = [
    ((-0.09, 1.48, -0.01), (-0.155, 1.600, -0.055), 0.066, [HAIR_L, HAIR_W]),
    ((0.01, 1.49, 0.005), (0.035, 1.612, 0.02), 0.072, [HAIR_W, HAIR_W]),
    ((0.11, 1.48, -0.01), (0.17, 1.595, -0.035), 0.062, [HAIR_L, HAIR_W]),
    ((-0.05, 1.50, 0.055), (-0.042, 1.595, 0.09), 0.054, [HAIR_L, HAIR_W]),
    ((0.085, 1.50, 0.05), (0.115, 1.588, 0.095), 0.05, [HAIR_L, HAIR_W]),
    ((-0.14, 1.46, 0.04), (-0.195, 1.55, 0.085), 0.048, [HAIR, HAIR_L]),
    ((0.145, 1.46, 0.04), (0.20, 1.55, 0.085), 0.048, [HAIR, HAIR_L]),
    ((-0.10, 1.44, -0.12), (-0.165, 1.545, -0.185), 0.055, [HAIR_D, HAIR]),
    ((0.10, 1.44, -0.12), (0.165, 1.545, -0.185), 0.055, [HAIR_D, HAIR]),
    ((0.0, 1.46, -0.145), (0.0, 1.565, -0.215), 0.06, [HAIR, HAIR_L]),
]
for base, tip, r, cols in locks:
    flare(base, tip, r, cols, n=4)
for (x, y, z, r) in ((-0.17, 1.565, 0.07, 0.027), (0.185, 1.535, 0.075, 0.025), (0.10, 1.595, -0.09, 0.021), (-0.06, 1.595, 0.115, 0.021)):
    b.gem((x, y, z), r, r*1.7, r*1.3, n=4, color=ICE_L, kind='glow')

# ---------------- arms ----------------
# Left arm (x negative): raised, open palm holding cold fire
b.tube([(-0.25, 1.065, 0.005), (-0.32, 1.045, 0.02), (-0.385, 0.995, 0.04)], [0.102, 0.10, 0.086], n=6, seg_colors=[COAT_D, COAT])
b.ball((-0.385, 0.995, 0.04), 0.086, COAT, n=6, m=3, bands=[COAT_D, COAT, COAT_L])
b.tube([(-0.385, 0.995, 0.04), (-0.415, 1.05, 0.06), (-0.43, 1.11, 0.075)], [0.084, 0.078, 0.064], n=6, seg_colors=[COAT, COAT_L])
b.lathe([(0.066, -0.025), (0.072, 0.005), (0.064, 0.032)], n=6, center=(-0.43, 1.11, 0.075), rot=(0.0, 0.15, 0.1), color=COAT_D)
b.ellipsoid((-0.433, 1.18, 0.085), (0.055, 0.032, 0.05), SKIN, n=6, m=3, bands=[SKIN_D, SKIN, SKIN_L])
for i, dx in enumerate((-0.042, -0.015, 0.013, 0.040)):
    base = (-0.433 + dx, 1.195, 0.088 + dx*0.3)
    tip = (-0.433 + dx*1.6, 1.255 - abs(i-1.5)*0.008, 0.10 + dx*0.5)
    b.taper([base, ((base[0]+tip[0])/2, 1.228, 0.096), tip], [0.019, 0.016, 0.0], n=4, color=SKIN_L)
b.taper([(-0.475, 1.172, 0.068), (-0.49, 1.198, 0.09), (-0.482, 1.222, 0.112)], [0.018, 0.016, 0.0], n=4, color=SKIN)

# Cold fire floating above left palm
FX, FY, FZ = -0.438, 1.245, 0.086
b.ellipsoid((FX, FY, FZ), (0.058, 0.030, 0.044), GLOW_C, n=6, m=3, kind='glow', bands=[GLOW_B, GLOW_C, GLOW_W])
b.taper([(FX, FY, FZ), (FX-0.012, FY+0.09, FZ+0.01), (FX+0.022, FY+0.18, FZ), (FX+0.014, FY+0.255, FZ-0.005)], [0.058, 0.072, 0.046, 0.0], n=5, color=GLOW_C, kind='glow', seg_colors=[GLOW_B, GLOW_C, GLOW_W])
b.taper([(FX-0.028, FY+0.01, FZ), (FX-0.060, FY+0.09, FZ+0.005), (FX-0.066, FY+0.17, FZ), (FX-0.038, FY+0.225, FZ)], [0.04, 0.05, 0.03, 0.0], n=4, color=HAIR, kind='glow', seg_colors=[HAIR, GLOW_C, GLOW_W])
b.taper([(FX+0.028, FY+0.01, FZ), (FX+0.074, FY+0.095, FZ+0.01), (FX+0.064, FY+0.17, FZ), (FX+0.038, FY+0.215, FZ)], [0.036, 0.044, 0.026, 0.0], n=4, color=HAIR, kind='glow', seg_colors=[HAIR, GLOW_C, GLOW_W])
b.taper([(FX, FY+0.02, FZ+0.03), (FX+0.004, FY+0.10, FZ+0.036), (FX+0.008, FY+0.19, FZ+0.03)], [0.026, 0.034, 0.0], n=4, color=GLOW_W, kind='glow')
for dx, dy, dz, r in ((-0.042, 1.405, 0.04, 0.017), (0.11, 1.37, 0.02, 0.015), (0.07, 1.485, 0.0, 0.013), (-0.04, 1.525, 0.02, 0.011)):
    b.gem((FX+dx, dy, FZ+dz), r, r*1.9, r*1.3, n=4, color=GLOW_C, kind='glow', rot=(0.4, 0.3, 0.2))

# Right arm (x positive): bent, hand resting beside chin — clear of face
b.tube([(0.27, 1.065, 0.005), (0.345, 1.00, 0.02), (0.405, 0.925, 0.045)], [0.102, 0.10, 0.086], n=6, seg_colors=[COAT_D, COAT])
b.ball((0.405, 0.925, 0.045), 0.086, COAT, n=6, m=3, bands=[COAT_D, COAT, COAT_L])
b.tube([(0.405, 0.925, 0.045), (0.385, 1.02, 0.085), (0.32, 1.12, 0.115)], [0.084, 0.078, 0.064], n=6, seg_colors=[COAT, COAT_L])
b.lathe([(0.062, -0.025), (0.068, 0.005), (0.060, 0.030)], n=6, center=(0.308, 1.105, 0.117), rot=(0.0, -0.25, 0.55), color=COAT_D)
b.ellipsoid((0.285, 1.188, 0.133), (0.050, 0.040, 0.038), SKIN, n=6, m=3, rot=(0.1, 0.2, -0.35), bands=[SKIN_D, SKIN, SKIN_L])
for i, dx in enumerate((-0.026, -0.006, 0.014, 0.032)):
    base = (0.272 + dx, 1.212, 0.137 + dx*0.2)
    tip = (0.242 + dx, 1.258 - abs(i-1.5)*0.006, 0.153 + dx*0.2)
    b.taper([base, ((base[0]+tip[0])/2, (base[1]+tip[1])/2+0.005, 0.142), tip], [0.016, 0.014, 0.0], n=4, color=SKIN_L)
b.taper([(0.256, 1.178, 0.107), (0.228, 1.198, 0.127), (0.215, 1.228, 0.143)], [0.016, 0.014, 0.0], n=4, color=SKIN)

# ---------------- dangling mittens on cords ----------------
for s in (-1, 1):
    if s < 0:
        cord = [(-0.33, 1.04, 0.055), (-0.385, 0.91, 0.08), (-0.395, 0.80, 0.09)]
        mx, my, mz = -0.395, 0.73, 0.092
    else:
        cord = [(0.35, 0.985, 0.06), (0.392, 0.875, 0.085), (0.40, 0.80, 0.095)]
        mx, my, mz = 0.40, 0.73, 0.097
    b.tube(cord, 0.010, n=3, color=COAT_D)
    b.lathe([(0.048, 0.04), (0.053, 0.07), (0.046, 0.095)], n=6, center=(mx, my, mz), color=FUR_D)
    b.ellipsoid((mx, my-0.02, mz), (0.054, 0.072, 0.043), FUR, n=6, m=3, bands=[FUR_D, FUR, COAT_L])
    b.ellipsoid((mx + s*0.047, my+0.008, mz+0.012), (0.025, 0.040, 0.026), FUR, n=5, m=2, rot=(0, 0, s*-0.45))
    b.box((mx, my-0.035, mz+0.043), (0.038, 0.07, 0.008), FUR_D)

b.finish()
