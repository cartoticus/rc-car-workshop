"""Models the eight car types from code and renders them with Cycles.
Usage: python cars.py type out.png [width] [samples]      needs: pip install bpy (Python 3.13)
Types: buggy2 buggy4 truggy sct monster touring drift crawler
Units: 1 = 100 mm. x is forward, y is left, z is up."""
import bpy, bmesh, sys
from math import sin, cos, pi, radians, hypot
from mathutils import Vector as V, Matrix as M

TYPE, OUT = sys.argv[1:3]; WIDTH = int(sys.argv[3]) if len(sys.argv) > 3 else 1400; SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 128
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials
def mat(name, color, rough=.4, metal=0, coat=0, bump=0, scale=200, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = .04; p.inputs['Specular IOR Level'].default_value = spec
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 4
        c = n.new('ShaderNodeTexCoord'); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .004
        L = m.node_tree.links; L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    return m
RUBBER = mat('rubber', (.012, .0115, .011), .75, bump=.35, scale=60, spec=.35)
PLASTIC = mat('plastic', (.022, .022, .024), .48, bump=.12, scale=250)
WHEEL = mat('wheel', (.68, .68, .66), .35, spec=.5)
STEEL = mat('steel', (.62, .62, .64), .22, 1)
DARKSTEEL = mat('darksteel', (.2, .2, .21), .3, 1)
ANOD = mat('anodised', (.03, .2, .75), .25, 1)
GOLD = mat('gold', (.83, .5, .16), .22, 1)
SPRING = mat('spring', (.85, .85, .83), .3, 0, .4)
CARBON = mat('carbon', (.03, .03, .033), .3, 0, .7)
GLASS = mat('window', (.012, .015, .02), .08, 0, 1)
WING = mat('wing', (.02, .02, .022), .25, 0, .7)
WHITE = mat('decal', (.85, .85, .85), .3, 0, .6)
CLAY = mat('clay', (.72, .1, .015), .3, 0, .6)

def paint(top, low, pin, at, slope):
    m = mat('paint', top, .28, 0, 1)
    n, L = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L.new(c.outputs['Object'], s.inputs[0])
    def op(k, a, b=None, clamp=False):
        q = n.new('ShaderNodeMath'); q.operation = k; q.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    def mix(f, a, b):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; L.new(f, q.inputs['Factor'])
        for k, v in (('A', a), ('B', b)):
            i = [x for x in q.inputs if x.name == k and x.type == 'RGBA'][0]
            if isinstance(v, tuple): i.default_value = (*v, 1)
            else: L.new(v, i)
        return [x for x in q.outputs if x.type == 'RGBA'][0]
    # A slash that climbs toward the rear: white band, thin clay pinstripe, dark blue below.
    h = op('ADD', s.outputs['Z'], op('MULTIPLY', s.outputs['X'], slope))
    edge = lambda at: op('MULTIPLY', op('SUBTRACT', h, at), 160, True)
    col = mix(edge(at), low, pin)
    col = mix(edge(at + .025), col, (.85, .85, .85))
    col = mix(edge(at + .11), col, top)
    L.new(col, p.inputs['Base Color']); return m
BLUE, RED, ORANGE = ((.008, .13, .60), (.004, .045, .24)), ((.52, .02, .012), (.2, .008, .006)), ((.72, .085, .008), (.3, .025, .004))
PURPLE, GREEN = ((.16, .03, .42), (.05, .01, .16)), ((.075, .16, .035), (.03, .065, .015))
PIN = (.80, .13, .015)
LAMP = mat('lamp', (.9, .9, .85), .1, 0, 1); TAIL = mat('tail', (.6, .01, .01), .2, 0, 1)

# ---------- mesh helpers
def obj(name, verts, faces, m, smooth=True, bevel=0, seg=3, sub=0, loc=None, rot=None, mats=None, solid=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    if mats: 
        for p, i in zip(me.polygons, mats): p.material_index = i
    if solid: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = solid; q.offset = -1
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = seg; q.limit_method = 'ANGLE'; q.angle_limit = radians(35)
    if sub: q = o.modifiers.new('d', 'SUBSURF'); q.levels = q.render_levels = sub
    if smooth:
        for p in me.polygons: p.use_smooth = True
        if not sub: q = o.modifiers.new('w', 'WEIGHTED_NORMAL'); q.keep_sharp = True
    if loc is not None: o.location = loc
    if rot is not None: o.rotation_euler = rot
    return o
def box(c, s, m, bevel=.01, rot=None):
    x, y, z = (k / 2 for k in s); vs = [(a * x, b * y, d * z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    return obj('box', vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, bevel=bevel, loc=c, rot=rot)
def plate(pts, t, m, plane='xy', at=0, bevel=.01):
    """Extrudes a closed outline of (u, v) points by thickness t."""
    f = {'xy': lambda u, v, w: (u, v, at + w), 'yz': lambda u, v, w: (at + w, u, v), 'xz': lambda u, v, w: (u, at + w, v)}[plane]
    n = len(pts); vs = [f(u, v, -t / 2) for u, v in pts] + [f(u, v, t / 2) for u, v in pts]
    return obj('plate', vs, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, bevel=bevel)
def sym(half): return half + [(-u, v) for u, v in reversed(half)]
def lathe(prof, m, seg=96, at=(0, 0, 0), axis=None, closed=False, sharp=True):
    """Turns (radius, along) points about an axis; default axis is y."""
    n = len(prof); vs = [(r * cos(2 * pi * i / seg), a, r * sin(2 * pi * i / seg)) for i in range(seg) for r, a in prof]
    fs = [(i * n + j, ((i + 1) % seg) * n + j, ((i + 1) % seg) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(seg) for j in range(n if closed else n - 1)]
    o = obj('lathe', vs, fs, m); 
    if sharp: q = o.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = radians(38); o.modifiers.remove(o.modifiers['w'])
    if axis is not None: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 1, 0)).rotation_difference(V(axis))
    o.location = at; return o
def rod(a, b, r, m, seg=24, ch=None):
    a, b = V(a), V(b); L = (b - a).length; ch = min(r * .25, .01) if ch is None else ch
    return lathe([(0, 0), (r - ch, 0), (r, ch), (r, L - ch), (r - ch, L), (0, L)], m, seg, a, b - a)
def ball(c, r, m): return lathe([(r * sin(pi * i / 12), -r * cos(pi * i / 12)) for i in range(13)], m, 24, c, sharp=False)
def tube(pts, r, m, cyclic=False):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    s.use_smooth = True; o = bpy.data.objects.new('tube', cu); scene.collection.objects.link(o); cu.materials.append(m); return o
def link(a, b, r=.018):
    """Turnbuckle with plastic ball cups."""
    a, b = V(a), V(b); d = (b - a).normalized()
    rod(a + d * .1, b - d * .1, r, STEEL); mid = (a + b) / 2; rod(mid - d * .035, mid + d * .035, r * 1.7, STEEL, 6)
    for p, s in ((a, 1), (b, -1)): rod(p, p + d * .17 * s, r * 1.75, PLASTIC); ball(p, .048, PLASTIC); ball(p + V((.03, 0, 0)), .022, STEEL)
def screw(c, axis, r=.03): 
    a = V(axis).normalized(); lathe([(0, .012), (r * .45, .012), (r * .5, .022), (r * .8, .022), (r, .008), (r, -.01)], DARKSTEEL, 20, c, a)

# ---------- wheels
def tire(r, w, rows, count, bead_r=.665):
    """Rounded carcass plus rows of tapered square pins, as one mesh. Axis y, outside is +y."""
    k0 = bead_r - .665; prof = [(.60 + k0, -.40), (.66 + k0, -.485), (.76, -.51), (.86, -.49), (.915, -.42), (.94, -.28), (.95, 0), (.94, .28), (.915, .42), (.86, .49), (.76, .51), (.66 + k0, .485), (.60 + k0, .40)]
    c = lathe([(a * r, b * w) for a, b in prof], RUBBER, 128, closed=True); c.modifiers.clear()
    q = c.modifiers.new('d', 'SUBSURF'); q.levels = q.render_levels = 1
    bead = lathe([((.66 + k0) * r, .497 * w), ((.68 + k0) * r, .53 * w), ((.70 + k0) * r, .515 * w)], RUBBER, 128, sharp=False)
    vs, fs = [], []
    for k, (y, tilt, s, h) in enumerate(rows):
        s *= r / .44; h *= r / .44
        for i in range(count):
            a = 2 * pi * (i + (k % 2) / 2) / count; R = M.Rotation(-a, 4, 'Y') @ M.Translation((r * (.935 - abs(y) ** 3 * .32), y * w, 0)) @ M.Rotation(tilt, 4, 'Z')
            b = len(vs)
            for x, t in ((-.02, 1.25), (h, .82)): vs += [R @ V((x, p * s * t / 2, q * s * t / 2)) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            fs += [(b, b + 1, b + 2, b + 3), (b + 4, b + 7, b + 6, b + 5)] + [(b + j, b + 4 + j, b + 4 + (j + 1) % 4, b + (j + 1) % 4) for j in range(4)]
    pins = obj('pins', vs, fs, RUBBER, bevel=.006, seg=2)
    return [c, bead, pins]
DIRT = [(0, 0, .058, .062), (.21, .1, .058, .062), (.37, .32, .058, .062), (.47, .75, .058, .062)]
TREADS = {   # rows of (position, tilt, size, height), mirrored; pins per row
    'rear': (DIRT, 34), 'front': ([(0, 0, .05, .045), (.24, .12, .05, .05), (.42, .5, .055, .055)], 38),
    'truck': ([(.13, .1, .085, .08), (.36, .3, .095, .085), (.49, .85, .10, .07)], 22), 'crawl': ([(.12, .15, .08, .07), (.34, .3, .085, .075), (.48, .8, .095, .08)], 24)}
def slick(r, w):
    lathe([(a * r, b * w) for a, b in [(.70, -.44), (.78, -.5), (.90, -.5), (.965, -.45), (.99, -.36), (1, -.2), (1, .2), (.99, .36), (.965, .45), (.90, .5), (.78, .5), (.70, .44)]], RUBBER, 160, closed=True, sharp=False)
def wheel(r, w, center, side, steer=0, camber=-1.5, spin=0, tread='rear', style='dish'):
    rr = r * (.74 if tread == 'slick' else .56 if style == 'truck' else .62 if style == 'bead' else .665); before = set(scene.objects)
    if tread == 'slick': slick(r, w)
    else:
        rw, count = TREADS[tread]; tire(r, w, rw + [(-y, -t, s, h) for y, t, s, h in rw if y], count, rr / r)
    on = lambda a, x, y, tilt=0: M.Rotation(-a, 4, 'Y') @ M.Translation((x, y, 0)) @ M.Rotation(tilt, 4, 'Z')
    lip = [(rr * .93, -.47 * w), (rr * 1.03, -.47 * w), (rr * 1.03, .45 * w), (rr * 1.05, .52 * w), (rr * 1.02, .55 * w), (rr * .965, .55 * w), (rr * .94, .50 * w)]
    if style == 'dish':   # one piece: lip, barrel, then a shallow cone to the hub
        lathe(lip + [(rr * .90, .33 * w), (rr * .80, .27 * w), (rr * .36, .37 * w), (rr * .31, .43 * w), (rr * .24, .43 * w), (rr * .22, .39 * w), (0, .39 * w)], WHEEL, 128); hub = .39 * w
        for i in range(10):
            a = 2 * pi * i / 10
            box((0, 0, 0), (rr * .44, .018, .02), WHEEL, .006).matrix_world = on(a, rr * .59, .325 * w + .004, -.21 * w / .4)
            box((0, 0, 0), (rr * .2, .012, rr * .13), GLASS, .02).matrix_world = on(a + pi / 10, rr * .66, .30 * w + .004, -.21 * w / .4)
    else:                 # open spokes in front of a dark barrel
        face, m = {'spoke': (.42, WHEEL), 'deep': (.2, STEEL), 'truck': (.3, WHEEL), 'bead': (.3, DARKSTEEL)}[style]; hub = face * w; n = {'spoke': 10, 'deep': 5, 'truck': 6, 'bead': 6}[style]
        lathe(lip + [(rr * .90, .3 * w), (rr * .88, -.3 * w)], m, 128); lathe([(rr * .9, -.1 * w), (0, -.1 * w)], PLASTIC, 64)
        lathe([(0, hub - .06), (rr * .3, hub - .06), (rr * .3, hub - .02), (rr * .26, hub), (0, hub)], m, 64)
        for i in range(n):
            for d in ((-.1, .1) if style in ('spoke', 'deep') else (0,)):
                box((0, 0, 0), (rr * .72, .045, rr * (.075 if style == 'spoke' else .11 if style == 'deep' else .24)), m, .012).matrix_world = on(2 * pi * i / n + d * (1 if style == 'spoke' else 1.6), rr * .58, hub - .03)
        if style == 'bead':
            lathe([(rr * .84, .52 * w), (rr * 1.06, .52 * w), (rr * 1.06, .56 * w), (rr * 1.03, .59 * w), (rr * .87, .59 * w), (rr * .84, .56 * w)], STEEL, 128, closed=True)
            for i in range(12): a = 2 * pi * i / 12; screw((rr * .95 * cos(a), .59 * w, rr * .95 * sin(a)), (0, 1, 0), .022)
    lathe([(.0, hub), (.085, hub), (.085, hub + .012)], ANOD, 48)
    lathe([(0, hub + .075), (.024, hub + .075), (.03, hub + .06), (.058, hub + .06), (.066, hub + .05), (.066, hub)], ANOD, 6)
    rod((0, hub, 0), (0, hub + .1, 0), .022, STEEL)
    grp = bpy.data.objects.new('wheel', None); scene.collection.objects.link(grp)
    for o in set(scene.objects) - before - {grp}: o.parent = grp
    grp.matrix_world = M.Translation(center) @ M.Rotation(radians(steer), 4, 'Z') @ M.Rotation(radians(camber * side), 4, 'X') @ (M.Identity(4) if side > 0 else M.Rotation(pi, 4, 'Z')) @ M.Rotation(spin, 4, 'Y')

# ---------- shock absorber
def shock(top, bot, body=.075, color=GOLD):
    top, bot = V(top), V(bot); d = (bot - top).normalized(); L = (bot - top).length
    at = lambda k: top + d * L * k
    ball(top, .05, PLASTIC); rod(top + d * .03, top + d * .13, body * 1.12, PLASTIC, 32)
    rod(top + d * .13, at(.55), body, color, 40)
    for k in (.24, .27, .30): rod(at(k), at(k) + d * .014, body * 1.06, color, 40)      # threads
    rod(at(.33), at(.33) + d * .045, body * 1.42, ANOD, 40)                              # collar
    rod(at(.5), at(.93), .02, STEEL); rod(at(.55), at(.55) + d * .05, body * .9, PLASTIC, 32)
    rod(at(.89), at(.89) + d * .04, body * 1.35, PLASTIC, 40); rod(at(.91), bot, .035, PLASTIC); ball(bot, .05, PLASTIC)
    q = V((0, 0, 1)).rotation_difference(d); a, b = L * .33 + .055, L * .89 - .008; turns = 7.5; n = 260
    tube([top + q @ V((body * 1.27 * cos(2 * pi * turns * i / n), body * 1.27 * sin(2 * pi * turns * i / n), a + (b - a) * i / n)) for i in range(n + 1)], .0165, SPRING)

# ---------- body shapes: cross sections from nose to tail, each six (y, z) points from sill to centre line
#      x     sill        side        shoulder    glass foot  glass top   centre
BUGGY = [(1.60, (.10, .30), (.135, .36), (.13, .42), (.10, .445), (.05, .455), .458),
     (1.40, (.15, .29), (.195, .38), (.185, .47), (.14, .505), (.07, .52), .525),
     (1.05, (.24, .27), (.30, .40), (.28, .53), (.20, .58), (.10, .60), .605),
     (.72, (.35, .25), (.42, .41), (.385, .57), (.27, .635), (.13, .665), .67),
     (.52, (.42, .25), (.485, .42), (.44, .59), (.305, .665), (.20, .705), .715),
     (.20, (.47, .25), (.54, .43), (.49, .61), (.325, .70), (.245, .93), .965),
     (-.05, (.49, .25), (.555, .44), (.505, .62), (.335, .715), (.25, 1.035), 1.075),
     (-.35, (.49, .25), (.555, .45), (.51, .64), (.335, .73), (.24, 1.045), 1.085),
     (-.62, (.47, .25), (.535, .46), (.49, .65), (.315, .74), (.21, .98), 1.02),
     (-.95, (.40, .27), (.46, .47), (.42, .65), (.255, .74), (.15, .86), .89),
     (-1.22, (.33, .31), (.375, .48), (.34, .63), (.20, .71), (.11, .77), .785),
     (-1.36, (.29, .34), (.33, .49), (.30, .61), (.18, .68), (.09, .72), .73)]

COUPE = [(2.14, (.55, .15), (.62, .26), (.58, .40), (.42, .45), (.20, .47), .475), (2.0, (.82, .12), (.88, .30), (.83, .50), (.58, .54), (.28, .56), .565),
    (1.62, (.92, .11), (.96, .38), (.91, .70), (.64, .67), (.30, .665), .67), (1.3, (.93, .11), (.97, .42), (.92, .78), (.66, .72), (.32, .70), .70), (1.0, (.93, .11), (.97, .41), (.92, .75), (.68, .73), (.33, .72), .72),
    (.74, (.92, .11), (.96, .40), (.91, .73), (.71, .74), (.36, .75), .755), (.12, (.92, .11), (.96, .40), (.91, .72), (.74, .76), (.57, 1.10), 1.14),
    (-.15, (.92, .11), (.96, .41), (.91, .73), (.75, .77), (.59, 1.16), 1.205), (-.62, (.92, .11), (.96, .42), (.91, .74), (.74, .78), (.57, 1.14), 1.18),
    (-1.28, (.93, .11), (.97, .44), (.92, .79), (.70, .80), (.44, .87), .885), (-1.6, (.92, .12), (.96, .44), (.91, .75), (.62, .79), (.30, .80), .805),
    (-2.0, (.86, .15), (.91, .44), (.86, .72), (.60, .77), (.28, .785), .79), (-2.1, (.78, .20), (.83, .44), (.79, .67), (.55, .72), (.26, .735), .74)]
TRUCK = [(2.66, (1.0, 0.477), (1.06, 0.641), (1.02, 0.859), (0.72, 0.928), (0.35, 0.955), 0.962), (2.5, (1.22, 0.395), (1.31, 0.695), (1.24, 1.023), (0.88, 1.092), (0.45, 1.119), 1.126),
    (1.6, (1.34, 0.34), (1.4, 0.777), (1.32, 1.18), (0.92, 1.2), (0.45, 1.22), 1.225), (0.95, (1.34, 0.34), (1.4, 0.805), (1.32, 1.23), (0.95, 1.27), (0.48, 1.29), 1.295),
    (0.34, (1.34, 0.34), (1.4, 0.818), (1.32, 1.25), (0.98, 1.31), (0.78, 1.79), 1.83), (0.05, (1.34, 0.34), (1.4, 0.832), (1.32, 1.26), (0.99, 1.32), (0.8, 1.87), 1.91),
    (-0.62, (1.34, 0.34), (1.4, 0.832), (1.32, 1.27), (0.98, 1.32), (0.78, 1.86), 1.9), (-0.8, (1.34, 0.34), (1.4, 0.832), (1.32, 1.27), (0.96, 1.32), (0.74, 1.78), 1.82),
    (-0.98, (1.34, 0.34), (1.4, 0.832), (1.32, 1.27), (0.94, 1.31), (0.5, 1.33), 1.335), (-1.25, (1.34, 0.34), (1.4, 0.832), (1.32, 1.27), (0.94, 1.3), (0.5, 1.31), 1.315),
    (-2.35, (1.33, 0.395), (1.39, 0.859), (1.31, 1.28), (0.94, 1.3), (0.5, 1.31), 1.315), (-2.6, (1.24, 0.504), (1.3, 0.859), (1.23, 1.21), (0.9, 1.24), (0.48, 1.25), 1.255)]
BOXY = [(2.02, (.66, .74), (.71, .9), (.69, 1.08), (.5, 1.12), (.25, 1.135), 1.14), (1.93, (.74, .68), (.80, .9), (.78, 1.15), (.55, 1.18), (.28, 1.195), 1.2),
    (.98, (.80, .60), (.85, .92), (.83, 1.21), (.62, 1.235), (.31, 1.25), 1.255), (.74, (.80, .58), (.85, .92), (.83, 1.22), (.71, 1.26), (.35, 1.275), 1.28),
    (.42, (.80, .58), (.85, .92), (.83, 1.23), (.75, 1.29), (.66, 1.75), 1.78), (.22, (.80, .58), (.85, .92), (.83, 1.23), (.76, 1.29), (.69, 1.82), 1.845),
    (-1.0, (.80, .58), (.85, .92), (.83, 1.23), (.76, 1.29), (.69, 1.83), 1.855), (-1.72, (.80, .62), (.85, .92), (.83, 1.23), (.76, 1.29), (.69, 1.81), 1.835),
    (-1.88, (.78, .68), (.83, .92), (.81, 1.23), (.75, 1.29), (.66, 1.74), 1.77), (-1.93, (.72, .74), (.77, .92), (.75, 1.22), (.70, 1.28), (.60, 1.68), 1.70)]
move = lambda S, kx=1, ky=1, kz=1, dz=0, dx=0: [(x * kx + dx, *[(y * ky, z * kz + dz) for y, z in p], c * kz + dz) for x, *p, c in S]

#  wheels: front and rear (x, radius, track to the middle of the tire, width, tread); shocks: (forward, top y, top z, bottom y, bottom z)
B = dict(shell=BUGGY, paint=(*BLUE, PIN, .60, .17), front=(1.42, .425, 1.03, .27, 'front'), rear=(-1.42, .44, 1.0, .40, 'rear'), rim='dish', floor=.2,
         shocks=((.165, .33, .885, .66, .345), (-.225, .385, 1.06, .69, .36)), kind='buggy', steer=-17)
CONF = {
    'buggy2': B,
    'buggy4': {**B, 'shell': move(BUGGY, 1.05, 1.0, 1.0, 0, .04), 'paint': (*ORANGE, (.01, .012, .015), .60, .17), 'front': (1.5, .46, 1.06, .40, 'rear'), 'rear': (-1.44, .46, 1.04, .42, 'rear')},
    'truggy': {**B, 'shell': move(BUGGY, 1.14, 1.08, 1.05, .1, .04), 'paint': (*RED, (.01, .012, .015), .70, .17), 'front': (1.66, .58, 1.24, .50, 'rear'), 'rear': (-1.62, .58, 1.24, .50, 'rear'), 'floor': .3,
               'shocks': ((.165, .36, 1.05, .78, .46), (-.225, .40, 1.24, .82, .48))},
    'sct': dict(shell=TRUCK, paint=(*BLUE, PIN, .62, .05), front=(1.62, .53, 1.2, .40, 'front'), rear=(-1.62, .53, 1.2, .40, 'rear'), rim='truck', floor=.28, shocks=((.165, .4, .92, .8, .45), (-.225, .4, .95, .8, .45)), kind='truck', steer=-14, arch=(1.12, .86)),
    'monster': dict(shell=move(TRUCK, .84, .70, .90, .60), paint=(*ORANGE, (.01, .012, .015), 1.12, .05), front=(1.5, .74, 1.34, .66, 'truck'), rear=(-1.5, .74, 1.34, .66, 'truck'), rim='truck', floor=.55,
                    shocks=((.24, .5, 1.24, .92, .6), (-.26, .5, 1.24, .92, .6)), kind='truck', steer=-14, arch=(1.05, .74)),
    'touring': dict(shell=COUPE, paint=(*RED, (.01, .012, .015), .37, .05), front=(1.3, .325, .83, .25, 'slick'), rear=(-1.3, .325, .83, .25, 'slick'), rim='spoke', floor=.09, shocks=((.1, .3, .5, .5, .2), (-.1, .3, .5, .5, .2)), kind='car', steer=-10, arch=(1.10, .64)),
    'drift': dict(shell=move(COUPE, 1.02, 1.02, 1.0), paint=(*PURPLE, (.75, .5, .02), .33, .05), front=(1.33, .325, .86, .27, 'slick'), rear=(-1.32, .325, .86, .27, 'slick'), rim='deep', floor=.09, shocks=((.1, .3, .48, .5, .2), (-.1, .3, .48, .5, .2)), kind='car', steer=-28, arch=(1.10, .64)),
    'crawler': dict(shell=BOXY, paint=(*GREEN, (.75, .4, .02), .86, 0), front=(1.52, .55, 1.04, .44, 'crawl'), rear=(-1.52, .55, 1.04, .44, 'crawl'), rim='bead', floor=.62, shocks=((-.16, .44, 1.10, .62, .58), (.16, .44, 1.10, .62, .58)), kind='crawler', steer=-16, arch=(1.07, .58)),
}
C = CONF[TYPE]; KIND = C['kind']; PAINT = paint(*C['paint']); (XF, *_), (XR, *_) = C['front'], C['rear']; box_z = C['floor']; KX = (XF - XR) / 2.84

# ---------- chassis, bumpers, gearboxes, motor
if KIND == 'crawler':
    for s in (1, -1): box((0, s * .3, .78), (3.3, .05, .16), DARKSTEEL, .02)
    box((0, 0, .72), (.7, .5, .12), PLASTIC, .03)
else:
    half = [(1.60, .15), (1.25, .2), (1.0, .29), (.55, .45), (.1, .5), (-.6, .5), (-1.0, .42), (-1.25, .27), (-1.7, .25)]; half = [(x * KX, y) for x, y in half]
    plate(half + [(x, -y) for x, y in reversed(half)], .035, DARKSTEEL, at=box_z)
    half = [(1.05 * KX, .30), (.55 * KX, .47), (.1, .53), (-.6 * KX, .53), (-1.02 * KX, .43)]
    for s in (1, -1):   # raised side guards
        vs = [(x, s * y, z) for x, y in half for z in (box_z, box_z + (.15 if KIND != 'car' else .06))]; vs = [(x, y + s * (.05 if i % 2 else 0), z) for i, (x, y, z) in enumerate(vs)]
        obj('guard', vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(4)], PLASTIC, solid=.03, bevel=.008)
    if KIND != 'car':
        box((XF, 0, box_z + .14), (.42, .3, .24), PLASTIC, .03); box((XR, 0, box_z + .2), (.44, .32, .4), PLASTIC, .05)
        rod((XR - .3, -.38, box_z + .22), (XR - .3, .16, box_z + .22), .19, DARKSTEEL, 64); rod((XR - .3, .16, box_z + .22), (XR - .3, .2, box_z + .22), .17, ANOD, 48)
if KIND == 'buggy':
    half = [(0, .2), (.17, .26), (.31, .2), (.37, .08)]
    o = plate(half + [(x, -y) for x, y in reversed(half)], .06, PLASTIC, bevel=.02); o.rotation_euler = (0, radians(-9), 0); o.location = (XF + .13, 0, box_z + .04)

# shock towers
(f_x, f_y, f_z, _, _), (r_x, r_y, r_z, _, _) = C['shocks']
if KIND in ('buggy', 'truck'):
    d = f_z - .885; t = [(0, .42), (.2, .42), (.24, .6), (.36, .84), (.34, .92), (.26, .93), (.16, .80), (0, .78)]; e = f_y / .33
    plate([(y * e, z + d) for y, z in t] + [(-y * e, z + d) for y, z in reversed(t[1:-1])], .045, CARBON, 'yz', XF + f_x - .065)
    d = r_z - 1.06; t = [(0, .5), (.2, .5), (.26, .72), (.42, 1.02), (.4, 1.1), (.31, 1.11), (.18, .94), (0, .92)]; e = r_y / .385
    plate([(y * e, z + d) for y, z in t] + [(-y * e, z + d) for y, z in reversed(t[1:-1])], .045, CARBON, 'yz', XR + r_x + .065)

for s in (1, -1):
    for (x, r, yw, ww, tread), (sx, ty, tz, by, bz) in zip((C['front'], C['rear']), C['shocks']):
        front = x > 0; zc = r; inner = .19; hub = yw - ww * .5 - .06; zi = box_z + .05; zo = zc - (.13 if KIND != 'car' else .1); hy = hub - .02
        if KIND == 'crawler':   # solid axle with links
            rod((x, 0, zc), (x, s * hub, zc), .085, PLASTIC, 32); ball((x, .12, zc), .2, PLASTIC); box((x, s * hub, zc), (.2, .14, .3), PLASTIC, .03)
            q = -1 if front else 1; link((x + q * .06, s * .5, zc - .09), (q * .42, s * .24, .68), .024); link((x + q * .02, s * .2, zc + .2), (q * .42, s * .16, .84), .02)
        else:
            for dx in (.17, -.17):   # lower arm: two tapering legs and cross ribs
                a, b = V((x + dx, s * inner, zi)), V((x + dx * .45, s * hub, zo)); mid = (a + b) / 2; d = b - a
                o = box(mid, (.07, d.length + .04, .06), PLASTIC, .015); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 1, 0)).rotation_difference(d)
            for k in (.12, .38, .62, .86):
                w = .34 - .19 * k; box((x, s * (inner + (hub - inner) * k), zi + (zo - zi) * k), (w, .035, .05), PLASTIC, .01)
            a, b = V((x, s * (inner + .03), zi - .006)), V((x, s * (hub - .02), zo - .006)); d = b - a
            o = obj('web', [(-.14, -d.length / 2, 0), (.14, -d.length / 2, 0), (.06, d.length / 2, 0), (-.06, d.length / 2, 0)], [(0, 1, 2, 3)], PLASTIC, solid=.02, loc=(a + b) / 2); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 1, 0)).rotation_difference(d)
            rod((x + .22, s * inner, zi), (x - .22, s * inner, zi), .02, STEEL); rod((x + .12, s * hub, zo), (x - .12, s * hub, zo), .02, STEEL)
            box((x, s * (hub + .02), zc - .01), (.14, .1, .3), PLASTIC, .025); rod((x, s * (hub - .06), zc), (x, s * yw, zc), .055, STEEL)
            zl = box_z + (.36 if front else .42) if KIND != 'car' else .4; q = -.04 if front else .1
            link((x + q, s * .2, zl), (x + q, s * (hub - .01), zc + .16 if KIND != 'car' else .42))
            if front: link((x - .24, s * .16, box_z + .24), (x - .2, s * hy, zc + .02)); box((x - .12, s * (hub + .01), zc + .02), (.2, .06, .05), PLASTIC, .015)
            if not front or TYPE != 'buggy2': rod((x, s * .14, zc - .02), (x, s * hub, zc), .03, STEEL); ball((x, s * .17, zc - .02), .06, DARKSTEEL)
        shock((x + sx, s * ty, tz), (x + sx, s * by, bz), .072 if KIND != 'car' else .05)
        if KIND == 'buggy': screw((x + sx + .05, s * ty, tz), (1, 0, 0))
        wheel(r, ww, (x, s * yw, zc), s, steer=C['steer'] if front else 0, camber=-3 if KIND == 'car' else 0 if KIND == 'crawler' else -1.5, spin=.13 * (1 + s) + (.07 if front else 0), tread=tread, style=C['rim'])

