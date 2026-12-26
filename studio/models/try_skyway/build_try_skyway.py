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
# Try-it: Hand propeller — second pass: non-monkey stub-winged alien aviator, one eye under flying cap, spinning propeller part `move`.
b = Builder()
RUST='#a64a28'; RUST_L='#cf6a3a'; RUST_D='#6e2c16'; TERRA='#d27642'; TERRA_L='#e89860'; PEACH='#f2b98a'
CREAM='#fff1cc'; CREAM_D='#d8bd90'; SLATE='#465464'; SLATE_L='#6c7c90'; SLATE_D='#2a3442'; INK='#181c26'
LEATHER='#5c3424'; LEATHER_L='#84523a'; LEATHER_D='#382014'
BRASS='#e0aa3e'; BRASS_L='#ffe088'; BRASS_D='#946a1e'
POP='#ff5c62'; POP_D='#b8303c'; TEAL='#3fc8cc'; TEAL_L='#a4f4f0'; TEAL_D='#1c7c86'
WHITE='#fbf8ee'; IRIS='#42b8e0'; IRIS_L='#9aecff'; PUPIL='#101a2a'; MOUTH='#4a2018'; TONGUE='#e07062'

# ---------------- slim boots & legs standing at attention ----------------
for s in (-1, 1):
    x = s * 0.135
    yaw = s * 0.10
    # dark sole & leather boot with pointed alien toe & brass toe cap
    b.box((x, 0.045, 0.04), (0.19, 0.09, 0.36), INK, rot=(0, yaw, 0), colors=[INK, LEATHER_D, INK, INK, INK, INK])
    b.ellipsoid((x, 0.125, 0.055), (0.095, 0.085, 0.165), LEATHER, n=7, m=4, rot=(0, yaw, 0), bands=[LEATHER_D, LEATHER, LEATHER_L, LEATHER])
    b.gem((x, 0.115, 0.195), 0.06, 0.05, 0.05, n=5, color=BRASS, top_color=BRASS_L, bottom_color=BRASS_D, rot=(0.2, yaw, 0))
    b.lathe([(0.088, 0.11), (0.105, 0.19), (0.122, 0.255)], n=7, center=(x, 0, -0.005), rot=(0, yaw, 0), color=LEATHER, seg_colors=[LEATHER_D, LEATHER_L])
    b.lathe([(0.105, 0.24), (0.13, 0.275), (0.11, 0.30)], n=7, center=(x, 0, -0.005), rot=(0, yaw, 0), color=CREAM, seg_colors=[CREAM_D, CREAM])
    # slim slate trouser legs with knee cuff
    b.tube([(x, 0.285, -0.005), (x + s*0.015, 0.41, 0.015), (x + s*0.005, 0.55, 0.01)], [0.095, 0.088, 0.105], n=6, color=SLATE, seg_colors=[SLATE_D, SLATE_L])
    b.torus((x + s*0.012, 0.395, 0.012), 0.09, 0.02, RUST, major=8, minor=3, rot=(pi/2, 0, 0.0))
    b.gem((x + s*0.012, 0.40, 0.105), 0.036, 0.03, 0.02, n=4, color=BRASS, rot=(pi/2, 0, 0))

# ---------------- fitted rust flight jacket torso ----------------
b.lathe([(0.24, 0.46), (0.27, 0.56), (0.25, 0.70), (0.30, 0.82), (0.29, 0.92), (0.19, 0.99)], n=8, center=(0, 0, 0.015), scale=(1.0, 1.0, 0.78),
        color=RUST, seg_colors=[RUST_D, RUST, TERRA, RUST_L, RUST, RUST_D])
