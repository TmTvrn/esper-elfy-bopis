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
        self.part_pivots = {}
        self.offset = (0.0, 0.0, 0.0)
        self._matobj = {}
        self.extra_objects = []

    def part(self, name):
        self.target = name
        self.offset = self.part_pivots.get(name, (0.0, 0.0, 0.0))
        return self

    # ---- low level
    def _tri(self, tri, color, kind='solid'):
        if len(tri) != 3: raise ValueError('tri')
        a, b, c = tri
        # skip exact degenerate
        ux, uy, uz = b[0]-a[0], b[1]-a[1], b[2]-a[2]
        vx, vy, vz = c[0]-a[0], c[1]-a[1], c[2]-a[2]
        nx, ny, nz = uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx
        if nx*nx + ny*ny + nz*nz < 1e-16: return
        ox, oy, oz = self.offset
        if ox or oy or oz:
            a = (a[0]-ox, a[1]-oy, a[2]-oz); b = (b[0]-ox, b[1]-oy, b[2]-oz); c = (c[0]-ox, c[1]-oy, c[2]-oz)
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
        # create part empties first (local geometry is relative to each pivot)
        empties = {}
        targets = sorted(set(k[0] for k in self.buckets.keys()))
        pivots = dict(self.part_pivots)
        if self.move_pivot is not None:
            pivots.setdefault('move', self.move_pivot)
        for name, piv in pivots.items():
            if name != 'body' and (name in targets or name in self.part_pivots or name == 'move'):
                px, py, pz = piv
                emp = bpy.data.objects.new(name, None)
                scene.collection.objects.link(emp)
                # design (x,y,z) -> Blender (x, -z, y); pivot in design -> Blender (px,-pz,py)
                emp.location = (px, -pz, py)
                empties[name] = emp
        objs = []
        for gi, ((target, color, kind), tris) in enumerate(sorted(self.buckets.items())):
            verts = []
            faces = []
            for a, b, c in tris:
                i = len(verts); verts.extend([a, b, c]); faces.append((i, i + 1, i + 2))
            verts = [(x, -z, y) for x, y, z in verts]
            me = bpy.data.meshes.new(f"{target}_{color.lstrip('#')}_{kind}_{gi}")
            me.from_pydata(verts, [], faces)
            bm = bmesh.new(); bm.from_mesh(me)
            # weld each primitive's duplicate triangle corners into closed manifolds, then orient outward
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(me); bm.free()
            me.update()
            for poly in me.polygons: poly.use_smooth = False
            me.materials.append(self._material(color, kind))
            ob = bpy.data.objects.new(me.name, me)
            scene.collection.objects.link(ob)
            if target in empties:
                ob.parent = empties[target]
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
# Peakhood (guest_peak) — 30-minute refinement: fitted flowing cowl-hood, bright eyes inside a real recessed opening,
# curled-back crown tip with gold tassel, layered shoulder cowl, designed back ridge, pure-gray cloth, 9 articulated parts.
b = Builder()
PIVOTS = {
    'head': (0.0, 1.18, 0.015),
    'arm_left': (-0.20, 1.08, 0.0), 'arm_right': (0.20, 1.08, 0.0),
    'fore_left': (-0.305, 0.84, 0.015), 'fore_right': (0.305, 0.84, 0.015),
    'leg_left': (-0.12, 0.68, 0.0), 'leg_right': (0.12, 0.68, 0.0),
    'shin_left': (-0.12, 0.38, 0.005), 'shin_right': (0.12, 0.38, 0.005),
}
b.part_pivots = dict(PIVOTS)

# Palette: cloth = pure gray (r=g=b) only; every other color non-gray.
G_LT='#f2f2f2'; G_FOLD='#d8d8d8'; G_MID='#c8c8c8'; G_SH='#a8a8a8'; G_DEEP='#7e7e7e'
SKIN='#4a2c68'; SKIN_D='#392255'; SKIN_L='#5f3b84'; SKIN_BELLY='#6b4590'; SKIN_INK='#241436'
GOLD='#ffb64a'; GOLD_D='#c98e2c'; SCARF='#c94a3c'; SCARF_D='#913125'
IRIS='#ffe45c'; DARK='#1c0f30'; GLINT='#fffdf4'
BOOT='#33213f'; BOOT_D='#21152b'; BOOT_L='#473157'
HOOD_INK='#2a183e'

