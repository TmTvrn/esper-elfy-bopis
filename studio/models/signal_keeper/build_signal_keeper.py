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
# Signal Keeper — second pass: jointed signal arms clearly crossed, two-faced railway signal giant.
b = Builder()
NAVY='#1a2048'; NAVY_L='#2a3368'; NAVY_D='#0e1230'; IRON='#3c4558'; IRON_L='#6a7688'; STEEL='#a8b6c6'; STEEL_D='#5a6576'
RED='#d8362c'; RED_D='#7a1a26'; RED_L='#f05a48'; CREAM='#fff0c8'; GOLD='#ffc936'; GOLD_L='#ffe39a'; GOLD_D='#a67824'
LAMP_RED='#ff4a3a'; LAMP_GREEN='#8dff5a'; LAMP_CORE_R='#ffd2a8'; LAMP_CORE_G='#e8ffd0'; LAMP_WARM='#ffd98a'; GLOW_W='#fffbe8'
GLASS='#2c3a58'; GLASS_D='#131b2e'

def disc_x(x, y, z, r, w, colors, n=10, kind='solid', rows=3):
    """Disc/cylinder with axis along X (facing sideways), colored bands."""
    if rows == 2:
        prof = [(r, -w/2), (r, w/2)]
    else:
        prof = [(r*0.94, -w/2), (r, -w/6), (r, w/6), (r*0.94, w/2)]
    b.lathe(prof, n=n, center=(x, y, z), rot=(0, 0, pi/2), color=colors[-1], seg_colors=colors)

def lamp(cx, cy, cz, facing, color, core, r=0.15):
    """Signal lamp on a front/back face. facing=+1 for +z, -1 for -z."""
    zc = cz * facing
    # brass bezel ring + glowing lens + bright core + hood
    b.lathe([(r*1.26, -0.02), (r*1.26, 0.055), (r*1.02, 0.055)], n=8,
            center=(cx, cy, zc + facing*0.015), rot=(pi/2*facing, 0, 0), color=GOLD, seg_colors=[IRON, GOLD_D, GOLD_L])
    b.lathe([(r*0.95, 0.025), (r*0.85, 0.05), (0.0, 0.075)], n=8, center=(cx, cy, zc + facing*0.02), rot=(pi/2*facing, 0, 0), color=color, kind='glow', seg_colors=[color, core])
    b.box((cx, cy + r*1.15, zc + facing*0.11), (r*2.8, 0.065, 0.22), IRON, rot=(facing*0.15, 0, 0), colors=[IRON, IRON_L, IRON, IRON, IRON, IRON])

# ---------------- lower railway engine body & wheels ----------------
# side driving wheels (touch floor at y=0)
for s in (-1, 1):
    wx = s * 0.655
    disc_x(wx, 0.34, 0.0, 0.34, 0.15, [IRON, IRON, STEEL_D], n=8, rows=2)
    disc_x(wx + s*0.075, 0.34, 0.0, 0.18, 0.08, [RED_D, RED, RED_L], n=6, rows=2)
    b.gem((wx + s*0.118, 0.34, 0.0), 0.08, 0.035, 0.02, n=6, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(0, 0, s*pi/2))
    b.box((wx + s*0.112, 0.34, 0.0), (0.045, 0.54, 0.065), GOLD_D)
    b.box((wx + s*0.112, 0.34, 0.0), (0.045, 0.065, 0.54), GOLD_D)
# central steam boiler / engine drum
b.lathe([(0.46, 0.08), (0.58, 0.18), (0.62, 0.42), (0.62, 0.72), (0.55, 0.94), (0.50, 1.02)], n=10, center=(0, 0, 0), scale=(1.0, 1.0, 0.88),
        color=NAVY, seg_colors=[NAVY_D, NAVY, NAVY_L, NAVY, IRON])
