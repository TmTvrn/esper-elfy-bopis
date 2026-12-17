from lib import *
import cairosvg, shutil
# pin
job='retail/calyx-orbit-pin'; d=jdir(job); M=A+'calyx-orbit/calyx-orbit-pin.png'
p=Image.open(SCR/'_pin2.png'); p.save(d/'pin.png',optimize=True)
rep=json.load(open(SCR/'_pin.json'))
rec(d/'pin.png',job,M,{'method':'tools/cutout.py grabcut on source crop [100,100,900,750] with --rect 15,30,775,630 --pad 8; largest component kept','cutout_report':{k:rep[k] for k in ('mode','alpha_coverage_pct','fringe_score','halo_ratio','confidence','bbox')},'face':'single three-petal cloak pin (moonstone, rose-gold filaments); the thin clasp bar behind the left petal is dark-on-dark and is not included'})
proof(job,M,d/'pin.png')
# hoop
job='retail/calyx-orbit-rings'; d=jdir(job); M=A+'calyx-orbit/calyx-orbit-rings.png'
hm=json.load(open(SCR/'_hoop.json'))
Image.open(SCR/'_hoop.png').save(d/'hoop.png',optimize=True)
Image.open(SCR/'_hoop_shadow.png').save(d/'hoop-shadow.png',optimize=True)
rec(d/'hoop.png',job,M,{'method':'rose-gold and enamel key (G>80, R>140) inside an annulus around the hoop, excluding the cream wedge; small holes closed; the part hidden behind the wedge is completed by point reflection of the visible hoop through the best self-matching centre (scratch hoop.py)','params':hm,'face':'large enamel-inset hoop from Two Phases, closed, on transparency; canvas matches hoop-shadow.png'})
rec(d/'hoop-shadow.png',job,M,{'method':'synthetic soft contact shadow: two stacked ellipses at the hoop base (0.55 and 0.85 opacity), Gaussian blur sigma 18, colour #1c060e; separate layer on the same canvas as hoop.png, so place both at the same origin','params':{'canvas':hm['canvas']},'face':'contact shadow layer for hoop.png'})
proof(job,M,SCR/'_hoop_comp.png',d/'hoop-shadow.png')
# solweft textile emblem
job='retail/solweft'; d=jdir(job); M=A+'solweft/solweft-sun.png'
shutil.copy(SCR/'_emb.svg',d/'textile-emblem.svg')
cairosvg.svg2png(url=str(d/'textile-emblem.svg'),write_to=str(d/'textile-emblem.png'),output_width=1370)
em=json.load(open(SCR/'_emb.json')); vr=json.load(open(SCR/'_emb_v.json'))
rec(d/'textile-emblem.svg',job,M,{'method':'cushion pair cropped, 9 px median, HSV classes (cream background / ochre sun / rust strokes) inside a motif polygon, seam between cushions filled from neighbouring columns, 3 rounds of 9 px majority vote, 2x nearest upscale, then tools/vectorize.py --colors 3 --simplify 6 --transparent --max-size 1400','params':em,'vectorize_report':vr,'face':'Solweft sunrise as a flat two-colour textile motif (ochre sun, six-plus rust strokes) on transparency; the source shows it split across two cushions','note':'Solweft has no queue id; folder named retail__solweft'})
rec(d/'textile-emblem.png',job,M,{'method':'cairosvg render of textile-emblem.svg, transparent','face':'textile emblem raster'})
proof(job,M,d/'textile-emblem.png')
print('ok')
