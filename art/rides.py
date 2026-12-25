# Blender 5.3.1. Build the freestanding attractions and foreground controls.
from pathlib import Path
home=Path(__file__).resolve().parent
source=(home/'park_hub.py').read_text(encoding='utf8')
exec(source.split('# An elliptical')[0])
def station(name,m):
 group(name);obj=root(name)
 for z,r,depth,mat in [(.08,1.72,.16,m),(.174,1.735,.053,gold),(.254,1.665,.132,iv),(.334,1.574,.04,m)]:
  cyl('Plate',(0,0,z),r,depth,mat,edge=.033,N=56)
 for i in range(24):
  t=i*tau/24;bead('Bulb',(1.719*sin(t),1.719*cos(t),.086),.042,lit)
 return obj
def panel(loc,w,h,m,ins=iv):
 x,y,z=loc
 box('Enamel',loc,(w,.179,h),m,.085)
 piping('Border',(x,y-.102,z),w-.108,h-.108,.085,.016,gold)
 box('Inlay',(x,y-.101,z),(w-.18,.037,h-.186),ins,.018)
def sign(loc,w,s):
 panel(loc,w,.503,berry)
 text('Lettering',s,(loc[0],loc[1]-.132,loc[2]),min(.211,w/len(s)*1.21),plum)
def button(x,y,z,r,m):
 cyl('Rim',(x,y,z),r,.13,gold,X,.022,28);cyl('Cap',(x,y-.058,z),r*.819,.135,m,X,.029,28)
def trim(z,r,y,m):
 tor('Band',(0,y,z),r,.037,m,N=48)
def rod2(a,c,t,m):rod('Metal',a,c,t,m)
def book(x,y,z,a,m):
 box('Book',(x,y,z),(.182,.34,.48),m,.032,(0,a,0))
 for v in (-.131,.131):box('Band',(x+v*sin(a),y-.17,z+v*cos(a)),(.159,.026,.032),gold,.01,(0,a,0))
gate=station('Turnstile',mint)
for k in [-1,1]:
 x=k*1.095
 box('Foot',(x,.12,.81),(.49,.913,.91),berry,.114)
 cyl('Pillar',(x,.107,1.856),.112,2.8,iv)
 for z in [1.367,2.48,2.72,3.047]:cyl('Cuff',(x,.107,z),.156,.082,gold)
 ball('Lantern',(x,.107,3.216),.192,lit)
 box('Cap',(x,-.115,1.287),(.58,.788,.138),iv,.059)
 box('Scanner',(x,-.218,1.369),(.318,.254,.045),navy,.017)
 box('Read LED',(x,-.218,1.404),(.231,.038,.025),led)
for r,m in [(.997,berry),(1.162,iv),(1.27,mint)]:line('Arch',[(r*cos(t),.1,2.584+.855*r*sin(t)) for t in [j*pi/36 for j in range(37)]],.081,m)
for i in range(13):
 t=i*pi/12;bead('Arch lamp',(1.149*cos(t),.009,2.584+.97*sin(t)),.059,lit)
