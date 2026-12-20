"""Assemble the private presentation using the actual WebGL captures and the six plans."""
from pathlib import Path
from subprocess import check_output
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit
from pypdf import PdfWriter
from io import BytesIO

for style,f in [('Title','DejaVu Serif:style=Bold'),('Body','DejaVu Sans'),('Bold','DejaVu Sans:style=Bold')]:
    pdfmetrics.registerFont(TTFont(style,check_output(['fc-match','-f','%{file}',f],text=True)))
out=BytesIO()
W,H=1290,907.5
pdf=Canvas(out,pagesize=(W,H),invariant=1,pageCompression=1)
cream='#fff4db'
ink='#131830'
gold='#ffc170'
mint='#88d9c9'

def label(x,y,s,size=17,style='Body',c=cream,width=1200):
    assert pdfmetrics.stringWidth(s,style,size)<width,s
    pdf.setFillColor(HexColor(c))
    pdf.setFont(style,size)
    pdf.drawString(x,H-y,s)

def para(x,y,s,w,size=18,c=cream):
    for line in simpleSplit(s,'Body',size,w):
        label(x,y,line,size,c=c)
        y+=size*1.44
    return y

def frame(name,x,y,w):
    im=ImageReader(str(Path('views')/('02-'+name+'.webp')))
    iw,ih=im.getSize()
    h=ih/iw*w
    pdf.drawImage(im,x,H-y-h,w,h)
    return y+h

def page(n,title,sub):
    pdf.setFillColor(HexColor(ink))
    pdf.rect(0,0,W,H,fill=1,stroke=0)
    label(48,50,'W O N D E R   W H E E L      /      T H E   S I X T H   B E R T H',14,'Bold',mint)
    label(1027,50,'COLOUR STUDY     /     %02d'%n,15,'Bold',gold)
    label(46,122,title,48,'Title')
    label(49,162,sub,20)
    pdf.setStrokeColor(HexColor('#43516a'))
    pdf.line(48,63,W-48,63)
    label(48,878,'BOPIS     /     ROUND 03      +      STAGE 02',14,'Bold',mint)
    label(915,878,'WALKTHROUGH     /     DESIGN REVIEW',14,'Bold',mint)

def hero(n,title,sub,shot,companion,caption,note,action):
    page(n,title,sub)
    frame(shot,48,198,827)
    y=frame(companion,899,198,343)
    label(899,y+34,caption,18,'Bold',gold,344)
    assert para(899,y+72,note,342,17)<695
    label(48,741,'NEXT TEST',16,'Bold',gold)
    assert para(193,742,action,1035,20)<838
    pdf.showPage()

def pair(n,title,sub,a,b,first,second,one,two,metric):
    page(n,title,sub)
    for x,name,caption,note in [(48,a,first,one),(656,b,second,two)]:
        y=frame(name,x,198,586)
        label(x,y+47,caption,23,'Bold',gold,586)
        assert para(x,y+84,note,577,18)<773
    label(48,803,metric,19,'Bold',mint)
    pdf.showPage()

hero(1,'A dress wide enough for a stage','Grin Theatre    /    View from the aisle, eye level 1.50 m above the raised floor.',
     'Devoura','Devoura-night-gray','Night in grayscale',
     'At +1.5 m the audience gets 7.6 m to the soffit. The hem frames Mab Milktooth. Six little jaws sit below her feet. At night the split still reads, but the guardian nearly disappears.',
     'Light the west exit and test the split-face cue from the far seats. Confirm the span above the dress before hanging a moving figure.')
hero(2,'Follow the leaking pipe','Goo Sluice    /    A straight dry path with a second storey for the hand.',
     'Sluice','Sluice-gray','Day in grayscale',
     'Give up 96 m² of Loop to raise the centre of the gallery. The pipes tighten toward Agate Lagoon. A solid case back conceals the theatre beyond the quiet turn.',
     'Check the swept reach of every finger over the 4 m route. The spill, drips and scale figures are static in this study.')
pair(3,'What can the family see?','Switch between closed and open from the bright route. Watch the back of the stage through the aperture.',
     'roomBypass','roomBypass-open','Between admissions','During admission',
     'The stairs lead to an opaque curtain. Two cars sit just to their left. Shoppers passing through can stay in daylight on the cross aisle.',
     'Opening the curtain exposes the show. Keep the side exit opaque and test staggered screening so incoming guests can turn without seeing the performer too soon.',
     'Review control     /     Choose Bright bypass, then toggle Open Grin.')
pair(4,'Two sets of eyes','Tidekeeper    /    The southern part of the spiral becomes transparent over the arrival sightline.',
     'Spring','Spring-cart','Standing    /    1.62 m','Cart    /    1.03 m',
     'Stop on the centreline. Both glints appear at the reveal. Shift 4 or 6 m west and the rail or column hides both. Retain the guard and move the stopping mark.',
     'Six of seven lateral positions see both glints. Rotating the boats moved the nearest hull clear of the pupil. A moving crowd on the ramp could hide the face again.',
     'Tested     /     32 sightlines with opaque walls, handrails, columns and parked boats.')
pair(5,'A ceiling for each street','From the dig through the workshop, look for the next silhouette above the shelves.',
     'roomFossil','roomKits','Fossil Dig','Relay Works',
     'The vertebrae draw the eye toward the kit wall. The side exit of the theatre now has an opaque leaf so the split guardian stays in the show room.',
     'The builder hovers above the workbench. Neighbouring games and the mecha growth bay share the workshop edge. Pack colours and shapes reserve space for original art.',
     '25 departments     /     75 runs     /     204 stock IDs     /     690 units')
pair(6,'A window above the fruit','High Orchard    /    A 7 × 10 m opening passes through both the local ceiling and roof.',
     'roomFruit','roomFruit-night','Day','Night',
     'Four boughs frame the real sky opening beyond the stair. The viewer checks geometry and contrast. It does not calculate sunlight through glass.',
     'After dark the branches carry the silhouette. Strengthen the route to TREE before adding smaller graphics. Compare both views in monochrome.',
     'Keep the canopy in the next pass. Test branch clearance, shadows and reflections.')
pair(7,'Two working fronts','The train crosses the front door and passes the freight cage on its return.',
     'Arrival','roomCage','South approach','Receiving floor',
     'The revised arch leaves 3.20 m below. The tightest check above the sign leaves 0.05 m beyond the train allowance. Revisit the structure before detailing.',
     'Hold the cage through both nearby track segments. At the proposed headway, each clear window lasts 103 s. Reserve 45 s per transfer and hold on any unknown signal.',
     'Operating limit     /     No occupied cage, uncertain train or unsafe gate can grant a drop.')
pair(8,'From checkout to the Loop','The 2D set follows these eight spreads. Use the interactive file to orbit all five plates.',
     'roomMarket','deck1','Star Post','Canopy dining and crew wing',
     'Ten registers share the snack aisle. Time the six main lift cars as a pool. The reference run puts 95% of waits within 119 seconds. Reduce programming on a bank outage.',
     'All 54 rooms reach an approach in the sampled grid. Travel still reaches 43.71 m in dining and 50.64 m in the crew café. Shorten these before egress review.',
     'Next review     /     Claude on the six design checks, Neon on geometry, collision and frame cost.')
pdf.save()
out.seek(0)
writer=PdfWriter()
writer.append(out)
writer.append('Sixth-Berth.pdf',outline_item='Six floor drawings')
writer.add_metadata({'/Title':'The Sixth Berth | Walkthrough and drawings','/Author':'Wonder Wheel design study'})
assert len(writer.pages)==14
writer.write('Review.pdf')
