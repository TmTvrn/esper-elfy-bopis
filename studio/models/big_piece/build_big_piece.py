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
# The Big Piece — second pass: restored iconic lime-green game-pawn silhouette, full round turned-wood body.
b = Builder()
G_LT='#c6ec5e'; G_HI='#b0dc44'; G='#92c634'; G_MID='#72a62c'; G_D='#4c7c22'; G_DD='#31561b'
WOOD_L='#e8c690'; WOOD='#c89a5c'; WOOD_D='#8c6238'; WOOD_DD='#5c3e22'
FOOT='#3b3f20'; FOOT_D='#232614'; FOOT_L='#58602c'
WORN='#d8f484'; SCUFF='#f2ecc4'; SCUFF_D='#a6c94a'
EYE_W='#fff8da'; IRIS='#57b83a'; PUPIL='#15200e'; BROW='#2f4e1b'; MOUTH='#1d3314'; TOOTH='#fff8e8'
TEAK='#5a4522'; FELT='#6e782e'; FELT_D='#454c1e'; FELT_L='#9aa648'; GOLD='#f0c24a'; GOLD_L='#ffe38c'; GOLD_D='#a67824'; DIE='#fff2d2'; DIE_D='#d8b88a'; PIP='#25401a'

def star_pts(r, n=5, inner=0.45, cx=0, cy=0, a0=pi/2):
    pts = []
    for i in range(n*2):
        a = a0 + i*pi/n
        rr = r if i % 2 == 0 else r*inner
        pts.append((cx + rr*cos(a), cy + rr*sin(a)))
    return pts

def wood_rim(center, y, r, h=0.14, n=8, scale=(1,1,0.88), bands=None):
    b.lathe([(r*0.88, y-h/2), (r*1.04, y), (r*0.88, y+h/2)], n=n, center=center, scale=scale, color=WOOD,
            seg_colors=bands[:2] if bands else [WOOD_D, WOOD_L])

# ---------------- feet, legs and flared pawn base ----------------
for s in (-1, 1):
    x = s * 0.43
    b.box((x, 0.075, 0.10), (0.62, 0.15, 0.92), FOOT_D, colors=[FOOT_D, FOOT, FOOT_D, FOOT, FOOT, FOOT])
    b.ellipsoid((x, 0.22, 0.18), (0.29, 0.20, 0.40), FOOT, n=6, m=3, bands=[FOOT_D, FOOT, FOOT_L])
    b.box((x, 0.15, 0.495), (0.48, 0.11, 0.06), WOOD_D)
    b.lathe([(0.30, 0.28), (0.37, 0.55), (0.40, 0.90), (0.35, 1.14), (0.32, 1.24)], n=6, center=(x, 0, -0.02), scale=(1.0, 1.0, 0.90),
            color=G, seg_colors=[WOOD_D, G_MID, G_HI, G_MID])
    wood_rim((x, 0, -0.02), 0.36, 0.34, h=0.10, n=6, scale=(1,1,0.9), bands=[WOOD_D, WOOD])
    wood_rim((x, 0, -0.02), 1.03, 0.395, h=0.11, n=6, scale=(1,1,0.9), bands=[WOOD_L, WOOD])
# flared hip/seat joining the legs (turned-wood rim at bottom)
b.lathe([(0.34, 1.12), (0.60, 1.23), (0.72, 1.42), (0.67, 1.60), (0.62, 1.66)], n=8, center=(0, 0, -0.01), scale=(1.0, 1.0, 0.86),
        color=G, seg_colors=[WOOD_D, G_MID, G, G_MID])
wood_rim((0, 0, -0.01), 1.23, 0.61, h=0.13, n=8, scale=(1,1,0.86), bands=[WOOD_D, WOOD])
wood_rim((0, 0, 0.0), 1.63, 0.67, h=0.17, n=8, scale=(1,1,0.86), bands=[WOOD_D, WOOD_L])

# ---------------- torso: broad shoulders, tapered chest, forward lean ----------------
b.lathe([(0.62, 1.70), (0.76, 1.87), (0.92, 2.10), (1.06, 2.33), (1.03, 2.49), (0.82, 2.61), (0.55, 2.66)], n=8, center=(0, 0, 0.07), scale=(1.0, 1.0, 0.80),
        color=G, seg_colors=[G_MID, G, G_HI, G, G_MID, G_D])