# leather belt with brass buckle & side pouch
b.lathe([(0.262, 0.60), (0.285, 0.635), (0.258, 0.67)], n=8, center=(0, 0, 0.015), scale=(1.0, 1.0, 0.78), color=LEATHER, seg_colors=[LEATHER_D, LEATHER_L])
b.box((0, 0.635, 0.225), (0.12, 0.09, 0.04), BRASS, colors=[BRASS_D, BRASS_L, BRASS_D, BRASS, BRASS, BRASS])
b.box((0, 0.635, 0.25), (0.055, 0.05, 0.025), RUST_D)
b.box((0.24, 0.57, 0.11), (0.12, 0.16, 0.09), LEATHER_L, colors=[LEATHER_D, LEATHER_L, LEATHER_D, LEATHER, LEATHER, LEATHER])
b.gem((0.24, 0.62, 0.165), 0.028, 0.022, 0.015, n=4, color=BRASS, rot=(pi/2, 0, 0))
# vertical brass zip & collar trim
b.box((0, 0.79, 0.225), (0.035, 0.33, 0.025), BRASS_D)
b.gem((0, 0.92, 0.22), 0.035, 0.04, 0.02, n=5, color=BRASS_L, rot=(pi/2, 0, 0))
# flared cream scarf collar around neck
b.lathe([(0.16, 0.965), (0.25, 1.00), (0.22, 1.055), (0.15, 1.075)], n=8, center=(0, 0, 0.01), color=CREAM, seg_colors=[CREAM_D, CREAM, WHITE])
# long scarf tails trailing behind on the left (designed back)
b.prism([(-0.02, 1.02), (0.15, 1.02), (0.22, 0.78), (0.16, 0.54), (0.02, 0.62), (-0.04, 0.84)], 0.055, center=(0, 0, -0.22), rot=(-0.35, 0.1, 0.08), color=CREAM, colors={'cap0': RUST, 'cap1': CREAM, 'side': CREAM_D})
b.prism([(0.02, 1.03), (0.19, 1.01), (0.30, 0.82), (0.27, 0.66), (0.11, 0.70), (0.04, 0.88)], 0.05, center=(0.0, 0, -0.255), rot=(-0.16, -0.1, -0.1), color=TEAL, colors={'cap0': TEAL_D, 'cap1': CREAM, 'side': TEAL})
for (px, py, pz) in ((0.15, 0.62, -0.40), (0.26, 0.72, -0.37)):
    b.gem((px, py, pz), 0.045, 0.05, 0.03, n=4, color=BRASS_L, rot=(0.4, 0, 0))

# ---------------- stub wings on back/shoulders (compact swept alien wings) ----------------
for s in (-1, 1):
    # main swept wing blade
    wing = [(s*0.08, 0.92), (s*0.11, 0.78), (s*0.34, 0.66), (s*0.52, 0.74), (s*0.42, 0.86), (s*0.22, 0.97)]
    b.prism(wing, 0.055, center=(0, 0, -0.15), rot=(0.18, s*0.18, 0), color=TERRA, colors={'cap0': RUST, 'cap1': TERRA_L, 'side': RUST_D})
    # three feather-tip blades stubbing out
    for k, (dx, dy, col) in enumerate(((0.47, 0.70, CREAM), (0.50, 0.79, TEAL), (0.42, 0.88, CREAM))):
        b.gem((s*dx, dy, -0.20), 0.05, 0.14, 0.05, n=4, color=col, top_color=WHITE if col == CREAM else TEAL_L, bottom_color=BRASS_D if col == CREAM else TEAL_D, rot=(0.15, s*0.35, s*(-1.15 + k*0.35)))
    # brass wing-root clamp & bolt
    b.lathe([(0.09, -0.035), (0.115, 0.0), (0.085, 0.04)], n=6, center=(s*0.21, 0.86, -0.05), rot=(0.3, 0, s*pi/2), color=BRASS, seg_colors=[BRASS_D, BRASS_L])
    b.gem((s*0.265, 0.86, -0.05), 0.04, 0.03, 0.02, n=4, color=RUST_L, rot=(0, 0, s*pi/2))

# ---------------- arms at attention: left arm at side, right arm crisp salute ----------------
# Left arm straight down at side (x negative)
SHL=(-0.29, 0.88, 0.02); ELL=(-0.36, 0.73, 0.02); WRL=(-0.35, 0.58, 0.04); HAL=(-0.355, 0.52, 0.055)
b.tube([SHL, ELL, WRL], [0.088, 0.078, 0.062], n=6, color=RUST, seg_colors=[RUST_D, RUST_L])
b.ball(ELL, 0.078, TERRA, n=5, m=3, bands=[RUST_D, TERRA, TERRA_L])
b.lathe([(0.068, -0.025), (0.078, 0.01), (0.06, 0.035)], n=6, center=WRL, rot=(0.1, 0, 0.2), color=CREAM, seg_colors=[CREAM_D, CREAM])
b.ellipsoid(HAL, (0.068, 0.08, 0.055), LEATHER, n=6, m=3, bands=[LEATHER_D, LEATHER, LEATHER_L])
for i in range(3):
    b.taper([(HAL[0]-0.035 + i*0.035, HAL[1]-0.04, HAL[2]+0.015), (HAL[0]-0.038 + i*0.038, HAL[1]-0.105, HAL[2]+0.03)], [0.024, 0.0], n=4, color=LEATHER_L)