# brass boiler bands
for yy, rr in ((0.20, 0.585), (0.78, 0.625)):
    b.lathe([(rr, yy-0.035), (rr+0.022, yy), (rr, yy+0.035)], n=10, center=(0, 0, 0), scale=(1.0, 1.0, 0.88), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# front & back boiler doors / buffer discs
for f in (1, -1):
    b.lathe([(0.25, -0.04), (0.27, 0.025), (0.22, 0.06)], n=10, center=(0, 0.52, f*0.515), rot=(pi/2*f, 0, 0), color=IRON, seg_colors=[IRON, STEEL_D, IRON_L])
    b.lathe([(0.12, 0.0), (0.14, 0.05), (0.09, 0.07)], n=8, center=(0, 0.52, f*0.545), rot=(pi/2*f, 0, 0), color=RED, seg_colors=[RED_D, RED_L])
    b.gem((0, 0.52, f*0.615), 0.065, 0.04, 0.02, n=6, color=GOLD, kind='solid', rot=(pi/2*f, 0, 0))
    # red buffer beam across the waist
    b.box((0, 1.045, f*0.39), (1.58, 0.24, 0.20), RED, colors=[RED_D, RED_L, RED_D, RED, RED, RED])
    # diagonal hazard chevrons on beam
    for k in (-1.4, 0, 1.4):
        b.box((k*0.46, 1.045, f*0.495), (0.15, 0.25, 0.025), GOLD if int(k*10) % 2 == 0 else CREAM, rot=(0, 0, 0.55))
    for sx in (-0.66, 0.66):
        b.box((sx, 1.045, f*0.50), (0.08, 0.27, 0.035), IRON)
# waist belt/band joining engine to coat
b.lathe([(0.56, 1.06), (0.62, 1.11), (0.60, 1.17)], n=10, center=(0, 0, 0), scale=(1.0, 1.0, 0.78), color=IRON, seg_colors=[IRON, STEEL_D])

# ---------------- torso coat: shoulders, waist, high collar, double rows of buttons ----------------
b.lathe([(0.60, 1.13), (0.72, 1.26), (0.80, 1.54), (0.86, 1.84), (0.78, 2.02), (0.56, 2.10)], n=8, center=(0, 0, 0), scale=(1.0, 1.0, 0.60),
        color=NAVY, seg_colors=[NAVY_D, NAVY, NAVY_L, NAVY, NAVY_D])
# front & back coat panels (lighter navy) + centre piping + double rows of gold buttons
for f in (1, -1):
    b.box((0, 1.60, f*0.495), (0.62, 0.78, 0.045), NAVY_L, rot=(-f*0.035, 0, 0), colors=[NAVY, NAVY_L, NAVY, NAVY_L, NAVY_L, NAVY_L])
    b.box((0, 1.985, f*0.465), (0.30, 0.065, 0.055), RED, rot=(-f*0.15, 0, 0))
    # gold piping down centre & sides
    b.box((0, 1.60, f*0.525), (0.032, 0.76, 0.022), GOLD, rot=(-f*0.035, 0, 0))
    for sx in (-0.31, 0.31):
        b.box((sx, 1.61, f*0.515), (0.026, 0.74, 0.024), GOLD_D, rot=(-f*0.035, 0, 0))
    # two rows of brass buttons (front & back)
    for sx in (-0.205, 0.205):
        for k in range(4):
            yy = 1.29 + k * 0.165
            b.gem((sx, yy, f*0.535), 0.052, 0.035, 0.02, n=4, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(pi/2*f, 0, 0))
    # lapel tabs
    for sx in (-0.42, 0.42):
        b.box((sx, 1.925, f*0.48), (0.12, 0.075, 0.045), RED, rot=(-f*0.05, 0, sx*0.25))
# high collar around neck
b.lathe([(0.42, 2.015), (0.455, 2.08), (0.42, 2.145), (0.36, 2.16)], n=8, center=(0, 0, 0), scale=(1.0, 1.0, 0.72), color=RED_D, seg_colors=[NAVY, RED, RED_L])
# brass collar trim ring
b.lathe([(0.462, 2.075), (0.475, 2.09), (0.456, 2.105)], n=8, center=(0, 0, 0), scale=(1.0, 1.0, 0.72), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# brass pipes from boiler up sides of torso to shoulders
for s in (-1, 1):
    b.tube([(s*0.55, 1.10, 0.20), (s*0.66, 1.32, 0.18), (s*0.72, 1.62, 0.12)], 0.045, n=5, color=GOLD_D, seg_colors=[IRON, GOLD_D, GOLD])

# ---------------- head: two-faced signal box with heavy brow, red & green lamps, chin guard ----------------
# neck
b.cyl((0, 2.12, 0), 0.24, 0.18, IRON, n=8, r_top=0.27)
# main signal-box head
b.box((0, 2.32, 0), (1.02, 0.56, 0.74), NAVY, colors=[NAVY_D, NAVY, NAVY_D, NAVY, NAVY, NAVY])
for f in (1, -1):
    # dark face plate plate
    b.box((0, 2.32, f*0.385), (0.92, 0.47, 0.045), NAVY_D, colors=[NAVY_D, NAVY_D, NAVY_D, NAVY, NAVY, NAVY])
    # heavy unified angled brow over both lamps
    for sx in (-1, 1):
        b.box((sx*0.255, 2.455, f*0.45), (0.53, 0.115, 0.17), IRON, rot=(f*0.12, 0, -sx*0.14), colors=[IRON, IRON_L, IRON, IRON, IRON, IRON])
    b.gem((0, 2.492, f*0.50), 0.07, 0.055, 0.02, n=4, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(pi/2*f, 0.785, 0))
    # red lamp & green lamp under the one brow (front: red left, green right; back mirrored so viewer left is red)
    red_x = -0.225 if f == 1 else 0.225
    green_x = 0.225 if f == 1 else -0.225
    lamp(red_x, 2.285, 0.36, f, LAMP_RED, LAMP_CORE_R)
    lamp(green_x, 2.285, 0.36, f, LAMP_GREEN, LAMP_CORE_G)
    # brass chin guard / mouth grille below lamps
    b.box((0, 2.095, f*0.43), (0.56, 0.115, 0.105), IRON, colors=[IRON, STEEL_D, IRON, IRON, IRON, IRON])
    for k in range(2):
        b.box((0, 2.072 + k*0.048, f*0.488), (0.48, 0.022, 0.03), GOLD_D if k == 0 else GOLD_L)
    # cheek rivets/bolts
    for sx in (-0.43, 0.43):
        b.gem((sx, 2.25, f*0.415), 0.045, 0.035, 0.02, n=5, color=GOLD, rot=(pi/2*f, 0, 0))
# side head bolts / signal ear cylinders
for s in (-1, 1):
    disc_x(s*0.54, 2.32, 0.0, 0.15, 0.10, [IRON, GOLD_D], n=6, rows=2)
    b.gem((s*0.605, 2.32, 0.0), 0.055, 0.04, 0.02, n=5, color=RED, rot=(0, 0, s*pi/2))
# top ventilator slots on head shoulders
b.box((0, 2.575, 0), (0.44, 0.055, 0.30), IRON, colors=[IRON, IRON_L, IRON, IRON, IRON, IRON])

# ---------------- conductor cap (peaks front & back) and headlamp lantern on top ----------------
b.lathe([(0.51, 2.55), (0.535, 2.59), (0.565, 2.70), (0.51, 2.755), (0.0, 2.77)], n=10, center=(0, 0, 0.0), scale=(1.0, 1.0, 0.88),
        color=RED, seg_colors=[RED_D, RED, RED_L, RED_D])
# gold cap band
b.lathe([(0.535, 2.565), (0.558, 2.585), (0.545, 2.61)], n=10, center=(0, 0, 0), scale=(1.0, 1.0, 0.88), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# twin peaks front & back
for f in (1, -1):
    b.plate([(-0.40, 0.0), (0.40, 0.0), (0.30, 0.22), (-0.30, 0.22)], 0.055, center=(0, 2.535, f*0.53), rot=(f*0.20, 0, 0), color=NAVY_D,
            colors={'top': GLASS_D, 'bottom': NAVY, 'side': IRON})
    # gold cap badge
    b.gem((0, 2.67, f*0.50), 0.095, 0.06, 0.025, n=6, color=GOLD, top_color=GOLD_L, bottom_color=GOLD_D, rot=(pi/2*f, 0, 0.52))
    b.gem((0, 2.67, f*0.545), 0.05, 0.045, 0.02, n=4, color=RED, top_color=RED_L, bottom_color=RED_D, rot=(pi/2*f, 0, 0.785))

# headlamp lantern over engine on cap top
b.cyl((0, 2.76, 0), 0.11, 0.07, GOLD_D, n=8)
b.lathe([(0.14, 2.755), (0.18, 2.78), (0.18, 2.85), (0.14, 2.87)], n=8, center=(0, 0, 0), color=LAMP_WARM, kind='glow', seg_colors=[GOLD_D, LAMP_WARM, GLOW_W])
b.lathe([(0.20, 2.86), (0.18, 2.88), (0.09, 2.895), (0, 2.902)], n=8, center=(0, 0, 0), color=GOLD, seg_colors=[GOLD_D, GOLD, GOLD_L])

# ---------------- jointed signal arms: clearly crossed, layered, not tangled ----------------
# round shoulder plates on both sides
for s in (-1, 1):
    disc_x(s*0.88, 1.86, 0.0, 0.27, 0.16, [IRON, GOLD_D, GOLD_D], n=8, rows=2)
    b.gem((s*0.965, 1.86, 0.0), 0.085, 0.055, 0.03, n=5, color=RED, top_color=RED_L, bottom_color=RED_D, rot=(0, 0, s*pi/2))
    # epaulette above shoulder
    b.box((s*0.79, 2.035, 0), (0.30, 0.07, 0.42), NAVY_L, colors=[NAVY, GOLD, NAVY, NAVY, NAVY, NAVY])
    b.box((s*0.84, 2.02, 0), (0.10, 0.085, 0.45), GOLD_D)
# Left arm (model x negative): upper arm bends forward/down, forearm crosses HIGH across chest
SH_L = (-0.84, 1.82, 0.06); EL_L = (-0.60, 1.48, 0.36); WR_L = (0.30, 1.65, 0.52); HD_L = (0.48, 1.67, 0.50)
b.tube([SH_L, (-0.74, 1.62, 0.22), EL_L], [0.19, 0.18, 0.155], n=6, color=NAVY, seg_colors=[NAVY_D, NAVY_L])
# shoulder cuff stripe
b.tube([(-0.82, 1.77, 0.10), (-0.78, 1.69, 0.15)], [0.198, 0.19], n=6, color=RED, seg_colors=[RED_D])
# elbow joint disc facing camera-ish
b.lathe([(0.16, -0.04), (0.185, 0.0), (0.16, 0.045)], n=8, center=EL_L, rot=(0.2, 0, 0.6), color=GOLD, seg_colors=[GOLD_D, GOLD, GOLD_L])
# forearm: tapered striped signal blade crossing high, red/cream stripes
b.tube([EL_L, (-0.12, 1.565, 0.465), WR_L], [0.155, 0.15, 0.12], n=6, color=CREAM, seg_colors=[RED, CREAM, RED])
# brass wrist cuff
b.lathe([(0.125, -0.03), (0.145, 0.0), (0.12, 0.035)], n=6, center=WR_L, rot=(0, 0, -1.15), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# left glove gripping right upper arm (big dark glove with gold cuff & 3 fingers)
b.ellipsoid((HD_L[0], HD_L[1], HD_L[2]), (0.13, 0.115, 0.10), IRON, n=6, m=3, bands=[IRON, NAVY, IRON_L])
for i, (dy, dz) in enumerate(((-0.055, 0.02), (0.0, 0.035), (0.055, 0.02))):
    b.taper([(HD_L[0]+0.08, HD_L[1]+dy, HD_L[2]+dz), (HD_L[0]+0.22, HD_L[1]+dy-0.055, HD_L[2]+dz-0.10)], [0.05, 0.0], n=4, color=NAVY_L)
b.taper([(HD_L[0]+0.02, HD_L[1]+0.07, HD_L[2]+0.02), (HD_L[0]+0.07, HD_L[1]+0.15, HD_L[2]+0.0), (HD_L[0]+0.08, HD_L[1]+0.20, HD_L[2]-0.04)], [0.042, 0.036, 0.0], n=4, color=NAVY_L)

# Right arm (model x positive): upper arm bends down, forearm crosses LOW across chest (clear layer below left)
SH_R = (0.84, 1.82, 0.06); EL_R = (0.60, 1.40, 0.34); WR_R = (-0.30, 1.30, 0.45); HD_R = (-0.48, 1.31, 0.45)
b.tube([SH_R, (0.74, 1.61, 0.20), EL_R], [0.19, 0.18, 0.155], n=6, color=NAVY, seg_colors=[NAVY_D, NAVY_L])
b.tube([(0.82, 1.77, 0.10), (0.78, 1.69, 0.145)], [0.198, 0.19], n=6, color=RED, seg_colors=[RED_D])
b.lathe([(0.16, -0.04), (0.185, 0.0), (0.16, 0.045)], n=8, center=EL_R, rot=(0.2, 0, -0.6), color=GOLD, seg_colors=[GOLD_D, GOLD, GOLD_L])
b.tube([EL_R, (0.12, 1.33, 0.40), WR_R], [0.155, 0.15, 0.12], n=6, color=CREAM, seg_colors=[RED, CREAM, RED])
b.lathe([(0.125, -0.03), (0.145, 0.0), (0.12, 0.035)], n=6, center=WR_R, rot=(0, 0, 1.15), color=GOLD, seg_colors=[GOLD_D, GOLD_L])
# right glove gripping left upper arm
b.ellipsoid((HD_R[0], HD_R[1], HD_R[2]), (0.13, 0.115, 0.10), IRON, n=6, m=3, bands=[IRON, NAVY, IRON_L])
for i, (dy, dz) in enumerate(((-0.055, 0.02), (0.0, 0.035), (0.055, 0.02))):
    b.taper([(HD_R[0]-0.08, HD_R[1]+dy, HD_R[2]+dz), (HD_R[0]-0.22, HD_R[1]+dy-0.055, HD_R[2]+dz-0.10)], [0.05, 0.0], n=4, color=NAVY_L)
b.taper([(HD_R[0]-0.02, HD_R[1]+0.07, HD_R[2]+0.02), (HD_R[0]-0.07, HD_R[1]+0.15, HD_R[2]+0.0), (HD_R[0]-0.08, HD_R[1]+0.20, HD_R[2]-0.04)], [0.042, 0.036, 0.0], n=4, color=NAVY_L)

# brass steam whistle & pipe on side of boiler
b.lathe([(0.06, 0.74), (0.05, 0.96), (0.075, 1.0), (0.0, 1.03)], n=6, center=(0.42, 0, -0.30), color=GOLD, seg_colors=[GOLD_D, GOLD, GOLD_L])

b.finish()