def oval_ring(cx, cy, cz, rx, ry, n=8, phase=0.0):
    return [(cx + rx*cos(phase + tau*j/n), cy + ry*sin(phase + tau*j/n), cz) for j in range(n)]

def oval_tube(cx, cy, cz, rx, ry, tube_r, color, major=8, minor=3, phase=0.0):
    verts=[]
    for i in range(major):
        a = phase + tau*i/major
        p = (cx + rx*cos(a), cy + ry*sin(a), cz)
        rad = (cos(a), sin(a), 0.0)
        for j in range(minor):
            b_ = tau*j/minor
            verts.append((p[0] + tube_r*cos(b_)*rad[0], p[1] + tube_r*cos(b_)*rad[1], p[2] + tube_r*sin(b_)))
    faces=[]
    for i in range(major):
        i2 = (i+1) % major
        for j in range(minor):
            j2 = (j+1) % minor
            faces.append((i*minor+j, i2*minor+j, i2*minor+j2, i*minor+j2))
    b.add(verts, faces, color)

def connect_bands(rings, palette, cap_start=None, cap_end=None):
    """rings: list of point lists (same n). Connect with quads; palette can be a list per band (per-face color lists) or function(band,j)."""
    n = len(rings[0]); verts=[]; faces=[]; cols=[]
    for ring in rings: verts.extend(ring)
    for ti in range(len(rings)-1):
        base0 = ti*n; base1 = (ti+1)*n
        for j in range(n):
            j2=(j+1)%n
            faces.append((base0+j, base0+j2, base1+j2, base1+j))
            p = palette(ti, j) if callable(palette) else palette[ti][j]
            cols.append(p)
    def cap(ring_idx, pt, color, reverse=False):
        base = ring_idx*n
        ci = len(verts); verts.append(pt)
        for j in range(n):
            j2=(j+1)%n
            faces.append((ci, base+j2, base+j) if not reverse else (ci, base+j, base+j2))
            cols.append(color)
    if cap_start: cap(0, cap_start[0], cap_start[1])
    if cap_end: cap(len(rings)-1, cap_end[0], cap_end[1])
    b.add(verts, faces, cols)

def cloak_ring(y, rx, rz, zc, n=8, phase=pi/8):
    return [(rx*sin(phase + tau*j/n), y, zc + rz*cos(phase + tau*j/n)) for j in range(n)]

# =====================================================================
# HEAD PART (face + fitted hood shell + rolled gold rim + curling tip + tassel)
# =====================================================================
b.part('head')
# Dark purple face, recessed inside the hood tunnel
b.ellipsoid((0, 1.40, 0.02), (0.172, 0.188, 0.155), SKIN, n=8, m=3, bands=[SKIN_D, SKIN, SKIN_L])
# Big bright yellow eyes, set deep inside the opening
for s in (-1, 1):
    ex = s * 0.074; ey = 1.425
    b.ellipsoid((ex, ey, 0.172), (0.052, 0.061, 0.024), IRIS, n=6, m=2, rot=(0.02, 0, s*-0.08))
    b.ellipsoid((ex + 0.004*s, ey - 0.004, 0.192), (0.023, 0.032, 0.012), DARK, n=5, m=2)
    b.gem((ex + 0.016*s, ey + 0.018, 0.205), 0.014, 0.010, 0.007, n=3, color=GLINT, kind='glow')
    # soft purple brow/lid ridge
    b.ellipsoid((ex, ey + 0.062, 0.158), (0.060, 0.016, 0.022), SKIN_L, n=4, m=2, rot=(0.1, 0, s*-0.14))
# small nose wedge and friendly wide smile
b.gem((0, 1.365, 0.166), 0.032, 0.045, 0.020, n=4, color=SKIN_BELLY, rot=(pi/2 - 0.15, 0, 0))
b.tube([(-0.056, 1.324, 0.158), (0, 1.302, 0.176), (0.056, 1.324, 0.158)], 0.015, n=3, color='#ff9a7a')

