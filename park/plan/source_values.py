"""Values the park's code owns and the plan's tools need, read from src/ so that no number is kept twice."""
import json,re,subprocess
from .paths import SRC

def file_exporting(name,file='*.mjs'):
    """The one file under src/ that says `export const <name> =`, in whatever folder it lives. `file` narrows the search to a file name."""
    found=[f for f in sorted(SRC.rglob(file)) if re.search(rf'^export const {name} *=',f.read_text(encoding='utf8'),re.M)]
    assert len(found)==1,(name,'is exported by',found)
    return found[0]
def exported_value(name,file='*.mjs'):
    """The value itself, for a file that runs without a browser."""
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{{name}}} from '{file_exporting(name,file).as_uri()}';console.log(JSON.stringify({name}))"]))
