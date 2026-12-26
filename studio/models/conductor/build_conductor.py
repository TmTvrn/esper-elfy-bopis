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
# The Conductor — second pass: tall alien tuning-fork conductor with organic digitigrade legs, split-tail tailcoat, rainbow spine.
b = Builder()
SKIN='#c9bde0'; SKIN_L='#e4dcf2'; SKIN_M='#a996c8'; SKIN_D='#7c6aa4'; SKIN_DD='#584782'
IVORY='#f0e7d2'; IVORY_L='#fbf6e8'; IVORY_D='#cdbfa2'; BONE='#d8c9a8'
RED='#c83234'; RED_L='#e84a44'; RED_D='#7a1c28'; CRIMSON='#9c2430'
GOLD='#e8b24c'; GOLD_L='#ffe08a'; GOLD_D='#9a6c24'; CYAN='#5fd8e0'; CYAN_L='#c8fbff'; CYAN_D='#258c9a'
PLUM='#5c3468'; PLUM_D='#351c42'; PLUM_L='#88549a'; DARK='#1b1428'
EYE_W='#f3efff'; EYE_IRIS='#4aa6c8'; EYE_D='#171024'; MOUTH='#6a4a86'

def blade(points, thick, center, rot=(0,0,0), outer=IVORY, inner=RED, edge=GOLD, scale=(1,1,1)):
    b.prism(points, thick, center=center, rot=rot, scale=scale, color=outer, colors={'cap0': inner, 'cap1': outer, 'side': edge})

