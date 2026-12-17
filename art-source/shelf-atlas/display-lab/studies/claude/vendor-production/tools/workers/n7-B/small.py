"""mark-small.png: compact one-facing lockup (mark above the name), for jobs whose name is too small at 96 px."""
import sys, io
from n7lib import *
import cairosvg
jid = sys.argv[1]; markfrac = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8
bgcol = sys.argv[3] if len(sys.argv) > 3 else None
j = Job(jid)
t = cairosvg.svg2png(url=str(j.dir/'type-outlined.svg'), output_width=900)
ti = Image.open(io.BytesIO(t)).convert('RGBA'); ti = ti.crop(ti.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
mk = Image.open(j.dir/'mark.png').convert('RGBA'); mk = mk.crop(mk.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
mw = int(ti.width * markfrac); mh = int(mk.height * mw / mk.width)
if mh > ti.height * 1.6:
    mh = int(ti.height * 1.6); mw = int(mk.width * mh / mk.height)
mk = mk.resize((mw, mh), Image.LANCZOS)
gap = int(ti.height * 0.12); W = max(ti.width, mw) + 24; H = mh + gap + ti.height + 24
S = Image.new('RGBA', (W, H), (0, 0, 0, 0))
if bgcol:
    c = tuple(int(bgcol[i:i+2], 16) for i in (1, 3, 5)) + (255,)
    ImageDraw.Draw(S).rounded_rectangle([0, 0, W - 1, H - 1], radius=int(min(W, H) * 0.12), fill=c)
S.alpha_composite(mk, ((W - mw)//2, 12)); S.alpha_composite(ti, ((W - ti.width)//2, 12 + mh + gap))
S.save(j.dir/'mark-small.png', optimize=True)
j.rec(j.dir/'mark-small.png', method='compact one-facing lockup: mark.png above the outlined lettering (type-outlined.svg rendered at 900 px wide), stacked and trimmed, for legibility at a single 96 px shelf facing' + (f'; on a {bgcol} rounded backing (the pack colour) for contrast' if bgcol else ''),
      sources=[str((j.dir/'mark.png').relative_to(REPO)), str((j.dir/'type-outlined.svg').relative_to(REPO))],
      tool=TOOLREL + 'small.py', regenerate=f"(cd {TOOLREL.rstrip('/')} && python small.py {jid} {markfrac:g}" + (f" '{bgcol}'" if bgcol else '') + ')')
print(S.size)