# ---------- body shell, lofted from the cross sections
S = C['shell']; vs, fs = [], []
for x, a, b, c, d, e, z in S: vs += [(x, y, h) for y, h in (a, b, c, d, e)] + [(x, 0, z)] + [(x, -y, h) for y, h in (e, d, c, b, a)]
for i in range(len(S) - 1): fs += [(i * 11 + j, i * 11 + j + 1, (i + 1) * 11 + j + 1, (i + 1) * 11 + j) for j in range(10)]
fs.append(tuple(range(11)))
if KIND != 'buggy': fs.append(tuple(range((len(S) - 1) * 11, len(S) * 11)))
shell = obj('shell', vs, fs, PAINT, sub=3); cr = shell.data.attributes.new('crease_edge', 'FLOAT', 'EDGE')
tight = {2: .55, 8: .55, 3: .75, 7: .75} if KIND == 'buggy' else {2: .6, 8: .6, 3: .85, 7: .85, 4: .45, 6: .45}
for e in shell.data.edges:
    a, b = e.vertices
    if abs(a - b) == 11 and a % 11 in tight: cr.data[e.index].value = tight[a % 11]
q = shell.modifiers.new('s', 'SOLIDIFY'); q.thickness = .02
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = shell.evaluated_get(dg)
# Windows: slightly raised copies of the shell, cut by projecting outlines onto it.
def project(poly, axis, sign, m, lift=.006, n=26, mirror=False):
    """Fills an outline with a grid and drops it onto the shell along an axis."""
    from mathutils.geometry import tessellate_polygon, intersect_point_line
    bm = bmesh.new(); ring = [bm.verts.new((*p, 0)) for p in poly]; bm.faces.new(ring)
    q = bmesh.ops.bevel(bm, geom=list(bm.verts), offset=.035, segments=6, affect='VERTICES', profile=.5)
    us, ws = [p[0] for p in poly], [p[1] for p in poly]
    for k in range(1, n):
        for co, no in (((min(us) + (max(us) - min(us)) * k / n, 0, 0), (1, 0, 0)), ((0, min(ws) + (max(ws) - min(ws)) * k / n, 0), (0, 1, 0))):
            bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=co, plane_no=no)
    bad = []
    for v in bm.verts:
        u, w = v.co.x, v.co.y
        o, d = ((u, sign * 3, w), (0, -sign, 0)) if axis == 'y' else ((u, w, 3), (0, 0, -1)) if axis == 'z' else ((3 * sign, u, w), (-sign, 0, 0))
        hit, loc, nor, _ = ev.ray_cast(V(o), V(d))
        if hit:
            if nor.dot(V(d)) > 0: nor = -nor
            v.co = loc + nor * lift
        else: bad.append(v)
    bmesh.ops.delete(bm, geom=bad, context='VERTS')
    me = bpy.data.meshes.new('decal'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('decal', me); scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return o
def text(s, size, m, mw):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .001; c.offset = size * .018
    o = bpy.data.objects.new('t', c); scene.collection.objects.link(o); c.materials.append(m); o.matrix_world = mw; return o

pane = lambda pts, axis='y', m=GLASS: [project(pts, axis, s, m) for s in ((1, -1) if axis == 'y' else (1,))]
if KIND == 'buggy':
    X = (S[0][0] - S[-1][0]) / 2.96; ox = S[0][0] - 1.6 * X; oz = S[6][-1] - 1.075 * (Zk := (S[6][-1] - S[0][-1]) / (1.075 - .458))
    fx = lambda pts: [(x * X + ox, z * Zk + oz) for x, z in pts]
    pane(fx([(.27, .755), (.03, .965), (-.14, .985), (-.14, .755)])); pane(fx([(-.20, .755), (-.20, .985), (-.42, .985), (-.70, .87), (-.80, .775)]))
    fy = lambda pts: [(x * X + ox, y) for x, y in pts]
    pane(fy([(.50, .17), (.50, -.17), (.12, -.215), (.12, .215)]), 'z')
    for i in range(3): pane(fy([(1.16 - i * .09, .1), (1.16 - i * .09, -.1), (1.12 - i * .09, -.1), (1.12 - i * .09, .1)]), 'z', WING)
    for x, z in ((1.28, .55), (-1.1, .81)):   # body posts and clips
        x, z = fx([(x, z)])[0]; rod((x, 0, z - .1), (x, 0, z + .11), .03, PLASTIC)
        tube([(x + .1 * cos(a) * (.5 if cos(a) < 0 else 1), .035 * sin(a), z + .055) for a in [i * pi / 12 for i in range(1, 24)]], .009, STEEL)
elif KIND == 'car':
    k = S[7][-1] / 1.205; f = lambda pts: [(x, (z + .05) * k) for x, z in pts]
    pane(f([(.44, .755), (.10, 1.01), (-.20, 1.05), (-.20, .755)])); pane(f([(-.27, .755), (-.27, 1.05), (-.58, 1.035), (-1.0, .84), (-1.02, .765)]))
    pane([(.68, .56), (.68, -.56), (.19, -.46), (.19, .46)], 'z'); pane([(-.72, .46), (-.72, -.46), (-1.24, -.44), (-1.24, .44)], 'z')
    pane([(-.42, .2), (.42, .2), (.36, .32), (-.36, .32)], 'x', WING)
    for s in (1, -1): pane([(s * .50, .35), (s * .78, .33), (s * .74, .42), (s * .52, .43)], 'x', LAMP)
    for i in range(3): pane([(1.3 - i * .1, .22), (1.3 - i * .1, -.22), (1.25 - i * .1, -.22), (1.25 - i * .1, .22)], 'z', WING)
    half = [(1.8, .97), (2.06, .84), (2.24, .55), (2.27, 0)]
    plate(half + [(x, -y) for x, y in reversed(half[:-1])], .03, CARBON, at=.1)
elif KIND == 'truck':
    kx, ky = S[0][0] / 2.66, S[4][2][0] / 1.40; kz = (S[5][-1] - S[0][-1]) / (1.91 - 0.962); dz = S[5][-1] - 1.91 * kz; f = lambda pts: [(x * kx, (z + .22) * kz + dz) for x, z in pts]; g = lambda pts: [(x * kx, y * ky) for x, y in pts]; h = lambda pts: [(y * ky, (z + .12) * kz + dz) for y, z in pts]
    pane(f([(.58, 1.16), (.26, 1.53), (-.06, 1.58), (-.06, 1.16)])); pane(f([(-.14, 1.16), (-.14, 1.58), (-.60, 1.57), (-.68, 1.16)]))
    pane(g([(.88, .78), (.88, -.78), (.38, -.66), (.38, .66)]), 'z')
    pane(h([(-.62, .60), (.62, .60), (.60, .74), (-.60, .74)]), 'x', WING)
    for s in (1, -1): pane(h([(s * .74, .62), (s * 1.12, .60), (s * 1.08, .74), (s * .74, .75)]), 'x', LAMP)
    for i in range(3): pane(g([(1.75 - i * .12, .35), (1.75 - i * .12, -.35), (1.69 - i * .12, -.35), (1.69 - i * .12, .35)]), 'z', WING)
    pane(g([(-1.15, .85), (-1.15, -.85), (-2.3, -.85), (-2.3, .85)]), 'z', WING)      # open bed
    z = .40 * kz + dz; x = 2.72 * kx; y = 1.0 * ky   # tube bumper
    for q in (0, .16): tube([(x - .3, -y, z + q), (x - .06, -y * .86, z + q), (x + .06, -y * .6, z + q), (x + .06, y * .6, z + q), (x - .06, y * .86, z + q), (x - .3, y, z + q)], .045, PLASTIC)
    for q in (-.5, 0, .5): rod((x + .06, y * q, z), (x + .06, y * q, z + .16), .035, PLASTIC)
    box((-2.62 * kx, 0, .5 * kz + dz), (.12, 2 * y, .16), PLASTIC, .03)
else:
    pane([(.60, 1.32), (.34, 1.71), (.06, 1.73), (.06, 1.32)]); pane([(-.02, 1.32), (-.02, 1.73), (-.78, 1.73), (-.78, 1.32)]); pane([(-.88, 1.32), (-.88, 1.73), (-1.70, 1.71), (-1.74, 1.32)])
    pane([(.72, .62), (.72, -.62), (.45, -.58), (.45, .58)], 'z')
    pane([(-.44, .84), (.44, .84), (.44, 1.06), (-.44, 1.06)], 'x', WING)
    for s in (1, -1): pane([(s * .49, .86), (s * .66, .86), (s * .66, 1.05), (s * .49, 1.05)], 'x', LAMP)
    for s in (1, -1):   # roof rack, sills and lights
        tube([(.12, s * .56, 1.98), (-1.7, s * .56, 1.98)], .025, PLASTIC); box((0, s * .84, .60), (1.5, .07, .07), PLASTIC, .02)
        for x in (.05, -.8, -1.62): rod((x, s * .56, 1.82), (x, s * .56, 1.98), .02, PLASTIC)
    for i in range(7): x = .12 - i * .303; tube([(x, -.56, 1.98), (x, .56, 1.98)], .02, PLASTIC)
    for y in (-.4, -.14, .14, .4): rod((.14, y, 2.03), (.24, y, 2.03), .075, PLASTIC, 32); rod((.24, y, 2.03), (.25, y, 2.03), .06, LAMP, 32)
    box((2.12, 0, .74), (.16, 1.3, .16), DARKSTEEL, .03); rod((2.2, -.2, .82), (2.2, .2, .82), .07, STEEL, 32); tube([(2.16, -.34, .8), (2.18, -.32, 1.04), (2.18, .32, 1.04), (2.16, .34, .8)], .03, DARKSTEEL)
    for s in (1, -1): box((2.0, s * .36, .76), (.3, .06, .1), DARKSTEEL, .015); box((-2.0, 0, .76), (.14, 1.3, .14), DARKSTEEL, .03)
if C.get('arch'):   # wheel openings
    for x, r, yw, ww, _ in (C['front'], C['rear']):
        for s in (1, -1):
            o = rod((x, s * C['arch'][1], r + .02), (x, s * 3, r + .02), r * C['arch'][0], PAINT, 96); o.hide_render = True; o.hide_set(True)
            q = shell.modifiers.new('arch', 'BOOLEAN'); q.object = o; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'
    q = shell.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = radians(40)

    if TYPE == 'sct': box((XF, 0, .98), (1.25, 1.66, .3), PLASTIC, .05)      # dark inner fenders

# ---------- wings
def deck(wx, wz, span, k, base, my, plates=True):
    prof = [(.27, -.035), (.2, .0), (.08, .02), (-.08, .035), (-.2, .07), (-.29, .14), (-.31, .20)]
    c, sn = cos(radians(8)), sin(radians(8)); prof = [(wx + k * (a * c + b * sn), wz + k * (b * c - a * sn)) for a, b in prof]; ys = [span * (i / 6 - 1) for i in range(13)]
    obj('wing', [(x, y, z) for y in ys for x, z in prof], [(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(12) for j in range(6)], WING, sub=2).modifiers.new('s', 'SOLIDIFY').thickness = .018
    for s in (1, -1):
        pts = [(.3, -.13), (.3, .03), (.2, .1), (-.25, .27), (-.38, .27), (-.38, -.02), (-.25, -.13)]; plate([(wx + a * k, wz + b * k) for a, b in pts], .022, WHITE if plates else WING, 'xz', s * (span + .01), .03 * k)
        a, b = V(base), V((wx + .02, 0, wz + .03 * k)); pts = [(a.x + .08 * k, a.z - .12 * k), (a.x - .02, a.z - .12 * k), (b.x - .13 * k, b.z - .01), (b.x + .12 * k, b.z - .03)]
        plate(pts, .04, PLASTIC, 'xz', s * my, .012)
        if plates:
            for dx in (.2, -.3): screw((wx + dx, s * (span + .023), wz + .02), (0, s, 0), .022)
            text('24', .23 * k, WING, M.Translation((wx - .06, s * (span + .023), wz + .05)) @ (M.Rotation(pi / 2, 4, 'X') if s < 0 else M.Rotation(pi, 4, 'Z') @ M.Rotation(pi / 2, 4, 'X')))
if KIND == 'buggy': d = r_z - 1.06; deck(XR - .36, 1.17 + d, .78 if TYPE != 'truggy' else .9, 1 if TYPE != 'truggy' else 1.1, (XR - .2, 0, .85 + d), .17)
if TYPE == 'drift': deck(-1.98, 1.08, .82, .72, (-1.84, 0, .76), .5, False)
if TYPE == 'touring': deck(-2.0, .96, .84, .55, (-1.9, 0, .80), .4, False)

# ---------- studio
from bpy_extras.object_utils import world_to_camera_view
bpy.context.view_layer.update()
pts = [o.matrix_world @ V(c) for o in scene.objects if o.type in ('MESH', 'CURVE') and not o.hide_render and o.name.split('.')[0] in ('pins', 'shell', 'wing', 'plate', 'lathe', 'tube', 'box') for c in o.bound_box]
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); fl = bpy.context.object; fl.is_shadow_catcher = True; fl.visible_glossy = False
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.75, .82, 1, 1); bg.inputs[1].default_value = .28
def area(loc, aim, size, power, col=(1, 1, 1), sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = col
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('a', l); scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(aim) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
area((.5, -.6, 6), (0, 0, .4), 4.5, 250, sy=2.6)                       # overhead softbox
area((4.5, -5, 2.6), (0, 0, .5), 2.4, 300, (1, .97, .92))              # key from the front right
area((-5.5, -3.5, 1.8), (-.6, 0, .6), 1.6, 130, (.86, .92, 1), 3)      # strip along the tail
area((-1, 5.5, 5.5), (0, 0, .7), 2.5, 260)                            # rim from behind
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
r = scene.render; r.resolution_x = WIDTH; r.resolution_y = int(WIDTH * 9 / 16)
cam.lens = 85; az, el, dist = radians(-58), radians(15), 12.2; look = V((cos(az) * cos(el), sin(az) * cos(el), sin(el)))
co.rotation_euler = (-look).to_track_quat('-Z', 'Y').to_euler(); aim = V((0, 0, .55))
for _ in range(8):   # step back until the car fills the frame, and centre it
    co.location = aim + look * dist; bpy.context.view_layer.update()
    q = [world_to_camera_view(scene, co, p) for p in pts]; x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q)
    W = dist * cam.sensor_width / cam.lens; m = co.matrix_world.to_3x3(); aim += m @ V((((x0 + x1) / 2 - .5) * W, ((y0 + y1) / 2 - .49) * W * 9 / 16, 0)); dist *= max((x1 - x0) / .90, (y1 - y0) / .90)
cam.dof.use_dof = True; cam.dof.focus_distance = dist - .8; cam.dof.aperture_fstop = 9

r.engine = 'CYCLES'; scene.cycles.device = 'CPU'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True; scene.cycles.use_adaptive_sampling = True; scene.cycles.adaptive_threshold = .02
r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Punchy'; scene.view_settings.exposure = .2
r.filepath = OUT; bpy.ops.render.render(write_still=True)