sign((0,-.069,2.779),2.365,'ADMIT TWO')
heart('Love',(0,-.108,3.286),.246,red)
root('GateArm',(-1.09,-.444,.964));box('Bar',(.968,0,0),(1.953,.141,.149),iv,.049)
for i in range(6):box('Stripe',(.291*i+.166,-.073,0),(.116,.024,.143),berry,.012,(0,.213,0))
button(0,-.071,0,.202,mint)
P=gate;root('Ignition',(1.104,-.457,.859));button(0,0,0,.218,red);heart('Button',(0,-.154,0),.103,milk)
meter=station('Gauge',blue)
box('Stand',(0,0,1.211),(1.473,.88,1.705),berry,.192)
for i in [-1,1]:cyl('Speaker',(i*.676,-.152,1.502),.102,1.996,iv)
for i,(r,m) in enumerate([(1.24,pink),(1.154,gold),(1.085,iv),(.96,navy)]):cyl('Gauge dial',(0,-.163-i*.088,2.447),r,.208,m,X,.058,64)
for i in range(31):
 t=-2+i*4/30;box('Scale',(.805*sin(t),-.552,2.447+.805*cos(t)),(.041,.058,.19 if i%5==0 else .104),[mint,butter,berry][min(2,i//11)],.017,(0,t,0))
text('Meter','POWER',(0,-.578,1.971),.17,iv)
root('Needle',(0,-.629,2.447));shape('Hand',Z,[(-.08,-.158),(.08,-.158),(0,.805)],.062,red)
button(0,0,0,.197,gold)
P=meter;root('Lever',(0,-.64,.712));rod2(Z,(0,-.233,.512),.064,gold);ball('Handle',(0,-.233,.512),.191,mint)
claw=station('ClawMachine',pink)
box('Cabinet',(0,0,.776),(2.209,1.53,.896),mint,.163)
box('Crown',(0,0,3.424),(2.36,1.635,.541),berry,.14)
sign((0,-.814,3.443),1.865,'LUCKY CATCH')
for x in [-.999,.999]:
 for y in [-.633,.633]:
  cyl('Corner',(x,y,2.14),.075,2.171,gold)
 for j in range(7):bead('Light',(1.079*x,-.769,1.5+j*.237),.046,lit)
box('Window',(0,-.682,2.236),(1.93,.03,1.947),glass,.01)
box('Lining',(0,.696,2.18),(2.15,.119,2.077),blue,.048)
for j in range(11):star('Star',(random.uniform(-.9,.9),.621,random.uniform(1.57,3.13)),random.uniform(.042,.113),lit)
rod2((-.96,-.06,3.09),(.96,-.06,3.09),.047,chrome)
for j in range(3):
 for i in range(6):
  x=-.82+.322*i;y=-.386+j*.358;z=1.37+.112*random.random()
  ball('Capsule',(x,y,z),.187,random.choice(pal),N=14);tor('Band',(x,y,z),.184,.013,milk,(.3,.2*i,.1),20,6)
box('Chute',(-.379,-.776,.757),(.834,.113,.364),plum,.056)
box('Joystick panel',(.52,-.814,.977),(.914,.55,.14),iv,.048)
rod2((.402,-.91,1),(.402,-.91,1.296),.042,gold);ball('Stick',(.402,-.91,1.296),.121,red)
cyl('Press',(.742,-.91,1.07),.104,.126,berry)
root('ClawSlide',(0,-.06,3.09));box('Carriage',Z,(.35,.182,.172),berry,.039)
root('ClawGrip',(0,0,-.395));cyl('Wire',(0,0,.425),.028,.877,chrome)
cyl('Grip',Z,.141,.173,iv)
for k in (-1,1):line('Hand',[(0,0,0),(k*.192,0,-.108),(k*.234,0,-.324),(k*.131,0,-.458)],.035,gold,soft=True)
gallery=station('Collection',blue)
for z in [.48,1.754,3.009]:box('Shelf',(0,0,z),(2.678,1.254,.198),iv,.082)
for k in [-1,1]:
 for y in [-.487,.487]:cyl('Pillar',(k*1.215,y,1.742),.068,2.556,gold)
box('Glass',(0,-.531,1.735),(2.39,.046,2.306),glass)
box('Pegboard',(0,.54,1.74),(2.486,.114,2.366),blush,.04)
sign((0,-.077,3.243),2.18,'GALLERY')
root('Exhibit_0',(-.573,0,2.343));box('Tiny PC',Z,(.897,.57,.702),mint,.121);panel((0,-.285,0),.745,.523,iv,navy);heart('Pixel',(0,-.43,0),.108,berry)
box('Foot',(0,0,-.41),(.563,.416,.169),gold,.04)
P=gallery;root('Exhibit_1',(.59,0,2.362));lathe('Dress',Z,[(.391,-.316),(.242,-.054),(.134,.08),(.24,.306),(.134,.349)],berry);ball('Pearl',(0,0,.412),.093,gold);cyl('Stem',(0,0,-.37),.034,.285,gold)
P=gallery;root('Exhibit_2',(-.566,0,1.116));panel(Z,.857,.782,gold);flower((0,-.164,0),.272)
for k in [-1,1]:rod2((0,.1,.48),(k*.266,.1,-.55),.031,honey)
P=gallery;root('Exhibit_3',(.562,0,1.112));box('Pad',Z,(.759,.324,.483),blue,.151)
for k in (-1,1):ball('Grip',(k*.316,0,-.119),(.184,.172,.246),blue)
button(.203,-.153,0,.093,berry)
for j in range(2):box('Plus',(-.178,-.174,0),(.243,.076,.082),plum,.029,(0,j*pi/2,0))
radio=station('Receiver',butter)
box('Radio',(0,0,1.425),(2.795,1.385,1.934),mint,.241)
piping('Faceplate',(0,-.689,1.454),2.503,1.59,.243,.039,iv)
for i in range(6):cyl('Speaker',(-.539,-.71-i*.024,1.424),.655-i*.087,.07,[gold,iv][i%2],X)
for i in range(12):box('Slot',(-.539,-.916,.985+i*.08),(.98-abs(5.5-i)*.069,.067,.035),plum,.015)
panel((.65,-.745,1.886),.888,.486,gold,navy)
for i in range(9):box('Scale',(.361+.071*i,-.895,1.89),(.019,.02,.166 if i%2 else .09),lit)
button(.404,-.779,1.11,.142,berry);button(.943,-.779,1.11,.208,iv)
line('Handle',[(-.902,0,2.328),(-.844,0,2.873),(0,0,2.981),(.844,0,2.873),(.902,0,2.328)],.08,honey,soft=True)
rod2((.91,.334,2.28),(1.441,.334,3.509),.032,chrome);star('Signal',(1.441,.334,3.509),.167,lit)
root('Tuner',(.941,-.945,1.11));box('Pointer',(0,0,.078),(.06,.041,.153),red,.02)
P=radio;root('Frequency',(.38,-.92,1.887));box('Line',Z,(.024,.021,.241),berry)

tent=station('Oracle',lilac)
for i in range(16):
 t=tau*i/16
 if sin(t)>-.62:
  a=tau/32
  mesh('Wall',[(1.27*cos(j),1.27*sin(j),z) for z in [.35,2.353] for j in [t-a,t+a]],[(0,1,3,2)],[navy,lilac][i%2],smooth=False)
 for j in range(1):
  a=tau/32;mesh('Canopy',[(r*cos(k),r*sin(k),z) for r,z in [(1.478,2.34),(.764,2.685),(.04,3.356)] for k in [t-a,t+a]],[(0,1,3,2),(2,3,5,4)],[blush,lilac,navy,iv][i%4],smooth=False)
 bead('Lantern',(1.474*cos(t),1.474*sin(t),2.318),.085,lit)
trim(2.333,1.48,0,gold);star('Crest',(0,0,3.421),.285,lit)
for k in [-1,1]:
 for j in range(4):
  line('Velvet',[(k*(.588+.159*j),-.799,2.351),(k*(.935+.084*j),-.824,1.666),(k*1.088,-.72,.967),(k*(.865+.119*j),-.76,.414)],.111,berry if j%2 else pink,soft=True)
cyl('Table',(0,0,.797),.596,.894,navy);cyl('Rim',(0,0,1.219),.831,.118,gold)
root('Tarot',(0,-.458,1.765));panel(Z,.652,.926,gold,navy);star('Constellation',(0,-.148,0),.188,lit);heart('Front',(0,.112,0),.184,berry)
boxroot=station('Box',blush)
box('Box',(0,0,1.094),(1.883,1.525,1.49),mint,.128)
for i in range(9):box('Stripe',((i-4)*.194,-.762,1.065),(.067,.028,1.258),iv,.013)
sign((0,-.791,1.117),1.624,'MYSTERY')
root('BoxLid',(0,.8,1.811));box('Lid',(0,-.8,.117),(2.034,1.704,.337),pink,.092)
for i in [-1,1]:tor('Bow',(.291*i,-.789,.556),.309,.072,red,(pi/2,.48*i,0))
heart('Bow centre',(0,-.84,.46),.217,berry)
P=boxroot;root('Seal',(0,-.922,1.71));heart('Seal',Z,.229,red);star('Glint',(0,-.084,0),.091,lit)
P=boxroot;root('Prize',(0,0,1.271));button(0,0,0,.47,gold);star('Star',(0,-.151,0),.342,lit,5)
post=station('Post',pink)
box('Box',(0,0,1.713),(2.157,1.23,2.754),red,.193)
box('Cap',(0,0,3.068),(2.378,1.423,.219),iv,.094)
sign((0,-.681,2.609),1.926,'AIR MAIL')
box('Slot',(0,-.651,2.086),(1.753,.191,.212),plum,.065)
star('Finial',(0,0,3.424),.297,lit)
root('MailPaper',(0,-.878,1.18));box('Paper',Z,(1.642,.05,1.261),paper,.022)
for j in range(5):box('Ink',(0,-.042,.36-j*.164),(1.208,.017,.022),seam,.008)
P=post;root('Envelope',(0,-1.001,1.217));box('Letter',Z,(1.92,.114,1.202),iv,.049)
for k in [-1,1]:
 rod2((k*.899,-.078,.54),(0,-.078,-.094),.018,gold);rod2((k*.912,-.071,-.534),(k*.384,-.071,.145),.012,pink)
root('Wax',(0,-.127,-.064));button(0,0,0,.194,red);heart('Stamp',(0,-.141,0),.094,iv)
printer=station('Printer',mint)
box('Chassis',(0,.179,1.231),(2.79,1.839,1.748),pink,.266)
box('Upper',(0,.208,2.036),(2.867,1.84,.422),iv,.173)
cyl('Paper roll',(0,.464,2.337),.461,1.834,milk,Y)
for k in [-1,1]:cyl('Hub',(k*.947,.464,2.337),.142,.112,gold,Y)
panel((0,-.732,1.537),2.467,.535,berry,plum)
box('Tray',(0,-.977,.672),(2.41,.805,.172),iv,.072)
for i in range(3):button(.528+i*.249,-.718,1.002,.098,[mint,lit,red][i])
text('Logotype','TICKET',(-.593,-.756,1.029),.178,plum)
root('Ticket',(0,-.905,1.553));box('Ticket',(0,0,-.533),(1.683,.033,1.059),paper,.015)
for i in [-1,1]:box('Ribbon',(i*.789,-.025,-.511),(.052,.015,.979),berry,.007)
text('Admit','ADMIT TWO',(0,-.041,-.327),.156,red)
for i in range(18):box('Bar',((i-8)*.068,-.037,-.754),(.011+.013*(i%3),.021,.224),plum,.009)
# Offstage file holds each device in its own collection. Arrange for modelling.
for i,o in enumerate([gate,meter,claw,gallery,radio,tent,boxroot,post,printer]):
 o.location=((i%3-1)*4,(i//3-1)*4,0)
b.ops.wm.save_as_mainfile(filepath=str(home/'rides.blend'),compress=True,copy=True)
out=home.parent/'public'
flags=['glb']
def setup():pass
code=source[source.index('# Optional review GLB'):].replace("park_hub.glb","rides.glb")
exec(code)