b.taper([(HAL[0]+0.055, HAL[1], HAL[2]+0.02), (HAL[0]+0.095, HAL[1]-0.03, HAL[2]+0.055)], [0.024, 0.0], n=4, color=LEATHER_L)

# Right arm (x positive): bent up in a crisp salute to the flying cap brim
SHR=(0.29, 0.88, 0.02); ELR=(0.46, 0.78, 0.11); WRR=(0.28, 1.00, 0.18); HAR=(0.20, 1.11, 0.165)
b.tube([SHR, ELR, (0.37, 0.88, 0.15)], [0.088, 0.078, 0.068], n=6, color=RUST, seg_colors=[RUST_D, RUST_L])
b.ball(ELR, 0.078, TERRA, n=5, m=3, bands=[RUST_D, TERRA, TERRA_L])
b.tube([(0.37, 0.88, 0.15), WRR], [0.066, 0.058], n=6, color=RUST_L, seg_colors=[RUST, RUST_L])
b.lathe([(0.062, -0.022), (0.074, 0.01), (0.056, 0.032)], n=6, center=WRR, rot=(0.0, 0.7, 0.4), color=CREAM, seg_colors=[CREAM_D, CREAM])
b.ellipsoid(HAR, (0.068, 0.05, 0.075), LEATHER, n=6, m=3, rot=(0.2, 0, 0.4), bands=[LEATHER_D, LEATHER, LEATHER_L])
# two fingers extended in salute touching cap brim, others curled
for i, (dy, dz) in enumerate(((0.045, 0.05), (0.075, 0.025))):
    base = (HAR[0]-0.04, HAR[1]+0.01+i*0.012, HAR[2]+0.02)
    tip = (HAR[0]-0.16, HAR[1]+0.075+i*0.012, HAR[2]+0.075-i*0.02)
    b.taper([base, ((base[0]+tip[0])/2, base[1]+0.045, (base[2]+tip[2])/2+0.01), tip], [0.024, 0.021, 0.0], n=4, color=LEATHER_L)
b.taper([(HAR[0]+0.03, HAR[1]-0.03, HAR[2]+0.02), (HAR[0]-0.01, HAR[1]-0.065, HAR[2]+0.07)], [0.024, 0.0], n=4, color=LEATHER_L)

# ---------------- long alien neck, teardrop cyclops head, flying cap & crest (no monkey ears) ----------------
b.tube([(0, 0.95, 0.02), (0, 1.03, 0.035), (0, 1.10, 0.04)], [0.095, 0.08, 0.095], n=7, color=PEACH, seg_colors=[TERRA, PEACH])
HC = (0, 1.135, 0.045)
b.ellipsoid(HC, (0.165, 0.195, 0.165), PEACH, n=9, m=5, bands=[TERRA, PEACH, '#ffd0a2', '#ffd0a2', PEACH])
# pointed swept-back alien ear-frills (narrow fins, NOT round monkey ears)
for s in (-1, 1):
    b.gem((s*0.145, 1.155, -0.005), 0.042, 0.085, 0.045, n=4, color=TERRA, top_color=PEACH, bottom_color=RUST, rot=(0.15, s*0.25, s*-1.15))
    b.gem((s*0.168, 1.20, -0.01), 0.03, 0.06, 0.032, n=4, color=BRASS, top_color=BRASS_L, bottom_color=BRASS_D, rot=(0.15, s*0.3, s*-1.35))
# young chin & cheek spots
b.ellipsoid((0, 1.005, 0.105), (0.095, 0.065, 0.085), PEACH, n=6, m=3, bands=[TERRA, PEACH, '#ffd0a2'])
for s in (-1, 1):
    b.gem((s*0.095, 1.065, 0.165), 0.018, 0.012, 0.01, n=4, color=RUST_L, rot=(pi/2, 0, 0))
