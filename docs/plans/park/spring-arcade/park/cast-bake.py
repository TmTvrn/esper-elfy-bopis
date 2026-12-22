"""Small copies of the Figure Vault sculpts for the page: the same models with their pictures made smaller.

  python3 park/cast-bake.py        reads the originals in art-source/ and writes park/cast/<name>.glb

The originals stay as they are. Their pictures are up to 2048 pixels across and 31 MB in the page together; on a figure
a metre high, 768 pixels for the colour and 384 for the bumps and gloss look the same.
"""
import io,json,re,struct
from pathlib import Path
from PIL import Image

here=Path(__file__).resolve().parent;root=here.parent.resolve();repo=here.parents[4].resolve()
# The host of the Grin stands three metres tall on the stage, so his colour stays at full size.
FULL={'mab_milktooth'}
SOURCES=dict(re.findall(r"^\s*(\w+)\s+(art-source/\S+\.glb)$",(here/'cast/sources.txt').read_text(),re.M))

def shrink(src,out,full):
    b=src.read_bytes();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);body=b[28+n:]
    views=g['bufferViews'];parts=[body[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in views]
    colour=set()
    for m in g.get('materials',[]):
        for t in (m.get('pbrMetallicRoughness',{}).get('baseColorTexture'),m.get('emissiveTexture')):
            if t:colour.add(g['textures'][t['index']]['source'])
    for i,im in enumerate(g.get('images',[])):
        a=Image.open(io.BytesIO(parts[im['bufferView']]));most=(1024 if full else 768) if i in colour else 512 if full else 384
        a=a.convert('RGBA' if i in colour and 'A' in a.getbands() and a.getextrema()[-1][0]<250 else 'RGB')
        if max(a.size)>most:a=a.resize([max(1,round(s*most/max(a.size))) for s in a.size],Image.LANCZOS)
        o=io.BytesIO();a.save(o,'WEBP',quality=86 if i in colour else 78,method=6);parts[im['bufferView']]=o.getvalue();im['mimeType']='image/webp'
    for t in g.get('textures',[]):t['extensions']={'EXT_texture_webp':{'source':t.pop('source')}}
    for k in ('extensionsUsed','extensionsRequired'):g[k]=sorted(set(g.get(k,[]))|{'EXT_texture_webp'})
    data=bytearray()
    for v,p in zip(views,parts):
        data+=b'\0'*(-len(data)%4);v['byteOffset']=len(data);v['byteLength']=len(p);data+=p
    data+=b'\0'*(-len(data)%4);g['buffers']=[{'byteLength':len(data)}]
    j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    out.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(data))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+bytes(data))
    return len(b),out.stat().st_size

if __name__=='__main__':
    total=[0,0]
    for name,path in SOURCES.items():
        a,b=shrink(repo/path,here/'cast'/f'{name}.glb',name in FULL);total[0]+=a;total[1]+=b;print(f'{name:16}{a//1024:6} kB -> {b//1024:4} kB')
    print(f'{total[0]/1e6:.1f} MB -> {total[1]/1e6:.1f} MB')
