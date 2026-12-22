"""Writes README.md in this folder: which file draws what, taken from the first comment of every file. Run it after adding one."""
import re,pathlib
here=pathlib.Path(__file__).parent
GROUPS=[
 ('Whole park',"The parts every land uses.",r'^(kit|people|props-(a|b|crew|out|use)|walls|surfaces|streets|lands|signage|packs|fill|pantry|water|rock|washroom|figures|wayline|seedling|places|lettering|allergens)\.'),
 ('Light, sky and picture',"",r'^(light|lens|sky|air|power|finale|turn|worn|tune|hills|shelflight)\.'),
 ('Movement, sound and touch',"",r'^(clock|motion|moves.*|tide-motion|rig|sound|touch|hour|march|hosts|dusk)\.'),
 ('Spring and mountain',"",r'^(hub|falls|mountain|roofs|line)\.'),
 ('Station, south and west',"",r'^(land-front|front-.*)\.'),
 ('Station, north and east',"",r'^(land-north|north-.*)\.'),
 ('The Loop',"",r'^(land-loop|loop-.*|minis.*|chime)\.'),
 ('The Attic',"",r'^(land-attic|attic-.*)\.'),
 ('Crew side and Underway',"",r'^(land-crew|crew-.*)\.'),
 ('Outdoors',"",r'^(land-out|geode|palace|rail|carpark|lake|lakelife|shore|spiral|paths|folk|shelfwalk)\.'),
 ('How the page works',"",r'^(page|film|map-art|passport|stamps|quick|fast|thin|lean|near|relocate)\.'),
 ('Tools that write other files',"Run by hand; the results are kept.",r'(-bake\.|^fill-skip\.mjs|^fill\.py|^worn\.py|^index\.py)'),
]
def about(path):
    s=path.read_text(errors='ignore')[:6000]
    if path.suffix=='.py':m=re.search(r'"""(.+?)"""',s,re.S);t=m.group(1) if m else ''
    else:
        lines=[]
        for ln in s.split('\n'):
            ln=ln.strip()
            if ln.startswith('//'):lines.append(ln.lstrip('/ '))
            elif lines or not ln.startswith('import'):
                if lines or ln:break
        t=' '.join(lines)
    t=re.sub(r'\s+',' ',t).strip()
    m=re.match(r'(.{30,260}?[.])(\s|$)',t)      # the first sentence, or the first two when it is short
    return (m.group(1) if m else t[:200]).replace('|','/')
files=[f for f in sorted(here.iterdir()) if f.suffix in('.mjs','.py') and not f.name.endswith('.bin.mjs')]
left=set(files);out=[]
for title,note,rule in reversed(GROUPS):      # tools first, so a bake script never lands with the land it bakes for
    mine=[f for f in files if f in left and re.search(rule,f.name)];left-=set(mine)
    out.insert(0,f'## {title}\n\n'+(note+'\n\n' if note else '')+'| File | |\n|---|---|\n'+'\n'.join(f'| [{f.name}]({f.name}) | {about(f)} |' for f in mine))
if left:      # a new file still gets a row; give it a group above when you know where it belongs
    out.append('## Also here\n\n| File | |\n|---|---|\n'+'\n'.join(f'| [{f.name}]({f.name}) | {about(f)} |' for f in sorted(left)));print('no group yet:',*sorted(f.name for f in left))
(here/'README.md').write_text('''# Files in park/

Everything here is drawn from code. A model is built once with [kit.mjs](kit.mjs) and placed by the plan, [layout.json](../layout.json). Coordinates are metres: x east, z north, y up; the front door is at 0, 0.

- **Change what stands where** in the plan files one folder up, then run `python3 -B plan.py && python3 -B verify.py`.
- **Add a prop** with `define(name, draw)` and place it from the plan or with `place(...)`.
- **Make it move** with `every(fn)` from [clock.mjs](clock.mjs). At time 0 it stands in its still pose, so test pictures match.
- **On the hour**, `since(x, z)` from [turn.mjs](turn.mjs) gives the seconds since the wave from the spring passed that spot.
- `figures.bin.mjs`, `minis.bin.mjs`, `fill.json`, `fill-skip.json` and the `.webp` files are written by the tools at the end.

'''+'\n\n'.join(out)+'\n')
print(len(files),'files')