# lighter worn front panel patch (painted wood worn on belly) + scuffs
b.ellipsoid((0, 2.12, 0.67), (0.49, 0.45, 0.10), WORN, n=7, m=3, bands=[G_HI, WORN, G_LT])
for (dx, dy, rot, w) in ((-0.18, 2.20, 0.4, 0.17), (0.15, 2.00, -0.25, 0.12)):
    b.box((dx, dy, 0.752), (w, 0.028, 0.02), SCUFF, rot=(0, 0, rot))
b.tube([(0, 1.80, 0.61), (0, 2.20, 0.72), (0, 2.52, 0.62)], 0.025, n=4, color=WOOD_D)
# turned wooden shoulder plates / arm joints
for s in (-1, 1):
    b.lathe([(0.35, -0.10), (0.40, 0.03), (0.32, 0.14)], n=7, center=(s*0.99, 2.38, 0.07), rot=(0, 0, s*pi/2), scale=(1,1,0.92),
            color=WOOD, seg_colors=[WOOD_D, WOOD_L])
    b.gem((s*1.145, 2.38, 0.07), 0.115, 0.05, 0.03, n=5, color=G_D, top_color=G, bottom_color=G_DD, rot=(0, 0, s*pi/2))
    b.gem((s*1.19, 2.38, 0.07), 0.045, 0.035, 0.02, n=4, color=GOLD, rot=(0, 0, s*pi/2))

# ---------------- turned wooden neck collar and big round head ----------------
wood_rim((0, 0, 0.08), 2.67, 0.56, h=0.19, n=8, scale=(1,1,0.86), bands=[WOOD_D, WOOD_L])
b.lathe([(0.50, 2.72), (0.47, 2.82), (0.53, 2.87)], n=8, center=(0, 0, 0.11), scale=(1,1,0.86), color=G_MID, seg_colors=[WOOD, G_MID])
HC = (0, 3.43, 0.16)
b.ellipsoid(HC, (0.80, 0.79, 0.76), G, n=8, m=5, bands=[G_MID, G, G_HI, G_LT, G])
b.ellipsoid((-0.10, 3.84, 0.63), (0.38, 0.20, 0.22), G_LT, n=6, m=3, rot=(-0.35, 0.1, -0.15), bands=[G_HI, G_LT, WORN])
wood_rim((0, 0, 0.16), 4.165, 0.24, h=0.12, n=7, scale=(1,1,1), bands=[WOOD_D, WOOD_L])
b.gem((0, 4.24, 0.16), 0.11, 0.08, 0.05, n=5, color=G_HI, top_color=G_LT, bottom_color=G_D)
# subtle cheek planes
b.ellipsoid((-0.36, 3.04, 0.68), (0.25, 0.20, 0.14), G_HI, n=5, m=2, rot=(0, 0, -0.2))
b.ellipsoid((0.38, 3.02, 0.66), (0.23, 0.19, 0.13), WORN, n=5, m=2, rot=(0, 0, 0.2))

# ---------------- three eyes set into sockets ----------------
for s, ex, ey, es in ((-1, -0.31, 3.53, 1.0), (1, 0.31, 3.47, 0.94)):
    b.ellipsoid((ex, ey, 0.80), (0.24*es, 0.25*es, 0.085), BROW, n=5, m=2)
    b.ellipsoid((ex, ey, 0.85), (0.185*es, 0.20*es, 0.065), EYE_W, n=6, m=3, bands=[SCUFF_D, EYE_W, '#ffffff'])
    b.ellipsoid((ex + (0.03 if s>0 else -0.015), ey - 0.015, 0.905), (0.088*es, 0.10*es, 0.032), IRIS, n=5, m=2)
    b.ellipsoid((ex + (0.03 if s>0 else -0.015), ey - 0.015, 0.93), (0.045*es, 0.055*es, 0.020), PUPIL, n=5, m=2)
    b.gem((ex + (0.055 if s>0 else 0.01), ey + 0.025, 0.95), 0.028, 0.018, 0.012, n=4, color='#ffffff', kind='glow')
    b.tube([(ex-0.20*es, ey+0.14*es, 0.805), (ex, ey+0.225*es, 0.86), (ex+0.20*es, ey+0.14*es, 0.805)], 0.030, n=3, color=G_MID)
