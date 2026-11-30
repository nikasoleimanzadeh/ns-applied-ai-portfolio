"""Rebuild schematic GIFs from sampled independent SAC holdout logs.
Requires Pillow only for regeneration; no runtime website dependency.
This is not a PyBullet render, and no controller is executed here.
"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'public' / 'artt'
OUT.mkdir(parents=True, exist_ok=True)
# Rows: recorded step, error in mm, x/y/z metres (rounded to 7 decimal places).
# Source: rl_gifs_20261012_171100_025733/{case}_trajectory.csv.
# Retain every fourth sample and final sample; no inferred positions.
CASES = {
 'wide_04': {'title':'Wide target / SAC','goal':(0.21665369620152858,-0.1245741714974685,0.26636940156623257),'rows':[
[0,408.018743,-0.1056544,0.1222627,0.2255235],[4,400.173274,-0.1010783,0.1166888,0.2351089],[8,381.245399,-0.0891839,0.1025252,0.2509642],[12,357.830341,-0.0725962,0.0860647,0.2634883],[16,334.795544,-0.0559685,0.0697457,0.2641374],[20,311.817816,-0.0393398,0.0534507,0.2641686],[24,288.898063,-0.022714,0.0371682,0.2642264],[28,266.060456,-0.0060935,0.0209203,0.2645734],[32,243.338967,0.0105201,0.0047359,0.2650686],[36,220.808817,0.0271221,-0.011288,0.2656142],[40,198.529103,0.0437094,-0.0270857,0.2661355],[44,176.589675,0.0602725,-0.0425448,0.2665445],[48,155.124532,0.0767921,-0.0574756,0.2667214],[52,134.267153,0.0931969,-0.0717908,0.266449],[56,114.147971,0.1094006,-0.0855084,0.2657362],[60,94.873922,0.1253611,-0.098788,0.2650326],[64,76.70353,0.1410413,-0.1118351,0.2643925],[68,60.085293,0.1566418,-0.1224704,0.2642753],[72,44.302389,0.1723666,-0.1251954,0.2653849],[76,28.843826,0.1878226,-0.1253765,0.2660651],[80,13.835123,0.2028384,-0.1252939,0.2665425],[84,1.041953,0.2160287,-0.1254027,0.2664617],[88,5.713929,0.2223052,-0.124056,0.265705],[92,4.645364,0.22125,-0.1239319,0.2661683],[96,0.916069,0.2173861,-0.1240289,0.2664429],[100,0.465508,0.2168249,-0.1241536,0.2662669],[104,0.225331,0.2168088,-0.1244144,0.2663352],[105,0.20652,0.216816,-0.1244519,0.2663327]]},
 'near_19': {'title':'Near target / SAC','goal':(-0.03723611341854288,-0.05025398986300601,0.1762547616967784),'rows':[
[0,56.884207,0.011477,-0.077991,0.1859243],[4,49.452603,0.0068999,-0.0724172,0.178778],[8,33.348698,-0.0049972,-0.0587293,0.177232],[12,16.07795,-0.0212364,-0.048671,0.1763273],[16,3.112658,-0.0358597,-0.0475451,0.17693],[20,6.475997,-0.0435627,-0.0489363,0.1766749],[24,6.719087,-0.0439329,-0.0500847,0.1767754],[28,2.0875,-0.039291,-0.0505583,0.1760483],[32,0.391078,-0.0375404,-0.0504993,0.1762675],[36,0.273667,-0.0372545,-0.0503491,0.1765107],[40,0.275928,-0.0372311,-0.0502853,0.1765289]]}
}
W,H=860,490
BG='#101d18'; PANEL='#16291f'; INK='#e5f3e8'; MUTED='#a3bbae'; GREEN='#a9e7b6'; GOLD='#e7c18a'; GRID='#365348'

def font(size,bold=False):
    try: return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf',size)
    except OSError: return ImageFont.load_default(size=size)

def make_case(case_id,c):
    rows=c['rows']; goal=c['goal']; final=rows[-1]; start=rows[0]; frames=[]
    # Near case uses a closer view of the same schematic coordinate frame.
    allp=[r[2:] for r in rows]+[goal]
    cx=(min(p[0] for p in allp)+max(p[0] for p in allp))/2
    cy=(min(p[1] for p in allp)+max(p[1] for p in allp))/2
    span=max(max(p[0] for p in allp)-min(p[0] for p in allp),max(p[1] for p in allp)-min(p[1] for p in allp))
    half=max(.06,span*.7); z0=min(p[2] for p in allp)-.025; ztop=max(p[2] for p in allp)+.025
    # Isometric affine projection (schematic, not simulator camera).
    scale=147/half; zscale=min(750,65/(ztop-z0))
    def p(x,y,z):
        u=(x-cx);v=(y-cy);return (round(292+scale*(u-v)*.83),round(296+scale*(u+v)*.40-(z-z0)*zscale))
    def ln(d,a,b,fill,width=1):d.line([p(*a),p(*b)],fill=fill,width=width)
    corners=[(cx-half,cy-half),(cx+half,cy-half),(cx+half,cy+half),(cx-half,cy+half)]
    for i,r in enumerate(rows):
        step,error,x,y,z=r; im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
        d.text((24,20),'ARTT / RECORDED TRAJECTORY',font=font(13,True),fill=GREEN)
        d.text((24,45),c['title'],font=font(29,True),fill=INK)
        d.text((25,83),'Schematic replay • not a simulator render',font=font(13),fill=MUTED)
        d.polygon([p(a,b,z0) for a,b in corners],fill=PANEL,outline=GRID,width=2)
        for k in range(1,8):
            v=-half+2*half*k/8
            ln(d,(cx+v,cy-half,z0),(cx+v,cy+half,z0),GRID)
            ln(d,(cx-half,cy+v,z0),(cx+half,cy+v,z0),GRID)
        # Original vector gantry representation, driven by recorded tip coordinates.
        for a,b in corners:ln(d,(a,b,z0),(a,b,ztop),'#55786b',2)
        for j in range(4):
            a,b=corners[j];e,f=corners[(j+1)%4];ln(d,(a,b,ztop),(e,f,ztop),'#749789',2)
        ln(d,(cx-half,y,ztop),(cx+half,y,ztop),'#a2bbad',6)
        gx,gy=p(*goal);g0=p(goal[0],goal[1],z0)
        d.line([g0,(gx,gy)],fill=GOLD,width=2)
        d.ellipse((gx-9,gy-9,gx+9,gy+9),outline=GOLD,width=2)
        d.line((gx-13,gy,gx+13,gy),fill=GOLD,width=1);d.line((gx,gy-13,gx,gy+13),fill=GOLD,width=1)
        trail=[p(*rr[2:]) for rr in rows[:i+1]]
        if len(trail)>1:d.line(trail,fill='#70cfaf',width=3,joint='curve')
        tx,ty=p(x,y,z); ax,ay=p(x,y,ztop)
        d.rounded_rectangle((ax-12,ay-9,ax+12,ay+9),radius=3,fill='#c4d9ce',outline='#e3f2e9')
        d.line((ax,ay,tx,ty),fill='#e8f4eb',width=4)
        d.ellipse((tx-5,ty-5,tx+5,ty+5),fill=GREEN,outline=INK,width=1)
        d.rounded_rectangle((580,108,835,444),radius=12,fill=PANEL,outline=GRID,width=2)
        d.text((600,128),'HOLDOUT / '+case_id,font=font(13,True),fill=GREEN)
        d.text((600,161),'Distance to target',font=font(14),fill=MUTED)
        d.text((600,184),f'{error:.3f} mm',font=font(28,True),fill=INK)
        d.text((600,226),f'Step {step} / {final[0]}',font=font(15),fill=MUTED)
        d.text((600,254),'Recorded tip (mm)',font=font(13),fill=MUTED)
        for k,(axis,val) in enumerate(zip('XYZ',(x,y,z))):d.text((600,279+23*k),f'{axis}  {val*1000:+.2f}',font=font(14),fill=INK)
        d.rounded_rectangle((600,365,815,374),radius=4,fill=GRID)
        width=round(215*step/max(final[0],1))
        if width>0:d.rounded_rectangle((600,365,600+width,374),radius=4,fill=GREEN)
        d.text((600,392),'SETTLED / recorded result' if i==len(rows)-1 else 'Successful case replay',font=font(13,True),fill=GREEN if i==len(rows)-1 else MUTED)
        d.text((24,456),'Green: tip / path     Gold: target     Playback time not simulation time',font=font(13),fill=MUTED)
        frames.append(im)
    frames[0].save(OUT/(case_id+'.png'),optimize=True)
    duration=[140 if len(frames)>15 else 260]*(len(frames)-1)+[1600]
    frames[0].save(OUT/(case_id+'.gif'),save_all=True,append_images=frames[1:],duration=duration,loop=0,optimize=True,disposal=2)

if __name__=='__main__':
    for case_id,c in CASES.items():make_case(case_id,c)
