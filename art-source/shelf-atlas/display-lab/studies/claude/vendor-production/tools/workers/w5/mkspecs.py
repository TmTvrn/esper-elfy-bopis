import json, sys
from pathlib import Path
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
SM, TC, SW = 'The snack market', 'The tasting counter', 'Sweets and small finds'
def chunky(fill, size=112, w=900, rnd=None, **kw):
    d = dict(font='Inter Display', weight=w, size=size, tracking=0.01, case='upper', fill=fill, round=rnd if rnd is not None else round(size*0.08))
    d.update(kw); return d
def serif(fill, size=110, w=700, italic=False, **kw):
    d = dict(font='Caladea', fallback=['Liberation Serif'], weight=w, italic=italic, size=size, tracking=0.02, case='as-is', fill=fill)
    d.update(kw); return d
def sub(text, fill, size=40, font='Inter', w=600, **kw):
    d = dict(text=text, font=font, weight=w, size=size, tracking=0.08, case='as-is', fill=fill, round=0)
    d.update(kw); return d
specs = []
def add(name, board, order, ref, prompt, use, lines, badge, notes=None, ref2=None, **top):
    src = {'board': board, 'order': order, 'reference': ref, 'prompt': prompt, 'proposed_use': use}
    if ref2: src['reference_2'] = ref2
    if notes: src['notes'] = notes
    s = {'name': name, 'source': src, 'badge': badge}; s.update(top); s['lines'] = lines
    specs.append(s)
NOLINE = 'Proposed use gives the name only and the prompt says to letter only the name, so there is no product line. Add one in lines[] once Steven approves a descriptor.'
# ---- snack market
add('sunspill', SM, 1, 'solghee/solghee-drop.png', 'retail/solghee-sunspill.txt', 'Sunspill · popcorn drizzle',
    [dict(text='Sunspill', arc=520, shadow={'type':'drop','dx':0,'dy':5,'color':'#f3a21c'}, **chunky('#e2551b', 116)),
     sub('popcorn drizzle', '#7a3a12', 42, w=700, tracking=0.06)],
    {'shape':'roundel','fill':'#fff3dc','stroke':'#ffc21a','stroke_width':14})
add('sunbraid', SM, 2, 'solthread/solthread-logo.png', 'retail/solthread-sunbraid.txt', 'Sunbraid · toasted twists',
    [dict(text='Sunbraid', **chunky('#9c3b1b', 108, 800, tracking=0.04)),
     sub('Toasted twists', '#9c3b1b', 42, w=600, tracking=0.1)],
    {'shape':'banner','fill':'#f6b47c','stroke':'#9c3b1b','stroke_width':4,'dash':'10 8'},
    notes='Dashed badge stroke stands in for the rust stitching.')
add('curlcrop', SM, 3, 'forest-gut/forest-gut-logo.png', 'retail/forest-curlcrop.txt', 'Curlcrop · spiral crisps',
    [dict(text='Curlcrop', shadow={'type':'inner','dx':-3,'dy':-4,'color':'#9c7425'}, **chunky('#e7b84f', 116, rnd=0)),
     sub('Spiral crisps', '#f2e3b8', 42, w=600, tracking=0.12)],
    {'shape':'pill','fill':'#2e4a2b','stroke':'#e7b84f','stroke_width':5})
add('tideglass', SM, 4, 'flowstate/flowstate-logo.png', 'retail/flowstate-tideglass.txt', 'Tideglass · sparkling water',
    [dict(text='Tideglass', font='Inter Display', weight=300, size=104, tracking=0.22, case='as-is', fill='#14203f'),
     sub('Sparkling water', '#14203f', 36, w=400, tracking=0.32)],
    {'shape':'pill','fill':'#a8e6e2'})
add('prismelt', SM, 5, 'lumnal/lumnal-logo.png', 'retail/lumnal-prismelt.txt', 'Prismelt · twin ice',
    [dict(text='Prismelt', font='Inter Display', weight=600, size=104, tracking=0.16, case='upper', fill='#f7c1d0',
          shadow={'type':'drop','dx':0,'dy':4,'color':'#6fa6ef'}),
     sub('Twin ice', '#9cc6ff', 40, w=500, tracking=0.3, case='upper')],
    {'shape':'rect','fill':'#111014','stroke':'#3a3846','stroke_width':3,'rx':10})
