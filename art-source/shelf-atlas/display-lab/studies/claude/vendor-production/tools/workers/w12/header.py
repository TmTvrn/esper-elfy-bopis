import sys, json
from pathlib import Path
sys.path.insert(0,'/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools')
import lettering as LT
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb
def build(out_dir, text='CHROMABYTE', W=2048, H=256, fill='#fbefd6', shadow='#ee7a1c', bg=None):
    fp=LT.resolve('Inter Display',900,True); F=LT.load(fp)
    upem=F['upem']; cap=F['cap']
    buf=hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(F['hb'],buf,{})
    adv=sum(p.x_advance for p in buf.glyph_positions)
    size=min(0.84*W/adv*upem, 0.60*H/cap*upem)
    s=size/upem; tw=adv*s; x0=(W-tw)/2; base=H/2+cap*s/2
    paths=[]; x=x0; bbox_B=None
    for i,(info,pos) in enumerate(zip(buf.glyph_infos,buf.glyph_positions)):
        g=F['order'][info.codepoint]
        pen=SVGPathPen(F['glyphs']); tp=TransformPen(pen,(s,0,0,-s,x+pos.x_offset*s,base-pos.y_offset*s)); F['glyphs'][g].draw(tp)
        paths.append(pen.getCommands())
        if text[i]=='B' and bbox_B is None:
            bp=BoundsPen(F['glyphs']); F['glyphs'][g].draw(bp); xm,ym,xM,yM=bp.bounds
            bbox_B=(x+xm*s, base-yM*s, x+xM*s, base-ym*s)
        x+=pos.x_advance*s
    bx0,by0,bx1,by1=bbox_B; side=round(0.30*cap*s,1)
    # square bite at the B's top-right; italic slant puts the bowl's top-right just left of the bbox max
    sq=(round(bx1-side+4,1), round(by0-side*0.25,1), side, side)
    dx=dy=round(0.045*cap*s,1)
    mask=f'<clipPath id="bite" clipPathUnits="userSpaceOnUse"><path id="bite-square" clip-rule="evenodd" d="M0 0H{W}V{H}H0Z M{sq[0]} {sq[1]}h{sq[2]}v{sq[3]}h-{sq[2]}Z"/></clipPath>'
    bgr=f'<rect width="{W}" height="{H}" fill="{bg}"/>' if bg else ''
    common=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {W} {H}" width="{W}" height="{H}">\n'
    live=(common+f'<!-- Chromabyte shelf-edge header, 8:1. Edit the word in #word. The square bite is the inner square of #bite-square (a clip path), placed for Inter Display Black Italic; move it if the font changes. -->\n'
          f'<defs>{mask}<g id="word"><text x="{x0:.1f}" y="{base:.1f}" font-family="Inter Display, Inter, sans-serif" font-weight="900" font-style="italic" font-size="{size:.1f}">{text}</text></g></defs>\n'
          f'{bgr}<use xlink:href="#word" href="#word" transform="translate({dx},{dy})" fill="{shadow}" clip-path="url(#bite)"/>\n<use xlink:href="#word" href="#word" fill="{fill}" clip-path="url(#bite)"/>\n</svg>\n')
    import pathops
    gp=pathops.Path(); x=x0
    for info,pos in zip(buf.glyph_infos,buf.glyph_positions):
        g=F['order'][info.codepoint]; tp=TransformPen(gp.getPen(),(s,0,0,-s,x+pos.x_offset*s,base-pos.y_offset*s)); F['glyphs'][g].draw(tp); x+=pos.x_advance*s
    gp.simplify()
    sqp=pathops.Path(); pen=sqp.getPen(); pen.moveTo((sq[0],sq[1])); pen.lineTo((sq[0]+side,sq[1])); pen.lineTo((sq[0]+side,sq[1]+side)); pen.lineTo((sq[0],sq[1]+side)); pen.closePath()
    res=pathops.op(gp,sqp,pathops.PathOp.DIFFERENCE)
    sp=SVGPathPen(None); res.draw(sp); bitten=sp.getCommands()
    outl=(common+f'<!-- Outlined glyphs (Inter Display Black Italic, SIL OFL 1.1) with the square bite removed by a boolean difference (skia-pathops). -->\n'
          f'<defs><path id="word" d="{bitten}"/></defs>\n'
          f'{bgr}<use xlink:href="#word" href="#word" transform="translate({dx},{dy})" fill="{shadow}"/>\n<use xlink:href="#word" href="#word" fill="{fill}"/>\n</svg>\n')
    out_dir=Path(out_dir); (out_dir/'header.svg').write_text(live); (out_dir/'header-outlined.svg').write_text(outl)
    return dict(font=fp, size=round(size,1), bite_square=sq, B_bbox=[round(v,1) for v in bbox_B], shadow_offset=[dx,dy], canvas=[W,H])
if __name__=='__main__':
    print(build(sys.argv[1]))