# ONE big eye under the flying cap, framed by a brass goggle ring
b.lathe([(0.134, -0.025), (0.142, 0.035), (0.122, 0.070)], n=10, center=(0, 1.115, 0.175), rot=(pi/2 + 0.04, 0, 0), color=BRASS, seg_colors=[BRASS_D, BRASS_L, BRASS], caps=False)
b.ellipsoid((0, 1.115, 0.205), (0.100, 0.088, 0.052), WHITE, n=8, m=4, bands=[CREAM_D, WHITE, '#ffffff', WHITE])
b.ellipsoid((0.010, 1.112, 0.248), (0.052, 0.056, 0.024), IRIS, n=7, m=3, bands=[TEAL_D, IRIS, IRIS_L])
b.ellipsoid((0.012, 1.112, 0.264), (0.028, 0.032, 0.015), PUPIL, n=6, m=2)
b.gem((0.028, 1.135, 0.276), 0.020, 0.014, 0.010, n=4, color='#ffffff', kind='glow')
# goggle strap around head to cap
b.lathe([(0.176, 1.155), (0.19, 1.18), (0.17, 1.205)], n=9, center=(0, 0, -0.015), rot=(0.1, 0, 0), scale=(1,1,0.84), color=LEATHER, seg_colors=[LEATHER_D, LEATHER_L])
# small friendly beak-mouth smile (tiny alien beak, not monkey muzzle)
b.gem((0, 1.028, 0.205), 0.043, 0.058, 0.028, n=5, color=BRASS, top_color=BRASS_L, bottom_color=BRASS_D, rot=(pi/2 - 0.15, 0, 0))
b.tube([(-0.043, 0.995, 0.195), (0, 0.984, 0.21), (0.043, 0.995, 0.195)], 0.015, n=4, color=MOUTH)
b.tube([(-0.024, 0.993, 0.20), (0, 0.987, 0.212), (0.024, 0.993, 0.20)], 0.007, n=3, color=TONGUE)

# ---------------- leather flying cap with chin strap, brow ridge, twin antennae & brass googles pushed up ----------------
# cap dome over crown/back of head
b.lathe([(0.182, 1.21), (0.19, 1.245), (0.162, 1.285), (0.09, 1.305), (0.0, 1.31)], n=9, center=(0, 0, 0.025), scale=(1.0, 1.0, 0.94), color=LEATHER,
        seg_colors=[LEATHER_D, LEATHER, LEATHER_L, LEATHER])
# fur-lined front brim tilted over the single eye
b.lathe([(0.17, 1.205), (0.195, 1.225), (0.18, 1.245)], n=9, center=(0, 0, 0.04), rot=(0.12, 0, 0), scale=(1,1,0.95), color=CREAM, seg_colors=[CREAM_D, CREAM])
# chin strap running down sides
for s in (-1, 1):
    b.tube([(s*0.17, 1.205, 0.04), (s*0.155, 1.11, 0.07), (s*0.085, 1.02, 0.11)], 0.022, n=4, color=LEATHER_D)
    b.gem((s*0.165, 1.17, 0.07), 0.03, 0.025, 0.018, n=4, color=BRASS, rot=(0, 0, s*pi/2))
# twin aviator antennae/crest wisps sweeping up & back from cap (distinct alien silhouette)
for s in (-1, 1):
    b.taper([(s*0.075, 1.295, 0.01), (s*0.13, 1.36, -0.05), (s*0.19, 1.40, -0.12), (s*0.25, 1.41, -0.19)], [0.032, 0.028, 0.022, 0.0], n=5, color=TEAL, seg_colors=[TEAL_D, TEAL, TEAL_L])
    b.gem((s*0.25, 1.41, -0.19), 0.036, 0.06, 0.036, n=4, color=BRASS_L, kind='glow', rot=(0.2, 0, s*-0.5))
# swept-back central teal feather crest on cap back
b.prism([(-0.06, 0.0), (0.06, 0.0), (0.045, 0.16), (0.0, 0.24), (-0.045, 0.16)], 0.045, center=(0, 1.29, -0.05), rot=(-0.55, 0, 0), color=TEAL, colors={'cap0': TEAL_D, 'cap1': TEAL_L, 'side': TEAL_D})
# cap emblem wing pin at front above brim
b.gem((0, 1.265, 0.165), 0.042, 0.05, 0.025, n=5, color=BRASS, top_color=BRASS_L, bottom_color=BRASS_D, rot=(pi/2, 0, 0))
for s in (-1, 1):
    b.gem((s*0.06, 1.272, 0.158), 0.03, 0.05, 0.02, n=4, color=TEAL, top_color=TEAL_L, bottom_color=TEAL_D, rot=(pi/2, 0, s*1.1))

