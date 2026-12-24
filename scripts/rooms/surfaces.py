"""Surfaces for the connected house: photographed grain, weave, plaster and stone (CC0, Poly Haven), re-coloured to this house's palette, with wear and dirt painted on by the shape itself."""
import bpy, os
import numpy as np
import kit
from kit import N, ROOT, lin, mixc
TEX = os.path.join(ROOT, 'assets/blender/cc0/tex'); PAT = os.path.join(ROOT, 'assets/blender/patterns')
_levels = {}
def _img(path, data=True):
    i = bpy.data.images.load(path, check_existing=True)
    if path not in _levels:
        a = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(a); a = a.reshape(-1, 4)[::7, :3]; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); _levels[path] = np.percentile(a @ np.array([.2126, .7152, .0722]), [4, 50, 96])
    return i, _levels[path]
def tex(k, name, vec=None, box=False, kind='d'):
    """Brightness of a scanned surface, spread to 0..1."""
    i, (lo, mid, hi) = _img(f'{TEX}/{name}_{kind}.jpg'); x = k.n('ShaderNodeTexImage'); x.image = i
    if box: x.projection = 'BOX'; x.projection_blend = .25
    k.link(vec, x.inputs[0]); b = k.n('ShaderNodeRGBToBW'); k.link(x.outputs[0], b.inputs[0]); m = k.n('ShaderNodeMapRange', clamp=False); k.link(b.outputs[0], m.inputs[0]); m.inputs[1].default_value, m.inputs[2].default_value = lo, hi; return m.outputs[0]
def flatwise(k, along, across):
    """Grain runs along each board, whichever of its faces is seen."""
    s = k.n('ShaderNodeSeparateXYZ'); k.link(k.g, s.inputs[0]); c = k.n('ShaderNodeCombineXYZ'); k.link(k.math('MULTIPLY', s.outputs[0], along), c.inputs[1]); k.link(k.math('MULTIPLY', k.math('ADD', s.outputs[1], s.outputs[2]), across), c.inputs[0]); return c.outputs[0]
def wood(name, scan, dark, mid, light, rough=.5, along=.6, across=1.2, bump=.35, dist=.004, paint=None, wear=.5):
    k = N(name); t = tex(k, scan, flatwise(k, along, across)); big = k.noise(k.map(k.g, (.7, 3, 3)), 1.2, 4, .55); fine = k.noise(k.map(k.g, (3, 170, 170)), 1, 3, .6)
    f = k.math('ADD', k.math('MULTIPLY', t, .72), k.math('MULTIPLY', big, .28)); f = k.math('ADD', f, k.math('MULTIPLY', k.math('SUBTRACT', k.tint, .5), .3)); c = k.ramp(f, [(.12, dark), (.5, mid), (.92, light)]); w = k.wear(.013)
    if paint:
        p = k.ramp(k.math('ADD', k.math('MULTIPLY', t, .45), k.math('MULTIPLY', big, .55)), [(.2, mixc(paint, (0, 0, 0), .24)), (.5, paint), (.8, mixc(paint, (1, .95, .8), .16))]); rub = k.math('MULTIPLY', w, k.ramp(k.noise(k.map(k.g, (5, 26, 26)), 1, 5, .7), [(.42, 0.0), (.58, 1.0)])); c = k.mix(rub, p, light)
    else: c = k.mix(k.math('MULTIPLY', w, wear), c, mixc(light, (1, .88, .66), .35))
    c = k.mix(k.math('MULTIPLY', k.dirt(.1), .55), c, mixc(dark, (.02, .01, .005), .6)); return k.finish(c, k.math('SUBTRACT', k.math('ADD', rough, k.math('MULTIPLY', k.math('SUBTRACT', .5, t), .22)), k.math('MULTIPLY', w, .2)), k.math('ADD', t, k.math('MULTIPLY', fine, .3)), bump * 1.25, dist, .35)
