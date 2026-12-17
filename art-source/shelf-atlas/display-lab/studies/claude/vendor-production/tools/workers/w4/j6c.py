from w4lib import *
j=Job('retail/tumbletub-floating-rings')
src=open('j6b.py').read(); spec_src=src[src.index('j.type(')+7:src.rindex(')\nj.proof()')]
spec=eval(spec_src.replace('true','True')); spec['lines'][0]['round']=2; spec['lines'][0]['outline']['width']=12
j.type(spec); j.proof()
