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
# The Weaver — second pass: tall veiled six-armed weaver with an opal crystal crest crown (no chimney), rainbow threads & loom.
b = Builder()
SKIN='#e9c8d2'; SKIN_L='#f7e3e8'; SKIN_M='#c79eb2'; SKIN_D='#9c768e'; SKIN_DD='#6e5068'
GOWN_D='#1e1736'; GOWN='#2e224e'; GOWN_L='#443266'; GOWN_HI='#5c4688'; VELVET_D='#1a1228'; VELVET='#33214e'
ROSE='#b45c80'; ROSE_L='#e29ab2'; ROSE_D='#78385a'; LILAC='#8a6cb8'; LILAC_L='#c0a8e2'; LILAC_D='#5a4682'
CREAM='#efe2dc'; PEARL='#fff2e0'; PEARL_D='#d4c0c2'; PEARL_L='#ffffff'
GOLD='#e8ae48'; GOLD_L='#ffe08a'; GOLD_D='#946820'
OPAL_W='#fbf4ff'; OPAL_P='#ff8ccc'; OPAL_C='#6fe4f4'; OPAL_V='#b286ff'; OPAL_G='#9af2a2'; OPAL_A='#ffd27a'
THREADS=['#4fe3f2', '#ff7fc4', '#ffd25a', '#8fe05a', '#c07bff']
LIP='#b04c72'; LIP_L='#d87c9c'; MOUTH='#64223e'
WOOD='#6e4a3a'; WOOD_D='#3e2820'