def weave(k, name, scan, scale, base, depth=.45, bump=.5, dist=.003, rough=.92, sheen=.08, light=(1, .92, .78), crease=.5, rub=0):
    """Cloth: the scan gives the threads, the shape gives fading on the ridges and shade in the creases."""
    P = k.world(); t = tex(k, scan, k.map(P, (scale,) * 3), True); wash = k.noise(k.g, 6, 4, .6); lo = k.mix(depth, base, (0, 0, 0)); c = k.mix(k.math('ADD', k.math('MULTIPLY', t, .8), .1, clamp=True), lo, base); c = k.mix(k.math('MULTIPLY', k.ramp(wash, [(.4, 0.0), (.75, 1.0)]), .16), c, light)
    c = k.mix(k.math('MULTIPLY', k.dirt(.06), .5), c, k.mix(.72, base, (.03, .015, .01)))
    # Slubs run through any handwoven cloth, soft creases gather where it has been sat on, and corners fade where hands have been.
    slub = k.noise(k.map(P, (4, 130, 4)), 1, 3, .6); c = k.mix(k.math('MULTIPLY', k.ramp(slub, [(.5, 0.0), (.68, 1.0)]), .2), c, light); fold = k.noise(P, 8, 3, .5, 1.6)
    if rub: c = k.mix(k.math('MULTIPLY', k.math('MULTIPLY', k.wear(.007), k.ramp(k.noise(P, 60, 5, .7), [(.4, 0.0), (.6, 1.0)])), rub), c, k.mix(.45, base, (.86, .76, .58)))
    return k.finish(c, rough, k.math('ADD', k.math('MULTIPLY', t, 1), k.math('MULTIPLY', fold, crease * 5)), bump, dist, .06, sheen=sheen)