# ---------------- back details: brass boosters, tail fin, scarf knot ----------------
for s in (-1, 1):
    b.lathe([(0.055, 0.0), (0.068, 0.05), (0.078, 0.14), (0.062, 0.17)], n=7, center=(s*0.115, 0.68, -0.225), color=BRASS, seg_colors=[BRASS_D, BRASS, BRASS_L])
    b.lathe([(0.085, 0.05), (0.095, 0.075), (0.078, 0.10)], n=7, center=(s*0.115, 0.68, -0.225), color=LEATHER, seg_colors=[LEATHER_D, LEATHER_L])
    b.ellipsoid((s*0.115, 0.66, -0.23), (0.048, 0.08, 0.04), TEAL, n=5, m=2, kind='glow', bands=[TEAL_D, TEAL_L])
# small tail fin at lower back above belt
b.prism([(-0.045, 0.0), (0.045, 0.0), (0.03, 0.16), (0.0, 0.23), (-0.03, 0.16)], 0.045, center=(0, 0.50, -0.24), rot=(-0.40, 0, 0), color=TERRA, colors={'cap0': RUST_D, 'cap1': TERRA_L, 'side': RUST})

# ---------------- propeller on top: part `move` with rotor pivot above cap front ----------------
# static angled brass axle/bearing rising from the cap crown to the rotor hub
b.lathe([(0.055, -0.095), (0.046, 0.0), (0.060, 0.085)], n=7, center=(0, 1.35, 0.17), rot=(0.968, 0, 0), color=BRASS, seg_colors=[BRASS_D, BRASS_L, BRASS])
b.gem((0, 1.31, 0.105), 0.062, 0.05, 0.045, n=6, color=BRASS_L, top_color='#ffffff', bottom_color=BRASS_D, rot=(0.55, 0, 0))
# MOVING PART: three propeller blades & hub around local origin (rotor pivot at 0, 1.40, 0.12)
b.move_pivot = (0.0, 1.40, 0.12)
b.target = 'move'
PZ = 0.15
SC = 0.80
# hub spinner pointing forward (+z)
b.lathe([(0.078*SC, -0.055), (0.085*SC, -0.01), (0.072*SC, 0.035), (0.045*SC, 0.075), (0.0, 0.095)], n=8, center=(0, 0, PZ), rot=(pi/2, 0, 0), color=BRASS, seg_colors=[BRASS_D, BRASS_L, BRASS, BRASS_L, '#fff2b0'])
# three rounded paddle blades in the XY plane at z=PZ (spin around Z)
for i in range(3):
    a = pi/2 + i * tau / 3
    blade_pts = [(-0.045*SC, 0.045*SC), (0.045*SC, 0.045*SC), (0.075*SC, 0.15*SC), (0.052*SC, 0.245*SC), (0.0, 0.272*SC), (-0.052*SC, 0.245*SC), (-0.075*SC, 0.15*SC)]
    col = (POP, BRASS_L, TEAL)[i]
    dark = (POP_D, BRASS_D, TEAL_D)[i]
    edge = (BRASS, BRASS_L, BRASS_D)[i]
    tipcol = (WHITE, WHITE, '#ffffff')[i]
    b.prism(blade_pts, 0.036, center=(0, 0, PZ), rot=(0, 0, a - pi/2), color=col,
            colors={'cap0': dark, 'cap1': col, 'side': edge})
    hx = -sin(a - pi/2) * 0.185 * SC
    hy = cos(a - pi/2) * 0.185 * SC
    b.box((hx, hy, PZ + 0.020), (0.095*SC, 0.040*SC, 0.012), tipcol, rot=(0, 0, a - pi/2))
# brass hub nut behind blades
b.lathe([(0.045*SC, -0.060), (0.062*SC, -0.042), (0.055*SC, -0.024)], n=7, center=(0, 0, PZ), rot=(pi/2, 0, 0), color=BRASS_D, seg_colors=[INK, BRASS_D, BRASS])
b.target = 'body'

b.finish()