# ---------------- round plinth base and cone gown ----------------
b.lathe([(1.02, 0.0), (1.06, 0.07), (1.04, 0.14), (0.96, 0.18), (0.90, 0.18)], n=10, center=(0, 0, -0.06), scale=(1.0, 1.0, 0.94), color=VELVET_D, seg_colors=[GOWN_D, VELVET, GOWN_D, VELVET])
b.lathe([(1.055, 0.075), (1.085, 0.105), (1.04, 0.145)], n=10, center=(0, 0, -0.06), scale=(1.0, 1.0, 0.94), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# tall cone gown
b.lathe([(0.90, 0.18), (0.84, 0.62), (0.74, 1.22), (0.62, 1.92), (0.50, 2.60), (0.40, 3.08), (0.35, 3.38), (0.38, 3.58)], n=10, center=(0, 0, -0.02), scale=(1.0, 1.0, 0.92),
        color=GOWN, seg_colors=[GOWN_D, GOWN, GOWN_L, GOWN, GOWN_D, VELVET, GOWN_L])
# broad overlapping silk bands wound round the cone (tilted sweep)
band_specs = [
    (0.70, 0.90, ROSE, ROSE_L, 0.05, 0.04),
    (1.26, 0.86, LILAC, LILAC_L, -0.05, -0.05),
    (1.84, 0.72, CREAM, CREAM, 0.06, 0.05),
    (2.42, 0.56, ROSE_D, ROSE, -0.06, -0.06),
    (2.96, 0.44, LILAC_D, LILAC, 0.05, 0.06),
    (3.34, 0.37, GOLD_D, GOLD, -0.04, 0.05),
]
for yy, rr, c1, c2, rx, rz in band_specs:
    b.lathe([(rr+0.025, yy-0.085), (rr+0.055, yy), (rr+0.02, yy+0.085)], n=10, center=(0, 0, -0.02), scale=(1.0, 1.0, 0.92), rot=(rx, 0, rz),
            color=c2, seg_colors=[c1, c2], caps=False)
# gold hem trim and front embroidery down the gown
b.lathe([(0.92, 0.17), (0.95, 0.22), (0.89, 0.27)], n=12, center=(0, 0, -0.02), scale=(1,1,0.92), color=GOLD, seg_colors=[GOLD_D, GOLD])
for sx in (-0.035, 0.035):
    b.tube([(sx, 3.34, 0.24), (sx*1.6, 2.5, 0.48), (sx*2.2, 1.5, 0.70), (sx*2.5, 0.45, 0.85)], 0.018, n=4, color=GOLD_D)
# small opal drops hanging on gown front
for (yy, zz, col) in ((2.82, 0.48, OPAL_C), (2.30, 0.62, OPAL_P), (1.76, 0.74, OPAL_V)):
    b.gem((0, yy, zz), 0.055, 0.085, 0.06, n=5, color=col, top_color='#ffffff', bottom_color=col, kind='glow')

# ---------------- trailing silk train panels spreading over the round base ----------------
PETALS = [
    (-1.37, ROSE, ROSE_L), (-1.95, LILAC_D, LILAC), (-2.55, ROSE_D, ROSE),
    (2.55, LILAC_D, LILAC_L), (1.95, ROSE_D, ROSE_L), (1.37, CREAM, CREAM),
]
for az, c_in, c_out in PETALS:
    pts = [(0.20, 2.48), (0.42, 2.38), (0.88, 1.36), (1.23, 0.36), (1.28, 0.14), (1.02, 0.13), (0.58, 0.96), (0.30, 1.86)]
    ry = az - pi/2
    b.prism(pts, 0.055, center=(0, 0, -0.02), rot=(0, ry, 0), color=c_out, colors={'cap0': c_out, 'cap1': c_in, 'side': GOLD_D})
    def P(u, v): return (u*sin(az), v, -0.02 + u*cos(az))
    b.tube([P(0.42, 2.36), P(0.92, 1.25), P(1.26, 0.16)], 0.020, n=3, color=GOLD)
    b.gem(P(1.26, 0.18), 0.05, 0.08, 0.045, n=4, color=GOLD_L if c_in != CREAM else OPAL_C, top_color='#ffffff', bottom_color=GOLD_D, rot=(0.3, ry, 0))

# ---------------- fitted bodice, stacked shoulder pairs on the back ----------------
b.lathe([(0.35, 3.34), (0.38, 3.52), (0.46, 3.72), (0.48, 3.86), (0.38, 3.96), (0.20, 4.02)], n=8, center=(0, 0, 0.0), scale=(1,1,0.78),
        color=VELVET, seg_colors=[VELVET_D, VELVET, GOWN_L, VELVET, VELVET_D])
# front lace-up and pearl clasps
for k in range(4):
    yy = 3.46 + k*0.115
    zz = 0.305 + 0.04*sin((k/4)*pi)
    for s in (-1, 1):
        b.tube([(0, yy, zz+0.015), (s*0.115, yy+0.075, zz-0.01)], 0.017, n=4, color=GOLD)
        b.gem((s*0.12, yy+0.078, zz-0.012), 0.028, 0.02, 0.014, n=4, color=PEARL, top_color=PEARL_L, bottom_color=PEARL_D)
# three pairs of shoulders stacked down the back/sides (each arm pair has its own)
SHOULDERS = []
for tier, yy in enumerate((3.83, 3.65, 3.47)):
    for s in (-1, 1):
        sx = s * (0.40 + 0.025*tier)
        sz = 0.0 - 0.05*tier
        b.ellipsoid((sx, yy, sz), (0.135, 0.115, 0.125), VELVET if tier != 1 else GOWN_L, n=6, m=3, bands=[VELVET_D, VELVET, GOWN_L])
        b.lathe([(0.10, -0.022), (0.116, 0.022)], n=5, center=(sx + s*0.075, yy, sz), rot=(0, 0, s*pi/2), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
        b.gem((sx + s*0.14, yy, sz), 0.036, 0.03, 0.018, n=5, color=PEARL, top_color=PEARL_L, bottom_color=PEARL_D, rot=(0, 0, s*pi/2))
        SHOULDERS.append((tier, s, (sx + s*0.13, yy, sz)))
# three back spine pearls between shoulder pairs
for k, yy in enumerate((3.74, 3.56)):
    b.gem((0, yy, -0.19), 0.055, 0.045, 0.025, n=5, color=PEARL, top_color=PEARL_L, bottom_color=PEARL_D, rot=(pi/2, 0, 0))

# ---------------- neck, elongated head, pearl eye-band, mouth & pointed chin ----------------
b.tube([(0, 4.00, 0.01), (0, 4.10, 0.025), (0, 4.18, 0.035)], [0.115, 0.095, 0.105], n=7, color=SKIN, seg_colors=[SKIN_D, SKIN_M])
b.ellipsoid((0, 4.34, 0.055), (0.27, 0.325, 0.245), SKIN, n=9, m=5, rot=(0.03, 0, 0), bands=[SKIN_D, SKIN_M, SKIN, SKIN_L, SKIN_L])
# pointed jaw & chin
b.ellipsoid((0, 4.13, 0.115), (0.155, 0.145, 0.14), SKIN, n=6, m=3, bands=[SKIN_D, SKIN_M, SKIN])
b.ellipsoid((0, 4.00, 0.14), (0.062, 0.075, 0.065), SKIN, n=5, m=2, bands=[SKIN_M, SKIN_L])
# delicate nose ridge & full alien rose mouth with small smile
b.tube([(0, 4.24, 0.285), (0.012, 4.17, 0.30), (0, 4.145, 0.30)], 0.032, n=5, color=SKIN_L)
b.tube([(-0.115, 4.06, 0.245), (-0.055, 4.04, 0.275), (0, 4.03, 0.283), (0.055, 4.04, 0.275), (0.115, 4.06, 0.245)], 0.032, n=5, color=LIP)
b.tube([(-0.08, 4.052, 0.258), (-0.03, 4.036, 0.28), (0, 4.032, 0.285), (0.03, 4.036, 0.28), (0.08, 4.052, 0.258)], 0.015, n=4, color=LIP_L)
b.tube([(-0.06, 4.02, 0.268), (0, 4.005, 0.288), (0.06, 4.02, 0.268)], 0.016, n=4, color=MOUTH)
# pearl band covering the eyes: gold ribbon + seven large pearls wrapping the brow/eye line
b.tube([(-0.255, 4.39, 0.12), (-0.23, 4.37, 0.25), (0, 4.36, 0.315), (0.23, 4.37, 0.25), (0.255, 4.39, 0.12)], 0.035, n=5, color=GOLD, seg_colors=[GOLD_D, GOLD, GOLD_L, GOLD])
for i, px in enumerate((-0.21, -0.14, -0.07, 0.0, 0.07, 0.14, 0.21)):
    pz = 0.305 - 0.035*(abs(px)/0.21)**1.6
    pr = 0.072 - 0.012*(abs(px)/0.21)
    py = 4.372 - 0.025*(abs(px)/0.21)
    b.ball((px, py, pz), pr, PEARL, n=5, m=3, bands=[PEARL_D, PEARL, PEARL_L])
    if i in (1, 3, 5):
        b.gem((px - 0.018, py + 0.02, pz + pr*0.72), 0.018, 0.012, 0.008, n=4, color='#ffffff', kind='glow')
# tiny pearl drop at each temple
for s in (-1, 1):
    b.gem((s*0.27, 4.22, 0.10), 0.04, 0.085, 0.03, n=4, color=PEARL, top_color=PEARL_L, bottom_color=PEARL_D, rot=(0.2, 0, 0))

# ---------------- veil draping from crown down sides and back ----------------
for s in (-1, 1):
    panel = [(s*0.21, 4.60), (s*0.42, 4.42), (s*0.50, 3.98), (s*0.40, 3.60), (s*0.28, 3.84), (s*0.24, 4.28)]
    b.prism(panel, 0.045, center=(0, 0, -0.07), rot=(0.10, s*0.44, -s*0.12), color=CREAM, colors={'cap0': LILAC, 'cap1': ROSE_L, 'side': GOLD_D})
    b.tube([(s*0.41, 4.42, -0.08), (s*0.48, 3.99, -0.17), (s*0.40, 3.64, -0.22)], 0.018, n=3, color=GOLD)
    b.gem((s*0.40, 3.60, -0.22), 0.038, 0.085, 0.03, n=4, color=PEARL, top_color=PEARL_L, bottom_color=OPAL_C, rot=(0, 0, 0))
back_panel = [(-0.31, 4.58), (0.31, 4.58), (0.40, 4.02), (0.33, 3.56), (0.0, 3.34), (-0.33, 3.56), (-0.40, 4.02)]
b.prism(back_panel, 0.05, center=(0, 0, -0.22), rot=(-0.12, 0, 0), color=CREAM, colors={'cap0': LILAC_D, 'cap1': LILAC_L, 'side': GOLD_D})
b.tube([(0.0, 3.36, -0.33), (0.0, 4.56, -0.25)], 0.02, n=3, color=GOLD)
b.gem((0, 3.30, -0.33), 0.048, 0.10, 0.04, n=4, color=OPAL_C, top_color=OPAL_P, bottom_color=OPAL_C, kind='glow')

# ---------------- opal crystal crest crown (small circlet + fan of iridescent crystal petals) ----------------
b.lathe([(0.27, 4.555), (0.31, 4.60), (0.255, 4.635)], n=10, center=(0, 0, 0.0), rot=(0.05, 0, 0), scale=(1.0, 1.0, 0.90), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
for i, (px, col) in enumerate(((-0.19, OPAL_C), (-0.10, OPAL_P), (0.0, OPAL_W), (0.10, OPAL_A), (0.19, OPAL_V))):
    pz = 0.29 - 0.035*abs(px)/0.19
    b.gem((px, 4.61, pz), 0.048, 0.065, 0.03, n=5, color=col, top_color=col, bottom_color=col, rot=(0.3, 0, 0), kind='glow')
# central large opal
b.gem((0, 4.715, 0.10), 0.112, 0.19, 0.12, n=6, color=OPAL_W, top_color=OPAL_P, bottom_color=OPAL_C, kind='glow')
b.gem((0, 4.72, 0.185), 0.062, 0.115, 0.06, n=5, color=OPAL_C, top_color='#ffffff', bottom_color=OPAL_V, kind='glow')
# fan of 9 opal crystal petals radiating up and out (floral crystal crest, not a chimney)
crest = [
    (-0.56, 4.72, -0.02, 0.100, OPAL_V, -0.82),
    (-0.42, 4.84, 0.00, 0.112, OPAL_C, -0.56),
    (-0.26, 4.92, 0.02, 0.122, OPAL_P, -0.32),
    (-0.10, 4.935, 0.03, 0.126, OPAL_A, -0.12),
    (0.0, 4.945, 0.04, 0.130, OPAL_W, 0.0),
    (0.10, 4.935, 0.03, 0.126, OPAL_A, 0.12),
    (0.26, 4.92, 0.02, 0.122, OPAL_P, 0.32),
    (0.42, 4.84, 0.00, 0.112, OPAL_C, 0.56),
    (0.56, 4.72, -0.02, 0.100, OPAL_V, 0.82),
]
for i, (tx, ty, tz, sz, col, rz) in enumerate(crest):
    base = (tx*0.35, 4.62+0.03*(1-abs(tx)/0.56), tz-0.02)
    b.taper([base, (tx*0.88, ty-0.13, tz)], [0.04, 0.022], n=4, color=GOLD, seg_colors=[GOLD_D, GOLD_L])
    b.gem((tx*0.94, ty - 0.05, tz+0.015), sz*0.58, sz*1.02, sz*0.75, n=5, color=col, top_color=col, bottom_color=col, rot=(0.10, 0.1, -rz*0.42), kind='glow')
    if i in (1, 2, 3, 4, 5, 6, 7):
        b.gem((tx*0.72, ty - 0.20, tz+0.04), 0.030, 0.038, 0.024, n=4, color=PEARL, top_color=PEARL_L, bottom_color=PEARL_D)
# bright glint gem at central petal
b.gem((0, 4.94, 0.10), 0.035, 0.07, 0.04, n=4, color='#ffffff', kind='glow')

# ---------------- six slender rod arms with six distinct hand poses & threads ----------------
def hand_at(pos, side, pose='pinch', reach=(0, 0, 1)):
    """Small four-fingered alien hand, poses: pinch / grip / pluck / open."""
    px, py, pz = pos
    b.ellipsoid(pos, (0.058, 0.050, 0.058), SKIN, n=6, m=3, bands=[SKIN_M, SKIN, SKIN_L])
    tips = []
    if pose == 'grip':
        # fingers curl around a side edge (pointing inward/forward)
        for i in range(4):
            fy = py + (i-1.5)*0.032
            base = (px, fy, pz + 0.02)
            mid = (px - side*0.03, fy, pz + 0.085)
            tip = (px - side*0.075, fy - 0.008, pz + 0.115)
            b.taper([base, tip], [0.019, 0.0], n=4, color=SKIN_L)
            tips.append(tip)
        # thumb wraps opposite
        tb = (px + side*0.035, py - 0.04, pz + 0.01); tt = (px + side*0.045, py - 0.05, pz + 0.095)
        b.taper([tb, tt], [0.020, 0.0], n=4, color=SKIN_L)
    elif pose == 'pinch':
        # index & middle pinch a glowing thread; ring & pinky lifted
        for i, (dy, dx, dz) in enumerate(((0.03, 0.05, 0.09), (0.03, 0.075, 0.14), (-0.02, 0.045, 0.12), (-0.035, 0.02, 0.095))):
            base = (px, py + dy*0.5, pz)
            tip = (px + side*dx, py + dy + 0.03, pz + dz)
            b.taper([base, tip], [0.018, 0.0], n=4, color=SKIN_L)
            if i in (0, 1): tips.append(tip)
        b.taper([(px - side*0.04, py, pz), (px - side*0.065, py + 0.005, pz + 0.075)], [0.019, 0.0], n=4, color=SKIN_L)
    elif pose == 'pluck':
        # downward-plucking hand: fingers extended & curled
        for i in range(4):
            dx = (i-1.5)*0.026
            base = (px + dx*0.5, py, pz)
            mid = (px + dx*1.5, py - 0.045, pz + 0.055)
            tip = (px + dx*2.0 + side*0.02, py - 0.11, pz + 0.085)
            b.taper([base, tip], [0.018, 0.0], n=4, color=SKIN_L)
            if i in (1, 2): tips.append(tip)
        b.taper([(px - side*0.035, py + 0.01, pz), (px - side*0.07, py - 0.045, pz + 0.06)], [0.019, 0.0], n=4, color=SKIN_L)
    else:  # open
        for i in range(4):
            dx = (i-1.5)*0.028
            base = (px + dx*0.5, py + 0.01, pz)
            tip = (px + dx*1.8 + side*0.04, py + 0.075, pz + 0.09 + abs(i-1.5)*0.02)
            b.taper([base, tip], [0.018, 0.0], n=4, color=SKIN_L)
            if i == 0: tips.append(tip)
        b.taper([(px - side*0.03, py + 0.01, pz), (px - side*0.075, py + 0.055, pz + 0.07)], [0.019, 0.0], n=4, color=SKIN_L)
    return tips

def arm_rod(side, start, elbow, wrist, pose, reach=(0,0,1)):
    b.tube([start, elbow, wrist], [0.068, 0.056, 0.043], n=6, color=SKIN, seg_colors=[SKIN_M, SKIN_L])
    b.gem(elbow, 0.07, 0.06, 0.06, n=5, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D)
    b.lathe([(0.048, -0.018), (0.058, 0.018)], n=5, center=wrist, rot=(0.3, 0, 0.2), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
    return hand_at(wrist, side, pose, reach)

# loom board first (held in front at y ~3.12)
LOOM = (0, 3.18, 0.68)
loom_w, loom_h = 1.08, 0.72
# wooden frame four bars
b.box((0, LOOM[1]+loom_h/2, LOOM[2]), (loom_w+0.14, 0.085, 0.09), GOLD, rot=(-0.14, 0, 0), colors=[GOLD_D, GOLD_L, GOLD_D, GOLD, GOLD, GOLD])
b.box((0, LOOM[1]-loom_h/2, LOOM[2]+0.10), (loom_w+0.14, 0.085, 0.09), GOLD, rot=(-0.14, 0, 0), colors=[GOLD_D, GOLD_L, GOLD_D, GOLD, GOLD, GOLD])
for s in (-1, 1):
    b.box((s*loom_w/2, LOOM[1], LOOM[2]+0.05), (0.085, loom_h+0.10, 0.09), WOOD, rot=(-0.14, 0, 0), colors=[WOOD_D, GOLD_L, WOOD_D, WOOD, WOOD, WOOD])
    b.gem((s*(loom_w/2+0.065), LOOM[1]+loom_h/2, LOOM[2]-0.02), 0.05, 0.07, 0.03, n=5, color=OPAL_P, top_color=PEARL_L, bottom_color=OPAL_P, kind='glow')
# rainbow warp threads stretched vertically in the loom
for i in range(8):
    tx = -0.42 + i*0.12
    col = THREADS[i % len(THREADS)]
    b.tube([(tx, LOOM[1]+loom_h/2-0.02, LOOM[2]+0.02), (tx, LOOM[1]-loom_h/2+0.08, LOOM[2]+0.13)], 0.016, n=3, color=col, kind='glow')
# woven cloth section filling lower half of loom (horizontal colourful bands)
for k, col in enumerate((THREADS[0], THREADS[1], THREADS[4], THREADS[2])):
    yy = LOOM[1]-loom_h/2+0.13 + k*0.105
    b.box((0, yy, LOOM[2]+0.075 + 0.015*(3-k)), (0.86, 0.095, 0.03), col, rot=(-0.14, 0, 0), kind='solid')
# top weft shuttle rod
b.tube([(-0.50, LOOM[1]+0.11, LOOM[2]+0.06), (0.50, LOOM[1]+0.11, LOOM[2]+0.06)], 0.032, n=5, color=CREAM)
b.gem((0.0, LOOM[1]+0.11, LOOM[2]+0.10), 0.05, 0.045, 0.03, n=5, color=OPAL_C, top_color='#ffffff', bottom_color=OPAL_C, kind='glow')

# tier 0 (upper pair): raised hands pinching glowing threads toward the loom top corners
p0l = (-0.88, 4.02, 0.22); p0r = (0.88, 4.06, 0.22)
t0l = arm_rod(-1, SHOULDERS[0][2], (-0.72, 3.98, 0.14), p0l, 'pinch')
t0r = arm_rod(1, SHOULDERS[1][2], (0.72, 3.92, 0.12), p0r, 'pinch')
# threads from upper fingers to top loom corners
b.tube([t0l[0], (-0.62, 3.92, 0.38), (-0.46, 3.55, 0.70)], 0.015, n=3, color=THREADS[1], kind='glow')
b.tube([t0r[0], (0.64, 3.96, 0.36), (0.46, 3.55, 0.70)], 0.015, n=3, color=THREADS[0], kind='glow')
# tier 1 (middle pair): two hands gripping the loom side frames
p1l = (-0.60, 3.34, 0.66); p1r = (0.60, 3.16, 0.66)
t1l = arm_rod(-1, SHOULDERS[2][2], (-0.75, 3.52, 0.45), p1l, 'grip')
t1r = arm_rod(1, SHOULDERS[3][2], (0.74, 3.48, 0.42), p1r, 'grip')
# tier 2 (lower pair): two hands plucking threads downward/outward
p2l = (-0.96, 2.88, 0.34); p2r = (0.98, 2.80, 0.32)
t2l = arm_rod(-1, SHOULDERS[4][2], (-0.86, 3.24, 0.30), p2l, 'pluck')
t2r = arm_rod(1, SHOULDERS[5][2], (0.86, 3.20, 0.28), p2r, 'pluck')
# lower threads from pluck fingers back up to the loom lower corners
b.tube([t2l[0], (-0.72, 3.06, 0.44), (-0.48, 3.04, 0.72)], 0.015, n=3, color=THREADS[4], kind='glow')
b.tube([t2l[1] if len(t2l)>1 else t2l[0], (-0.66, 3.14, 0.50), (-0.32, 3.20, 0.75)], 0.013, n=3, color=THREADS[3], kind='glow')
b.tube([t2r[0], (0.74, 2.98, 0.44), (0.48, 2.80, 0.72)], 0.015, n=3, color=THREADS[2], kind='glow')
b.tube([t2r[1] if len(t2r)>1 else t2r[0], (0.68, 3.08, 0.48), (0.30, 3.12, 0.75)], 0.013, n=3, color=THREADS[0], kind='glow')
# tiny glowing warp beads at the thread pinch points
for pt, col in ((t0l[0], THREADS[1]), (t0r[0], THREADS[0]), (t2l[0], THREADS[4]), (t2r[0], THREADS[2])):
    b.gem((pt[0], pt[1]+0.015, pt[2]+0.02), 0.035, 0.055, 0.035, n=4, color=col, top_color='#ffffff', bottom_color=col, kind='glow')

b.finish()
