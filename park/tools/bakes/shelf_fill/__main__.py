"""Builds data/shelf-fill.json and the shared 4096 front atlas assets/shelf-fill-atlas.webp.
Inputs: shelf-fill-plan.tsv (which line stands where) and shelf-fill-products.tsv (sizes and prints) in data/. Face images
are only read. Run from park/: python3 -B -m tools.bakes.shelf_fill, then node tools/bakes/shelf-fill-skip.mjs"""
import json,os
from PIL import Image
from plan.paths import ASSETS,DATA
from .arrange import LINEUP,extra,jewels,lagoon,low,orchard,refill,topup,upper
from .catalog import CARD,CELL,DEPT,FILL,FOOD,GRID,PRICE,PROD,SHAPE,info,rgbhex
from .fronts import EDITION,front

def main():
    FILL.extend(extra())
    order={}
    for r in FILL:
        if r['kind']=='dup' and r['run'].split('/')[0] in LINEUP:order.setdefault(r['run'],[]).append(r)
    for run,rows in order.items():
        line=LINEUP[run.split('/')[0]].split();decks=sorted({int(r['deck_mm']) for r in rows})
        for di,deck in enumerate(decks):
            for i,r in enumerate(sorted((r for r in rows if int(r['deck_mm'])==deck),key=lambda r:int(r['x_mm']))):
                r['product_key']=line[(i+di*3)%len(line)]
    refill()
    jewels()
    upper()
    lagoon()
    orchard()
    low()
    topup()
    keys=sorted(set(PROD)|{r['product_key'] for r in FILL})
    assert len(keys)<=GRID*GRID
    atlas=Image.new('RGB',(4096,4096),(40,32,70))
    products={};printed=0
    for cell,k in enumerate(keys):
        p=dict(info(EDITION[k][0]),name=EDITION[k][1]) if k in EDITION else info(k)
        if k in FOOD:p=dict(p,w=FOOD[k][1],h=FOOD[k][2],d=FOOD[k][3])
        shape=(FOOD[k][0] if k in FOOD else None) or SHAPE.get(EDITION[k][0] if k in EDITION else k) or ('card' if k.startswith(CARD) else None)
        assert shape,('no shape',k)
        img,ground,acc,used=front(k,p,shape);printed+=used
        x,y=cell%GRID*CELL,cell//GRID*CELL
        atlas.paste(img,(x,y))
        w,h,dp=p['w'],p['h'],p['d']
        if (w,h,dp)==(500,540,450):w,h,dp=240,280,200           # ledger allowance, shelf-size carton
        products[k]=dict(cell=cell,shape=shape,name=p['name'],**({'price':PRICE[k]} if k in PRICE else {}),maker=p['maker'],dept=p['dept'],col=[rgbhex(ground),rgbhex(acc)],w=w,h=h,d=dp,print=bool(used))
    atlas.save(ASSETS/'shelf-fill-atlas.webp',quality=84,method=6)
    blocks={}
    for r in FILL:
        if r['kind']!='dup':continue
        blocks.setdefault(r['run'],[]).append([int(r['deck_mm']),int(r['x_mm']),r['product_key'],int(r['facings']),int(r['depth']),int(r['w_mm']),int(r['h_mm']),int(r['d_mm']),*([r['side']] if r.get('side') else [])])
    blocks.setdefault('A1/I',[])
    pantry=[[int(r['deck_mm']),int(r['x_mm']),r['product_key'],int(r['facings']),int(r['depth']),int(r['w_mm']),int(r['h_mm']),int(r['d_mm'])] for r in FILL if r['kind']=='new-unit']
    json.dump(dict(grid=GRID,products=products,depts={k:dict(back=v[0],board=v[1],lip=v[2],rail=v[3]) for k,v in DEPT.items()},blocks=blocks,pantry=pantry),
              open(DATA/'shelf-fill.json','w'),separators=(',',':'))
    print('products',len(products),'approved prints',printed,'drawn',len(products)-printed,'runs',len(blocks),'blocks',sum(map(len,blocks.values())),
          'atlas kB',os.path.getsize(ASSETS/'shelf-fill-atlas.webp')//1024)
if __name__=='__main__':main()