add('moonmilk', SM, 6, 'moonmilk/moonmilk-pour.png', 'retail/moonmilk-night-shakes.txt', 'Moonmilk · night shakes',
    [dict(text='Moonmilk', arc=430, **serif('#f6e6d6', 104, tracking=0.08, case='upper')),
     sub('Night shakes', '#eba3ae', 40, font='Caladea', w=400, italic=True, tracking=0.06),
     sub('Sky sleeve', '#eba3ae', 30, font='Caladea', w=400, italic=True, tracking=0.06, gap=18)],
    {'shape':'roundel','fill':'#1d2452','stroke':'#eba3ae','stroke_width':5},
    ref2='moonmilk/moonmilk-collection.png', notes='Both Proposed-use lines (night shakes, sky sleeve) share one roundel.')
# ---- tasting counter
add('chromabyte', TC, 1, 'chromabyte/chromabyte-pack.png', 'retail/chromabyte-kiosk.txt', 'Chromabyte',
    [dict(text='Chromabyte', **chunky('#f6ecd2', 108, rnd=6, tracking=0.02)),
     sub('Tricolor crisps', '#ffc94a', 40, w=700, tracking=0.08)],
    {'shape':'pill','fill':'#2a1640'},
    notes='Proposed use gives the name; "Tricolor crisps" is the only descriptor its linked prompt allows.')
add('rootkind', TC, 2, 'rootkind/rootkind-pack.png', 'retail/rootkind-kiosk.txt', 'Rootkind dip',
    [dict(text='Rootkind', **serif('#5a2346', 112)),
     sub('dip', '#5a2346', 42, font='Caladea', w=400, italic=True, tracking=0.12)],
    {'shape':'banner','fill':'#f4ead6','stroke':'#c99a3a','stroke_width':4})
add('fireroot', TC, 3, 'fireroot/fireroot-pack.png', 'retail/fireroot-kiosk.txt', 'Fireroot pickles',
    [dict(text='Fireroot', outline={'color':'#1c1410','width':5}, **chunky('#f2621f', 100, rnd=4, tracking=0.03)),
     sub('pickles', '#1c1410', 42, w=800, tracking=0.14, case='upper')],
    {'shape':'shield','fill':'#c8a174','stroke':'#f2621f','stroke_width':8})
add('sapstone', TC, 4, 'sap-soil/sap-soil-pack.png', 'retail/sap-soil-kiosk.txt', 'Sapstone broth',
    [dict(text='Sapstone', arc=480, **serif('#7a3f12', 100, tracking=0.06, case='upper')),
     sub('broth', '#9a5a22', 40, font='Caladea', w=400, italic=True, tracking=0.1)],
    {'shape':'roundel','fill':'#ead8b6','stroke':'#b5732a','stroke_width':6})
add('bluebellion', TC, 5, 'bluebellion/bluebellion-flakes.png', 'retail/bluebellion-kiosk.txt', 'Bluebellion flakes · Bluebellion spread',
    [dict(text='Bluebellion', shadow={'type':'drop','dx':4,'dy':5,'color':'#f5c938'}, **chunky('#2b2f86', 100, 800, case='as-is')),
     sub('flakes  ·  spread', '#2b2f86', 40, w=700, tracking=0.1)],
    {'shape':'pill','fill':'#cfe1f6','stroke':'#2b2f86','stroke_width':4},
    ref2='bluebellion/bluebellion-spread.png',
    notes='One lockup carries both Proposed-use products. Split the second line per jar.')
add('citralore', TC, 6, 'citralore/citralore-pack.png', 'retail/citralore-kiosk.txt', 'Citralore',
    [dict(text='Citralore', **serif('#e0583f', 112, italic=True, tracking=0.03,
          outline={'color':'#fff6e6','width':3}))],
    {'shape':'banner','fill':'#16a3a5'}, notes=NOLINE)
