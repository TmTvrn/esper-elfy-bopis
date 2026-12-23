"""Reading and writing the tables and data files, always with the same separators so that a rebuild changes no byte by itself."""
import csv,json

def read_json(path):return json.loads(path.read_text(encoding='utf8'))
def write_json(path,data,**layout):
    """Compact on one line, or laid out as json.dumps is told."""
    path.write_text(json.dumps(data,**(layout or dict(separators=(',',':'))))+'\n',encoding='utf8')
def read_tsv(path):
    """Rows as dictionaries. Lines before the header that start with # are notes."""
    with path.open(encoding='utf8',newline='') as f:
        lines=[line for line in f]
    first=next((i for i,line in enumerate(lines) if not line.startswith('#')),0)
    return list(csv.DictReader(lines[first:],delimiter='\t'))