# raised brow over viewer-left eye, flatter brow over right
b.tube([(-0.56, 3.76, 0.76), (-0.32, 3.86, 0.84), (-0.04, 3.69, 0.83)], 0.060, n=4, color=BROW)
b.tube([(0.10, 3.68, 0.83), (0.31, 3.66, 0.84), (0.53, 3.58, 0.78)], 0.054, n=4, color=BROW)
# third eye on forehead framed by wooden ring
b.lathe([(0.155, 0.0), (0.135, 0.07)], n=7, center=(0.0, 3.94, 0.785), rot=(pi/2 - 0.15, 0, 0), color=WOOD_L, seg_colors=[WOOD_D, WOOD_L])
b.ellipsoid((0.0, 3.94, 0.80), (0.118, 0.115, 0.060), EYE_W, n=5, m=3)
b.ellipsoid((0.0, 3.94, 0.845), (0.060, 0.062, 0.028), '#f0a23a', n=5, m=2)
b.ellipsoid((0.0, 3.94, 0.87), (0.032, 0.036, 0.018), PUPIL, n=5, m=2)
b.gem((0.018, 3.968, 0.886), 0.015, 0.012, 0.008, n=4, color='#ffffff', kind='glow')
# crooked smile: off-centre smirk with raised corner, inner lip, tooth & dimple
b.tube([(-0.30, 3.06, 0.71), (-0.12, 3.006, 0.758), (0.10, 3.04, 0.762), (0.28, 3.13, 0.72), (0.35, 3.22, 0.68)], 0.056, n=4, color=MOUTH)
b.tube([(-0.24, 3.04, 0.728), (-0.05, 3.00, 0.762), (0.12, 3.03, 0.762)], 0.020, n=3, color=G_D)
b.box((0.25, 3.115, 0.728), (0.075, 0.07, 0.035), TOOTH, rot=(-0.2, 0.25, 0.3))
b.tube([(0.37, 3.28, 0.665), (0.41, 3.34, 0.64)], 0.024, n=4, color=G_D)

# ---------------- arms: left holds die on flat palm; right rests on table edge ----------------
# Left arm (x negative)
SHL = (-0.99, 2.34, 0.06); ELL = (-1.14, 1.96, 0.34); WRL = (-0.98, 1.91, 0.62)
b.tube([SHL, (-1.10, 2.15, 0.17), ELL], [0.19, 0.18, 0.165], n=6, color=G, seg_colors=[G_MID, G_HI])
b.tube([ELL, (-1.08, 1.86, 0.48), WRL], [0.165, 0.16, 0.145], n=6, color=G_HI, seg_colors=[G, G_LT])
b.ball(ELL, 0.185, G_MID, n=6, m=3, bands=[G_D, G_MID, G_LT])
b.lathe([(0.14, -0.04), (0.168, 0), (0.14, 0.04)], n=6, center=WRL, rot=(1.62, 0.418, 0), color=WOOD, seg_colors=[WOOD_D, WOOD_L])
HANDL = (-0.90, 1.96, 0.72)
b.ellipsoid(HANDL, (0.19, 0.085, 0.20), G_LT, n=6, m=3, bands=[G_MID, G, G_LT])
for i, (dx, dz, ln) in enumerate(((-0.13, 0.04, 0.20), (-0.045, 0.06, 0.23), (0.045, 0.06, 0.23), (0.13, 0.035, 0.20))):
    base = (HANDL[0] + dx*0.55, HANDL[1] + 0.01, HANDL[2] + 0.14)
    tip = (HANDL[0] + dx + dx*0.12, HANDL[1] + 0.05, HANDL[2] + 0.14 + ln)
    b.taper([base, tip], [0.062, 0.0], n=4, color=G_LT)
b.taper([(HANDL[0]+0.15, HANDL[1]+0.01, HANDL[2]-0.02), (HANDL[0]+0.31, HANDL[1]+0.07, HANDL[2]+0.12)], [0.06, 0.0], n=4, color=G_LT)
# glowing cream die (6-pip front and 3-pip side) on flat palm
DM = (HANDL[0], HANDL[1] + 0.25, HANDL[2] + 0.16)
b.box(DM, (0.34, 0.34, 0.34), DIE, rot=(0.12, 0.42, 0.10), colors=[DIE_D, DIE, DIE_D, DIE, DIE, DIE_D])
def die_pt(u, v, w):
    cy, sy = cos(0.42), sin(0.42); cx, sx = cos(0.12), sin(0.12)
    x1 = u*cy + w*sy; z1 = -u*sy + w*cy; y1 = v
    y2 = y1*cx - z1*sx; z2 = y1*sx + z1*cx
    return (DM[0] + x1, DM[1] + y2, DM[2] + z2)
for a, c in ((-0.095, -0.095), (-0.095, 0), (-0.095, 0.095), (0.095, -0.095), (0.095, 0), (0.095, 0.095)):
    b.gem(die_pt(a, c, 0.172), 0.036, 0.012, 0.01, n=4, color=PIP, rot=(0.12, 0.42, 0))