_base = kit.make
def make(name):
    L = lin
    if name == 'floor': return wood(name, 'oak_veneer_01', L('#6b4226'), L('#a26c3e'), L('#cb9a60'), .7, .7, 1.3, .3, .003, wear=.3)
    if name == 'oak': return wood(name, 'oak_veneer_01', L('#7a4f2b'), L('#ac7842'), L('#d3a568'), .66, .5, 1.6)
    if name == 'walnut': return wood(name, 'walnut_veneer', L('#442817'), L('#704425'), L('#99683c'), .6, .5, 1.6)
    if name == 'beam': return wood(name, 'rough_wood', L('#472d1b'), L('#74502f'), L('#a27a4c'), .9, .55, 1.1, .6, .008)
    if name == 'pale': return wood(name, 'oak_veneer_01', L('#8f683a'), L('#ba8c54'), L('#dab67c'), .68, .8, 2.4)
    for n, c in (('greenwood', '#4a6a4a'), ('bluewood', '#476a78'), ('redwood', '#8f3f2c'), ('creamwood', '#ece4d2'), ('sagewood', '#a4b19a')):
        if name == n: return wood(name, 'oak_veneer_01', L('#8f6c46'), L('#bf9767'), L('#dcbd90'), .62, .5, 1.6, paint=L(c), wear=.3)
    if name in ('plaster', 'limewash'):
        k = N(name); P = k.world(); a = tex(k, 'plastered_wall_04', k.map(P, (.35,) * 3), True); b = tex(k, 'beige_wall_001', k.map(P, (.9,) * 3), True); h = tex(k, 'clay_plaster', k.map(P, (.5,) * 3), True); big = k.noise(P, .8, 5, .62, .6); trowel = k.noise(k.map(P, (3, 3, 5)), 1.5, 6, .62, 1.6)
        f = k.math('ADD', k.math('ADD', k.math('MULTIPLY', big, .34), k.math('MULTIPLY', trowel, .22)), k.math('ADD', k.math('MULTIPLY', a, .2), k.math('MULTIPLY', h, .24))); c = k.ramp(f, [(.25, L('#cdb283')), (.45, L('#dfc89c')), (.62, L('#ecdab4')), (.85, L('#f6eacb'))])
        chip = k.math('ADD', k.noise(P, 1.7, 8, .68, .3), k.math('MULTIPLY', k.dirt(.5), .16)); bare = k.ramp(chip, [(.735, 0.0), (.75, 1.0)]); under = k.ramp(tex(k, 'sandstone_cracks', k.map(P, (.8,) * 3), True), [(.0, L('#8f6e49')), (.5, L('#b8946a')), (1.0, L('#d3b389'))]); c = k.mix(k.math('MULTIPLY', bare, .8), c, under); c = k.mix(k.math('MULTIPLY', k.dirt(.4), .5), c, L('#a88f6c'))
        return k.finish(c, .92, k.math('ADD', k.math('SUBTRACT', k.math('MULTIPLY', trowel, .8), k.math('MULTIPLY', bare, .35)), k.math('ADD', k.math('MULTIPLY', b, .1), k.math('MULTIPLY', k.noise(k.map(P, (22, 22, 30)), 1, 5, .62, .7), .16))), .72, .024, .08)
    if name in ('stone', 'flag', 'cobble'):
        k = N(name); W = k.world(); s = tex(k, 'sandstone_cracks', k.map(W, (1.5,) * 3), True); r = k.noise(W, 5, 6, .6); n = k.noise(W, 22, 7, .68); base = k.mix(k.tint, L('#d3c2a0'), L('#a8987c')) if name != 'flag' else k.mix(k.tint, L('#cbb48c'), L('#a2947e')); base = k.mix(k.ramp(k.noise(W, 2.6, 3, .5), [(.4, 0.0), (.7, .6)]), base, L('#e6d6b4'))
        c = k.mix(k.ramp(k.math('ADD', k.math('MULTIPLY', s, .5), k.math('MULTIPLY', r, .5)), [(.1, .75), (.55, 0.0)]), base, L('#6e5b46')); c = k.mix(k.ramp(n, [(.34, .45), (.5, 0.0)]), c, L('#5d4d3d')); c = k.mix(k.math('MULTIPLY', k.wear(.02), .4), c, L('#efe0bd')); c = k.mix(k.math('MULTIPLY', k.dirt(.1), .85), c, L('#46362a')); return k.finish(c, .88, k.math('ADD', s, k.math('MULTIPLY', n, .8)), .8, .012, .12)
    if name == 'cloth': k = N(name); return weave(k, name, 'rough_linen', 1.5, k.col, .6, .9, .003, crease=.12, rub=.85)
    if name == 'linen': k = N(name); return weave(k, name, 'hessian_230', 1.9, k.col, .5, .8, .003)
    if name == 'slipcover': k = N(name); return weave(k, name, 'rough_linen', 1.05, k.col, .5, .9, .005, crease=.7)
    if name == 'wool': k = N(name); return weave(k, name, 'knitted_fleece', 2.4, k.col, .2, .35, .004, .98, 0, (1, .97, .9))
    if name == 'fleece': k = N(name); return weave(k, name, 'curly_teddy_natural', 2.2, k.col, .5, 1, .01, .98, .15)
    if name == 'velvet': k = N(name); return weave(k, name, 'velour_velvet', 1.0, k.col, .45, .6, .004, .85, .14, (.5, .6, .28))
    if name.startswith(('print:', 'rug:')): # a woven or printed pattern, laid by the sheet's own coordinates
        k = N(name); pic = k.n('ShaderNodeTexImage'); pic.image = bpy.data.images.load(f"{PAT}/{name.split(':')[1]}.png", check_existing=True); pic.extension = 'EXTEND'; u = k.n('ShaderNodeUVMap', uv_map='art'); v = k.map(u.outputs[0], (.985, .985, 1), (.0075, .0075, 0)); k.link(v, pic.inputs[0]); P = k.world()
        if name.startswith('rug:'):
            pile = tex(k, 'curly_teddy_natural', k.map(P, (2.6,) * 3), True); tuft = k.noise(P, 120, 3, .7); lump = k.noise(P, 26, 3, .6); shade = mixc((.5, .42, .3), (.2, .15, .1), .3); c = k.mix(k.ramp(tuft, [(.34, .26), (.56, 0.0)]), pic.outputs[0], shade); c = k.mix(k.math('MULTIPLY', k.ramp(pile, [(.1, 1.0), (.6, 0.0)]), .2), c, shade); return k.finish(c, 1, k.math('ADD', k.math('ADD', tuft, pile), lump), .45, .008, .02)
        t = tex(k, 'rough_linen', k.map(P, (2.6,) * 3), True); c = k.mix(k.math('MULTIPLY', k.ramp(t, [(.0, 1.0), (.8, 0.0)]), .22), pic.outputs[0], (.2, .16, .12)); c = k.mix(k.math('MULTIPLY', k.dirt(.05), .5), c, (.07, .035, .02)); return k.finish(c, .93, t, .5, .003, .06, sheen=.08)
    return _base(name)
kit.make = make
