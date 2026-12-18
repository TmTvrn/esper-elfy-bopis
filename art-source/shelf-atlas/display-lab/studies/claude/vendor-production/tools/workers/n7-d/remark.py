import sys; from jobs import *
for j in sys.argv[1:]:
    c=J[j]; ops=[o for o in c['ops'] if o['out']=='mark']
    t,m,p,im=load(j); d=outdir(j)
    # rerun only the mark op through do_job machinery without lettering/proof duplication
    do_job(j,c['ops'],c.get('type'))
    FB.game(j,['mark'])