for a, c in ((-0.09, -0.09), (0, 0), (0.09, 0.09)):
    b.gem(die_pt(0.172, a, c), 0.034, 0.012, 0.01, n=4, color=PIP, rot=(0, 0.42, pi/2))

# Right arm (x positive): bent down, palm resting flat on an unseen table edge
SHR = (0.99, 2.34, 0.06); ELR = (1.15, 1.84, 0.20); WRR = (0.98, 1.38, 0.44)
b.tube([SHR, (1.12, 2.08, 0.12), ELR], [0.19, 0.18, 0.165], n=6, color=G, seg_colors=[G_MID, G_HI])
b.tube([ELR, (1.08, 1.60, 0.33), WRR], [0.165, 0.16, 0.145], n=6, color=G_HI, seg_colors=[G, G_LT])
b.ball(ELR, 0.185, G_MID, n=6, m=3, bands=[G_D, G_MID, G_LT])
b.lathe([(0.14, -0.04), (0.168, 0), (0.14, 0.04)], n=6, center=WRR, rot=(2.55, -0.42, 0), color=WOOD, seg_colors=[WOOD_D, WOOD_L])
HANDR = (0.94, 1.21, 0.54)
b.ellipsoid(HANDR, (0.20, 0.075, 0.19), G_LT, n=6, m=3, bands=[G_MID, G, G_LT])
for i, (dx, dz, ln) in enumerate(((-0.13, 0.05, 0.18), (-0.045, 0.06, 0.21), (0.045, 0.06, 0.21), (0.13, 0.04, 0.18))):
    base = (HANDR[0] + dx*0.55, HANDR[1], HANDR[2] + 0.13)
    tip = (HANDR[0] + dx*1.15, HANDR[1] - 0.055, HANDR[2] + 0.13 + ln)
    b.taper([base, tip], [0.06, 0.0], n=4, color=G_LT)
b.taper([(HANDR[0]+0.155, HANDR[1], HANDR[2]-0.02), (HANDR[0]+0.29, HANDR[1]-0.04, HANDR[2]+0.12)], [0.06, 0.0], n=4, color=G_LT)

# ---------------- designed back: felt sole, maker's star, old score marks ----------------
b.ellipsoid((0, 1.48, -0.63), (0.56, 0.48, 0.085), FELT_D, n=7, m=3)
b.ellipsoid((0, 1.48, -0.68), (0.46, 0.38, 0.06), FELT, n=7, m=3, bands=[FELT_D, FELT, FELT_L])
b.ellipsoid((0, 1.48, -0.722), (0.26, 0.20, 0.03), FELT_L, n=6, m=2)
for k in range(4):
    a = tau * k / 4 + 0.4
    b.gem((0.50*cos(a), 1.48 + 0.42*sin(a), -0.665), 0.052, 0.035, 0.02, n=4, color=GOLD, rot=(pi/2, 0, 0))
# maker's star (gold star inlaid on upper back) with green centre gem
b.prism(star_pts(0.29, 5, 0.46), 0.07, center=(-0.06, 2.24, -0.77), rot=(pi, 0.1, 0.12), color=GOLD, colors={'cap0': GOLD_D, 'cap1': GOLD_L, 'side': GOLD_D})
b.gem((-0.06, 2.24, -0.812), 0.085, 0.035, 0.02, n=5, color=G_MID, rot=(pi/2, 0, 0))
# old score marks carved into the wood on back left flank (4 tallies + slash)
for k, dx in enumerate((-0.50, -0.42, -0.34, -0.26)):
    yy = 2.14 + 0.02*(k % 2)
    b.box((dx, yy, -0.795 + 0.035*abs(dx+0.38)), (0.035, 0.24, 0.03), TEAK, rot=(0, 0, 0.10*(k-1.5)))
b.box((-0.38, 2.14, -0.82), (0.44, 0.035, 0.03), TEAK, rot=(0, 0, 0.55))
# wood grain seams & worn highlight on back
b.tube([(-0.46, 2.50, -0.55), (-0.25, 3.10, -0.62), (0.0, 3.48, -0.58)], 0.02, n=4, color=WOOD_D)
b.tube([(0.44, 2.48, -0.55), (0.28, 2.95, -0.63), (0.10, 3.22, -0.67)], 0.018, n=4, color=SCUFF_D)
b.ellipsoid((0.38, 3.68, -0.46), (0.28, 0.24, 0.16), G_HI, n=5, m=2, rot=(0.3, 0.2, 0.4))
b.tube([(-0.62, 3.30, 0.05), (-0.30, 3.22, -0.56), (0.30, 3.22, -0.56), (0.62, 3.30, 0.05)], 0.022, n=4, color=WOOD_D)

b.finish()