# ---------------- organic tapered alien legs (digitigrade, three-toed) ----------------
for s in (-1, 1):
    x = s * 0.16
    fwd = 0.04 if s > 0 else -0.02
    hip = (x, 1.18, 0.0)
    knee = (x + s*0.035, 0.78, 0.14 + fwd)
    hock = (x + s*0.025, 0.44, -0.10 + fwd*0.5)
    ankle = (x, 0.14, 0.045 + fwd)
    # thigh (plum fitted upper), shin & hock (pale lilac skin)
    b.tube([hip, (x + s*0.03, 0.97, 0.08 + fwd*0.5), knee], [0.135, 0.125, 0.095], n=7, color=PLUM, seg_colors=[PLUM_D, PLUM_L])
    b.tube([knee, (x + s*0.03, 0.60, 0.02 + fwd*0.7), hock], [0.096, 0.078, 0.060], n=7, color=SKIN_M, seg_colors=[SKIN_M, SKIN])
    b.tube([hock, (x, 0.28, -0.025 + fwd*0.5), ankle], [0.060, 0.052, 0.058], n=7, color=SKIN, seg_colors=[SKIN_M, SKIN_L])
    # organic knee-cap gem & gold hock band
    b.gem(knee, 0.085, 0.07, 0.06, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(pi/2, 0, 0), kind='glow')
    b.lathe([(0.068, -0.025), (0.078, 0.0), (0.066, 0.028)], n=6, center=hock, rot=(0.35, 0, 0), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
    # three slender pointed alien toes touching the floor at y=0
    for k, dx in enumerate((-0.06, 0.0, 0.06)):
        base = (ankle[0] + dx*0.4, 0.075, ankle[2] + 0.02)
        mid = (ankle[0] + dx*1.0, 0.030, ankle[2] + 0.13 + abs(dx)*0.3)
        tip = (ankle[0] + dx*1.45, 0.012, ankle[2] + 0.25 - abs(dx)*0.45)
        b.taper([base, mid, tip], [0.040, 0.030, 0.0], n=5, color=SKIN_L, seg_colors=[SKIN, SKIN_L])
    # back dew-claw / heel spur
    b.taper([(ankle[0], 0.11, ankle[2]-0.03), (ankle[0], 0.04, ankle[2]-0.13)], [0.035, 0.0], n=4, color=SKIN_M)
    # gold thigh garter
    b.lathe([(0.128, 0.94), (0.14, 0.965), (0.126, 0.99)], n=7, center=(x + s*0.03, 0, 0.08 + fwd*0.5), color=GOLD, seg_colors=[GOLD_D, GOLD_L])

# ---------------- fitted ivory tailcoat torso, high collar, red lining ----------------
# hip coat base & fitted torso
b.lathe([(0.29, 1.20), (0.30, 1.34), (0.27, 1.52), (0.33, 1.72), (0.41, 1.90), (0.38, 2.00), (0.20, 2.06)], n=9, center=(0, 0, 0.015), scale=(1.0, 1.0, 0.68),
        color=IVORY, seg_colors=[IVORY_D, IVORY, IVORY_L, IVORY, BONE, IVORY_D])
# central front red waistcoat panel with gold trim
b.prism([(-0.10, 1.27), (0.10, 1.27), (0.13, 1.55), (0.10, 1.84), (0.0, 1.90), (-0.10, 1.84), (-0.13, 1.55)], 0.05, center=(0, 0, 0.235), color=CRIMSON,
        colors={'cap0': CRIMSON, 'cap1': RED, 'side': GOLD_D})
b.tube([(-0.11, 1.30, 0.265), (-0.135, 1.56, 0.255), (-0.105, 1.84, 0.235)], 0.018, n=4, color=GOLD)
b.tube([(0.11, 1.30, 0.265), (0.135, 1.56, 0.255), (0.105, 1.84, 0.235)], 0.018, n=4, color=GOLD)
# three small gold buttons on waistcoat
for yy in (1.40, 1.54, 1.68):
    b.gem((0, yy, 0.272), 0.038, 0.028, 0.018, n=4, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(pi/2, 0, 0.785))
# gold & red belt/waistband
b.lathe([(0.285, 1.26), (0.325, 1.31), (0.29, 1.37)], n=9, center=(0, 0, 0.015), scale=(1,1,0.68), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
b.gem((0, 1.315, 0.305), 0.075, 0.055, 0.03, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(pi/2, 0, 0), kind='glow')
# fitted back seam & coat tails: two long split tails sweeping back/out with red lining & gold edge, crystal tips
for s in (-1, 1):
    # outer tail panel (broad faces front/back: cap0=-z outer ivory, cap1=+z red lining)
    tail = [(s*0.10, 1.36), (s*0.36, 1.30), (s*0.50, 0.86), (s*0.42, 0.42), (s*0.24, 0.20), (s*0.20, 0.68), (s*0.08, 1.02)]
    blade(tail, 0.055, center=(0, 0, -0.27), rot=(0.18, s*0.22, 0), outer=IVORY, inner=RED, edge=GOLD)
    # gold trim along outer tail edge
    b.tube([(s*0.34, 1.29, -0.33), (s*0.49, 0.86, -0.31), (s*0.42, 0.43, -0.24), (s*0.24, 0.20, -0.20)], 0.022, n=4, color=GOLD)
    # crystal point at tail tip
    b.gem((s*0.235, 0.17, -0.20), 0.07, 0.12, 0.05, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(0.15, 0, s*0.15), kind='glow')
    # shorter side peplum panel at hip, flared out (shows red lining from front edge)
    pep = [(s*0.24, 1.30), (s*0.36, 1.24), (s*0.44, 0.94), (s*0.30, 0.98), (s*0.22, 1.12)]
    blade(pep, 0.05, center=(0, 0, 0.09), rot=(-0.16, s*-0.30, 0), outer=IVORY, inner=RED, edge=GOLD)
    b.gem((s*0.39, 0.935, 0.19), 0.05, 0.085, 0.04, n=4, color=GOLD_L, rot=(-0.16, s*-0.30, 0))
# high flared collar framing neck (red inside, ivory outside)
for s in (-1, 1):
    col = [(s*0.12, 2.00), (s*0.31, 2.04), (s*0.39, 2.24), (s*0.26, 2.30), (s*0.10, 2.12)]
    blade(col, 0.05, center=(0, 0, -0.02), rot=(-0.12, s*0.28, 0), outer=IVORY, inner=RED, edge=GOLD)
b.lathe([(0.23, 2.02), (0.27, 2.08), (0.22, 2.12)], n=8, center=(0, 0, 0.01), scale=(1,1,0.72), color=RED_D, seg_colors=[CRIMSON, RED])
# small red cravat & gold clasp at throat
b.prism([(-0.08, 1.94), (0.08, 1.94), (0.05, 2.09), (-0.05, 2.09)], 0.045, center=(0, 0, 0.245), color=RED, colors={'cap0': CRIMSON, 'cap1': RED_L, 'side': GOLD_D})
b.gem((0, 2.01, 0.275), 0.045, 0.03, 0.02, n=5, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(pi/2, 0, 0))

# ---------------- back: seven small spine crystals in rainbow colours ----------------
RAINBOW = ['#ff4a4a', '#ff9a3a', '#ffd23a', '#8fe05a', '#3fd8c0', '#4f9aff', '#9a6aff']
for i, col in enumerate(RAINBOW):
    yy = 1.98 - i * 0.088
    zz = -0.255 - 0.022 * (i - 3) ** 2 * -1 if False else -0.268 - 0.026 * abs(i - 3)
    b.gem((0, yy, zz), 0.045, 0.095, 0.060, n=5, color=col, top_color=col, bottom_color=col, rot=(0.12, 0, 0))
    b.gem((0, yy, zz - 0.035), 0.028, 0.05, 0.03, n=4, color='#ffffff', rot=(0.12, 0, 0), kind='glow')
    b.box((0, yy, zz + 0.025), (0.09, 0.035, 0.025), GOLD_D)
# central seam lines on back coat
b.tube([(0, 1.38, -0.235), (0, 1.72, -0.29), (0, 2.00, -0.245)], 0.02, n=4, color=GOLD_D)

# ---------------- slender neck, alien head, calm face, ear-frills ----------------
b.tube([(0, 2.06, 0.015), (0, 2.18, 0.02), (0, 2.28, 0.025)], [0.105, 0.085, 0.095], n=7, color=SKIN, seg_colors=[SKIN_M, SKIN_L])
HC = (0, 2.38, 0.035)
b.ellipsoid(HC, (0.175, 0.215, 0.165), SKIN, n=9, m=5, rot=(0.04, 0, 0), bands=[SKIN_D, SKIN_M, SKIN, SKIN_L, SKIN_L])
# slender pointed chin/jaw
b.ellipsoid((0, 2.225, 0.095), (0.095, 0.075, 0.085), SKIN_M, n=6, m=3, bands=[SKIN_D, SKIN_M, SKIN])
# pointed alien ear-frills (two per side, swept back/out, cyan-tipped)
for s in (-1, 1):
    b.gem((s*0.155, 2.41, -0.005), 0.05, 0.105, 0.05, n=4, color=SKIN_M, top_color=SKIN_L, bottom_color=SKIN_D, rot=(0.15, s*0.2, s*-1.05))
    b.gem((s*0.165, 2.32, -0.03), 0.035, 0.075, 0.04, n=4, color=SKIN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(0.3, s*0.35, s*-1.25))
    b.gem((s*0.22, 2.445, -0.05), 0.024, 0.05, 0.025, n=4, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(0.2, s*0.2, s*-1.4), kind='glow')
# big calm alien eyes
for s in (-1, 1):
    ex = s * 0.078; ey = 2.40
    b.ellipsoid((ex, ey, 0.155), (0.062, 0.077, 0.045), SKIN_D, n=6, m=2, rot=(0, 0, s*0.15))
    b.ellipsoid((ex + s*0.006, ey, 0.172), (0.050, 0.064, 0.035), EYE_W, n=6, m=3, bands=[SKIN_M, EYE_W, '#ffffff'])
    b.ellipsoid((ex + s*0.010, ey - 0.004, 0.192), (0.031, 0.041, 0.018), EYE_IRIS, n=6, m=2)
    b.ellipsoid((ex + s*0.010, ey - 0.004, 0.203), (0.017, 0.022, 0.010), EYE_D, n=5, m=2)
    b.gem((ex + s*0.020, ey + 0.015, 0.213), 0.012, 0.008, 0.006, n=4, color='#ffffff', kind='glow')
    # serene upper eyelid/brow ridge
    b.tube([(ex - s*0.065, ey + 0.055, 0.165), (ex + s*0.005, ey + 0.082, 0.185), (ex + s*0.066, ey + 0.055, 0.165)], 0.018, n=4, color=SKIN_D)
# small brow gems & tiny nose ridge
b.gem((0, 2.385, 0.185), 0.025, 0.045, 0.02, n=4, color=SKIN_L, rot=(0.25, 0, 0))
b.tube([(0, 2.36, 0.195), (0.005, 2.315, 0.20)], 0.018, n=4, color=SKIN_L)
# small calm mouth
b.tube([(-0.055, 2.288, 0.168), (0, 2.275, 0.18), (0.055, 2.288, 0.168)], 0.016, n=4, color=MOUTH)
b.tube([(-0.035, 2.282, 0.172), (0, 2.268, 0.181), (0.035, 2.282, 0.172)], 0.008, n=3, color='#b090cc')

# ---------------- crest: fan of golden tuning-fork reeds with crystal tips ----------------
# narrow brass crown band across forehead
b.lathe([(0.165, 2.505), (0.18, 2.535), (0.15, 2.555)], n=8, center=(0, 0, 0.02), rot=(0.08, 0, 0), scale=(1.0, 1.0, 0.88), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
b.gem((0, 2.545, 0.17), 0.055, 0.06, 0.025, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(0.4, 0, 0), kind='glow')
# 7 fanning reeds/tuning forks
crest_specs = [
    (0.0, 2.82, 0.02, 0.10, CYAN, True),
    (-0.10, 2.80, 0.01, 0.095, GOLD_L, True), (0.10, 2.80, 0.01, 0.095, GOLD_L, True),
    (-0.20, 2.74, 0.00, 0.085, '#ff8fb0', True), (0.20, 2.74, 0.00, 0.085, '#ff8fb0', True),
    (-0.31, 2.66, -0.01, 0.075, '#b890ff', True), (0.31, 2.66, -0.01, 0.075, '#b890ff', True),
]
for i, (tx, ty, tz, r, col, glow) in enumerate(crest_specs):
    base = (tx*0.42, 2.52 - abs(tx)*0.12, 0.02 + tz)
    mid = (tx*0.74, 2.52 + (ty-2.52)*0.52, 0.016 + tz)
    tip = (tx, ty, tz)
    # slender reed shaft
    b.taper([base, mid, (tip[0], tip[1]-0.10, tip[2])], [0.032, 0.026, 0.018], n=4, color=GOLD, seg_colors=[GOLD_D, GOLD])
    # tuning fork twin tines flanking tip (small V)
    if abs(tx) < 0.25:
        for sgn in (-1, 1):
            b.taper([(tip[0]*0.92, tip[1]-0.15, tip[2]), (tip[0] + sgn*0.048, tip[1]-0.04, tip[2])], [0.018, 0.006], n=4, color=GOLD_L)
    # crystal reed tip
    b.gem((tip[0], tip[1]-0.035, tip[2]), r*0.55, r*1.15, r*0.7, n=5, color=col, top_color='#ffffff', bottom_color=col, kind='glow' if glow else 'solid', rot=(0, 0, -tx*0.7))
    b.gem(base, 0.038, 0.035, 0.02, n=4, color=GOLD_D)

# ---------------- long arms: one raises the baton, one opens to the notes ----------------
def arm(side, shoulder, elbow, wrist, hand, fingers_dir):
    # fitted ivory sleeve upper & forearm
    b.tube([shoulder, ((shoulder[0]+elbow[0])/2, (shoulder[1]+elbow[1])/2+0.02, (shoulder[2]+elbow[2])/2), elbow], [0.135, 0.12, 0.10], n=7, color=IVORY, seg_colors=[IVORY_D, IVORY_L])
    b.ball(elbow, 0.105, IVORY, n=6, m=3, bands=[BONE, IVORY, IVORY_L])
    b.tube([elbow, ((elbow[0]+wrist[0])/2, (elbow[1]+wrist[1])/2, (elbow[2]+wrist[2])/2+0.02), wrist], [0.10, 0.086, 0.072], n=7, color=IVORY, seg_colors=[IVORY, IVORY_L])
    # red-lined cuff & gold ring at wrist
    dx, dy, dz = wrist[0]-elbow[0], wrist[1]-elbow[1], wrist[2]-elbow[2]
    L = max(0.001, (dx*dx+dy*dy+dz*dz)**0.5)
    ux, uy, uz = dx/L, dy/L, dz/L
    b.tube([(wrist[0]-ux*0.08, wrist[1]-uy*0.08, wrist[2]-uz*0.08), (wrist[0]+ux*0.01, wrist[1]+uy*0.01, wrist[2]+uz*0.01)], [0.082, 0.078], n=7, color=RED, seg_colors=[CRIMSON, RED_L])
    b.tube([(wrist[0]-ux*0.02, wrist[1]-uy*0.02, wrist[2]-uz*0.02), (wrist[0]+ux*0.03, wrist[1]+uy*0.03, wrist[2]+uz*0.03)], [0.084, 0.080], n=7, color=GOLD, seg_colors=[GOLD_D, GOLD_L])
    # slender lilac palm
    b.ellipsoid(hand, (0.066, 0.058, 0.066), SKIN, n=6, m=3, bands=[SKIN_M, SKIN, SKIN_L])
    # four long alien fingers + thumb
    for fi in range(4):
        ang = (-0.45 + fi*0.30) + fingers_dir.get('spread', 0)
        fl = fingers_dir.get('len', 0.17) * (0.86 + 0.07*fi)
        fd = fingers_dir.get('dir', (0, 1, 0))
        if fingers_dir.get('open'):
            vec = (sin(ang)*0.8 + side*0.15, cos(ang)*0.55, 0.35)
        else:
            vec = (fd[0] + sin(ang)*0.25, fd[1], fd[2] + cos(ang)*0.15)
        vl = (vec[0]**2 + vec[1]**2 + vec[2]**2)**0.5
        v = (vec[0]/vl, vec[1]/vl, vec[2]/vl)
        fbase = (hand[0] + side*0.015, hand[1] + 0.025, hand[2] + 0.02 + (fi-1.5)*0.024)
        fmid = (fbase[0] + v[0]*fl*0.55, fbase[1] + v[1]*fl*0.55, fbase[2] + v[2]*fl*0.55)
        ftip = (fbase[0] + v[0]*fl, fbase[1] + v[1]*fl, fbase[2] + v[2]*fl)
        b.taper([fbase, fmid, ftip], [0.021, 0.017, 0.0], n=4, color=SKIN_L, seg_colors=[SKIN, SKIN_L])
    # thumb
    tb = (hand[0] - side*0.05, hand[1] + 0.02, hand[2] + 0.03)
    tt = (hand[0] - side*0.075, hand[1] + 0.085, hand[2] + 0.09)
    b.taper([tb, ((tb[0]+tt[0])/2, (tb[1]+tt[1])/2+0.02, (tb[2]+tt[2])/2), tt], [0.023, 0.019, 0.0], n=4, color=SKIN_L)

# viewer-left (x negative) arm raised with baton
SH_L = (-0.39, 1.92, 0.02); EL_L = (-0.71, 1.72, 0.08); WR_L = (-0.82, 2.20, 0.12); HA_L = (-0.84, 2.30, 0.125)
arm(-1, SH_L, EL_L, WR_L, HA_L, {'dir': (-0.18, 1, 0.10), 'len': 0.10, 'spread': 0.1})
# golden baton with cyan crystal tip in raised hand
b.taper([(-0.88, 2.30, 0.135), (-0.80, 2.55, 0.15), (-0.69, 2.84, 0.165)], [0.022, 0.018, 0.012], n=5, color=GOLD, seg_colors=[GOLD_D, GOLD_L])
b.gem((-0.685, 2.855, 0.165), 0.04, 0.085, 0.05, n=5, color=CYAN, top_color='#ffffff', bottom_color=CYAN_D, rot=(0, 0, 0.47), kind='glow')
b.gem((-0.89, 2.27, 0.132), 0.045, 0.04, 0.03, n=5, color=GOLD_L, top_color='#ffffff', bottom_color=GOLD_D)
# glowing note spark floating over open right palm
b.gem((0.885, 1.92, 0.40), 0.05, 0.06, 0.06, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, kind='glow')
b.box((0.91, 2.03, 0.40), (0.035, 0.24, 0.035), CYAN, kind='glow')
b.box((0.895, 2.14, 0.40), (0.16, 0.055, 0.055), CYAN_L, kind='glow', rot=(0, 0, -0.35))

# viewer-right (x positive) arm opened to the notes (palm up, fingers spread)
SH_R = (0.39, 1.92, 0.02); EL_R = (0.64, 1.66, 0.10); WR_R = (0.77, 1.68, 0.24); HA_R = (0.815, 1.72, 0.31)
arm(1, SH_R, EL_R, WR_R, HA_R, {'open': True, 'dir': (0.2, 1, 0.2), 'len': 0.16, 'spread': 0.1})
# shoulder caps with gold epaulette rings
for s in (-1, 1):
    b.lathe([(0.15, -0.04), (0.18, 0.0), (0.145, 0.05)], n=7, center=(s*0.415, 1.925, 0.02), rot=(0, 0, s*pi/2), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
    b.gem((s*0.47, 1.925, 0.02), 0.055, 0.04, 0.025, n=5, color=CYAN, top_color=CYAN_L, bottom_color=CYAN_D, rot=(0, 0, s*pi/2), kind='glow')

b.finish()