add('bloom-tonic', TC, 7, 'bloom-tonic/bloom-tonic-pack.png', 'retail/bloom-tonic-kiosk.txt', 'Bloom Tonic',
    [dict(text='Bloom', arc=380, **serif('#f4a3bd', 116, w=400, italic=True, tracking=0.04)),
     dict(text='Tonic', **serif('#f6e9ee', 54, w=400, tracking=0.42, case='upper'))],
    {'shape':'roundel','fill':'#0f3b40','stroke':'#c9d3d4','stroke_width':3},
    notes='Elegant serif for the tonic; the name is set over two lines. ' + NOLINE)
# ---- sweets and small finds
add('quantum-cookies', SW, 1, 'quantum-cookies/quantum-cookies-pack.jpg', 'retail/quantum-cookies-pack.txt', 'Quantum Cookies · complete the portal',
    [dict(text='Quantum', arc=560, shadow={'type':'drop','dx':0,'dy':6,'color':'#2bb8b0'}, **chunky('#f8ebcf', 100)),
     dict(text='Cookies', shadow={'type':'drop','dx':0,'dy':6,'color':'#f08a3c'}, **chunky('#f8ebcf', 100)),
     sub('complete the portal', '#9fe6df', 36, w=600, tracking=0.1)],
    {'shape':'roundel','fill':'#3b1b63'})
add('ghost-cream', SW, 2, 'ghost-cream/ghost-cream-pack.png', 'retail/ghost-cream-kiosk.txt', 'Ghost Cream',
    [dict(text='Ghost Cream', font='Inter Display', weight=500, size=96, tracking=0.03, case='lower', fill='#1b1b22',
          shadow={'type':'drop','dx':3,'dy':3,'color':'#c8b6f0'})],
    {'shape':'pill','fill':'#ffffff','stroke':'#1b1b22','stroke_width':3}, notes=NOLINE)
add('cap-fizz', SW, 3, 'mycobucha/mycobucha-pack.png', 'retail/mycobucha-kiosk.txt', 'Cap Fizz',
    [dict(text='Cap Fizz', **chunky('#f6e8c8', 118, tracking=0.03, outline={'color':'#5c2b07','width':4}))],
    {'shape':'banner','fill':'#b0621a','stroke':'#f6e8c8','stroke_width':4}, notes=NOLINE)
add('petalwhip', SW, 4, 'petalfast/petalfast-pack.png', 'retail/petalfast-kiosk.txt', 'Petalwhip',
    [dict(text='Petalwhip', **serif('#ffffff', 104, italic=True, tracking=0.02, outline={'color':'#c94f7c','width':4},
          shadow={'type':'drop','dx':3,'dy':4,'color':'#c94f7c'}))],
    {'shape':'roundel','fill':'#f6a9c1'}, notes=NOLINE)
add('veinlight', SW, 5, 'sweet-mycelia/sweet-mycelia-pack.png', 'retail/sweet-mycelia-kiosk.txt', 'Veinlight',
    [dict(text='Veinlight', **serif('#dcae4a', 96, w=400, tracking=0.2, case='upper'))],
    {'shape':'shield','fill':'#3a2418','stroke':'#dcae4a','stroke_width':4}, notes=NOLINE)
add('licoria', SW, 6, 'licoria/licoria-pack.png', 'retail/licoria-kiosk.txt', 'Licoria',
    [dict(text='Licoria', font='Inter Display', weight=300, size=104, tracking=0.18, case='lower', fill='#ffffff')],
    {'shape':'pill','fill':'#121214','stroke':'#d9a640','stroke_width':4}, notes=NOLINE)
add('solarchew', SW, 7, 'solarchew/solarchew-pack.png', 'retail/solarchew-kiosk.txt', 'Solarchew',
    [dict(text='Solarchew', arc=520, outline={'color':'#5b1430','width':6}, **chunky('#ffd23a', 108))],
    {'shape':'roundel','fill':'#ff5fa2'}, notes=NOLINE)
add('mintkind', SW, 8, 'mintkind/mintkind-pack.png', 'retail/mintkind-kiosk.txt', 'Mintkind',
    [dict(text='Mintkind', **chunky('#1f9a6a', 104, 700, case='as-is', tracking=0.02, rnd=6))],
    {'shape':'pill','fill':'#ffffff','stroke':'#1f9a6a','stroke_width':6}, notes=NOLINE)
for s in specs:
    (OUT / f"{s['name']}.json").write_text(json.dumps(s, indent=2, ensure_ascii=False) + '\n')
print(len(specs))