# Fitted hood shell: 6 nested rings, inner lip buried in face -> rolled rim -> brow -> temple -> back -> nape
hood_specs = [
    (1.385, 0.180, 0.162, 0.176),
    (1.395, 0.235, 0.195, 0.215),
    (1.425, 0.170, 0.255, 0.238),
    (1.420, 0.015, 0.268, 0.255),
    (1.405, -0.110, 0.235, 0.225),
    (1.380, -0.190, 0.192, 0.182),
]
hood_rings = [oval_ring(0, cy, cz, rx, ry, n=8) for cy, cz, rx, ry in hood_specs]
hood_pals = [
    [G_SH, G_MID, G_MID, G_SH, G_SH, G_SH, G_MID, G_MID],          # inner lip underside
    [G_LT, G_FOLD, G_FOLD, G_MID, G_MID, G_FOLD, G_FOLD, G_LT],    # rolled brow band
    [G_LT, G_LT, G_FOLD, G_FOLD, G_FOLD, G_FOLD, G_LT, G_LT],      # outer brow
    [G_LT, G_FOLD, G_MID, G_MID, G_MID, G_MID, G_FOLD, G_LT],      # temple
    [G_FOLD, G_MID, G_SH, G_SH, G_SH, G_SH, G_MID, G_FOLD],        # back
]
connect_bands(hood_rings, hood_pals, cap_start=((0, 1.385, 0.165), HOOD_INK), cap_end=((0, 1.372, -0.205), G_SH))
# rolled gold rim wrapping the face opening
oval_tube(0, 1.395, 0.235, 0.195, 0.215, 0.036, GOLD, major=8, minor=3)
# curling tip swept back from the crown, arching up then curling down
b.taper([(0, 1.635, -0.090), (0, 1.722, -0.165), (0, 1.768, -0.245), (0, 1.655, -0.315)], [0.092, 0.070, 0.048, 0.0],
        n=4, color=G_FOLD, seg_colors=[G_LT, G_FOLD, G_LT])
# gold tassel hanging from the tip end: knot + flared bell
b.ball((0, 1.632, -0.320), 0.036, GOLD, n=4, m=2)
b.lathe([(0.026, 0.0), (0.058, -0.055), (0.0, -0.125)], n=5, center=(0, 1.605, -0.322), color=GOLD, seg_colors=[GOLD_D, GOLD])

# =====================================================================
# BODY: flowing A-line cloak + shoulder cowl + red throat scarf + back ridge
# =====================================================================
b.part('body')
# Cloak: five rings, bottom tier is the gold hem band (closed solid; 4 tiers)
cloak_specs = [
    (0.340, 0.350, 0.264, -0.005),
    (0.382, 0.341, 0.256, -0.006),
    (0.780, 0.310, 0.238, -0.014),
    (1.060, 0.290, 0.226, 0.000),
    (1.200, 0.195, 0.175, 0.012),
]
cloak_rings = [cloak_ring(*spec) for spec in cloak_specs]
cloak_pal_base = [G_LT, G_MID, G_FOLD, G_SH, G_SH, G_FOLD, G_MID, G_LT]
def cloak_pal(ti, j):
    if ti == 0: return GOLD if j in (0,1,6,7) else GOLD_D
    if ti == 1: return [G_LT, G_MID, G_FOLD, G_FOLD, G_FOLD, G_FOLD, G_MID, G_LT][j]
    if ti == 2: return [G_LT, G_FOLD, G_MID, G_MID, G_MID, G_MID, G_FOLD, G_LT][j]
    return [G_LT, G_FOLD, G_SH, G_SH, G_SH, G_SH, G_FOLD, G_LT][j]
connect_bands(cloak_rings, cloak_pal, cap_start=((0, 0.340, -0.005), G_DEEP), cap_end=((0, 1.200, 0.012), G_DEEP))
# Front overlapping gold border + diamond clasp
b.tube([(0, 1.04, 0.214), (0, 0.70, 0.213), (0, 0.385, 0.232)], 0.014, n=3, color=GOLD)
b.gem((0, 1.025, 0.228), 0.048, 0.018, 0.018, n=4, color=GOLD, top_color='#ffd984', bottom_color=GOLD_D, rot=(pi/2, 0, 0))
# Layered shoulder cowl joining hood base to cloak (closed with caps)
cowl_specs = [
    (1.020, 0.366, 0.284, -0.004),
    (1.120, 0.305, 0.240, 0.004),
    (1.240, 0.198, 0.178, 0.012),
]
cowl_rings = [cloak_ring(*spec) for spec in cowl_specs]
cowl_pal = [
    [GOLD if j in (0,7) else GOLD_D for j in range(8)],
    [G_LT, G_FOLD, G_FOLD, G_MID, G_MID, G_FOLD, G_FOLD, G_LT],
]
# bottom tier is gold piping edge, upper tier is light folded cloth
connect_bands(cowl_rings, cowl_pal, cap_start=((0, 1.020, -0.004), G_SH), cap_end=((0, 1.240, 0.012), G_DEEP))
# Red throat scarf: soft U-wrap under chin, ends tucked into cowl
b.tube([(-0.185, 1.250, 0.075), (-0.075, 1.215, 0.185), (0.075, 1.215, 0.185), (0.185, 1.250, 0.075)], 0.048, n=4, color=SCARF)
# subtle scarf knot fold on the left
b.ellipsoid((-0.105, 1.198, 0.205), (0.062, 0.045, 0.035), SCARF, n=5, m=2, rot=(0.1, -0.2, 0.35), bands=[SCARF_D, SCARF])
# Designed back: raised spine ridge from cowl down to hem (vent-like crest)
b.taper([(0, 1.13, -0.178), (0, 0.82, -0.238), (0, 0.385, -0.266)], [0.034, 0.030, 0.026], n=3, color=G_MID, seg_colors=[G_FOLD, G_SH])

# =====================================================================
# ARMS: 4 articulated parts (sleeves pure gray, gold cuffs, purple mittens)
# =====================================================================
for side, s in (('left', -1), ('right', 1)):
    shx, shy = s * 0.20, 1.08
    elx, ely, elz = s * 0.305, 0.84, 0.015
    b.part('arm_' + side)
    b.tube([(shx, shy, 0.0), (elx, ely, elz)], [0.062, 0.052], n=5, color=G_LT, seg_colors=[G_FOLD])
    b.part('fore_' + side)
    wrx, wry, wrz = s * 0.335, 0.63, 0.025
    b.tube([(elx, ely, elz), (s*0.324, 0.695, 0.022), (wrx, wry, wrz)], [0.054, 0.050, 0.044], n=5, color=G_LT, seg_colors=[G_MID, GOLD])
    b.ellipsoid((s*0.342, 0.560, 0.030), (0.048, 0.068, 0.044), SKIN, n=5, m=2, rot=(0.05, 0, s*-0.08), bands=[SKIN_D, SKIN])
    b.taper([(s*0.305, 0.584, 0.046), (s*0.282, 0.528, 0.056)], [0.022, 0.0], n=4, color=SKIN)

# =====================================================================
# LEGS: 4 articulated parts (gray thighs under cloak, dark boots + gold toe caps)
# =====================================================================
for side, s in (('left', -1), ('right', 1)):
    x = s * 0.12
    b.part('leg_' + side)
    b.tube([(x, 0.68, 0.0), (x, 0.38, 0.005)], [0.060, 0.050], n=5, color=G_MID, seg_colors=[G_SH])
    b.part('shin_' + side)
    b.tube([(x, 0.38, 0.005), (x, 0.135, 0.010)], [0.052, 0.048], n=5, color=BOOT, seg_colors=[BOOT_D])
    b.ellipsoid((x, 0.078, 0.055), (0.060, 0.058, 0.115), BOOT, n=5, m=2, bands=[BOOT_D, BOOT_L])
    b.box((x, 0.022, 0.050), (0.125, 0.044, 0.230), BOOT_D, colors=[BOOT_D, BOOT_L, BOOT_D, BOOT_D, BOOT_D, BOOT_D])
    b.gem((x, 0.080, 0.158), 0.045, 0.048, 0.026, n=4, color=GOLD, top_color='#ffd984', bottom_color=GOLD_D, rot=(pi/2, 0, 0))

b.finish()
