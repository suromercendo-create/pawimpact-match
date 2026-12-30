from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
import textwrap,subprocess
D=Path(__file__).parent
frames=D/'walkthrough_frames';frames.mkdir(exist_ok=True)
W,H=1920,1080
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(z,b=False):return ImageFont.truetype(BOLD if b else FONT,z)
slides=[
('cover','PawImpact Match','A small gift. A bigger impact.','A browser-based rescue fundraising prototype. Every campaign, transaction and sponsor is simulated.',10),
('matching','1 · Choose your cause','Food | RM 30','The real logistic model re-ranks campaigns. The Midnight Meal Club is recommended: RM 30 gift plus RM 15 sponsor match.',12),
('checkout','2 · Confirm a demo gift','RM 45 combined','The donor sees the exact gift and capped match before proceeding. No card, checkout API or actual charge.',10),
('ledger','3 · Audit the allocation','One simulated receipt','The ledger records RM 30 + RM 15. A repeated receipt is rejected. Production would use signed webhooks and server-side caps.',12),
('model','4 · Reproducible model','0.7395 ROC-AUC','16,000 synthetic training examples and two 5,000-row holdouts. Compared with constant and urgency-only baselines. Results are not measured real-donor uplift.',15),
('economics','5 · Affordable at scale','RM 945.75 scenario','Assume 1,000 visitors, 5% conversion, RM 15 average gift, 30% sponsor contribution and 3% fees. Hosting and inference assumed RM 0. Not actual revenue.',14),
('cover','Next: real pilot','Open, honest, affordable','Verify recipients and sponsor commitments; then evaluate real receipts. No live PetFinder data, no payments, no paid inference. Review the public notebook and source.',10)]
def wrap(d,text,font,maxwidth):
 words=text.split();lines=[];line=''
 for w in words:
  nxt=(line+' '+w).strip()
  if d.textlength(nxt,font=font)>maxwidth and line:lines.append(line);line=w
  else:line=nxt
 lines.append(line);return lines
for i,(name,h1,h2,body,t) in enumerate(slides):
 bg=Image.new('RGB',(W,H),'#edf5ef');d=ImageDraw.Draw(bg)
 d.rounded_rectangle((44,40,1876,1040),32,fill='#ffffff',outline='#c8ded0',width=2)
 d.text((72,63),'PAWIMPACT MATCH  /  KAGGLE AI FUR GOOD',font=font(29,True),fill='#165c44')
 d.rounded_rectangle((1440,57,1843,104),22,fill='#fff0df');d.text((1460,67),'SIMULATION · NO REAL PAYMENTS',font=font(20,True),fill='#8c4c20')
 # actual browser screenshot on left
 src=Image.open(D/f'{name}.jpg').convert('RGB');src.thumbnail((1295,890),Image.Resampling.LANCZOS)
 sx=75+(1295-src.width)//2;sy=124+(760-src.height)//2 if src.height<760 else 116
 # max screenshot height 890, bottom stays under 1010
 bg.paste(src,(sx,sy));d.rectangle((sx-2,sy-2,sx+src.width+2,sy+src.height+2),outline='#b5ccbb',width=2)
 # commentary panel
 x=1402; d.rounded_rectangle((x,140,1842,974),23,fill='#164936')
 y=176
 for ln in wrap(d,h1,font(32,True),386):d.text((x+26,y),ln,font=font(32,True),fill='#d0f2db');y+=43
 y+=35
 for ln in wrap(d,h2,font(45,True),386):d.text((x+26,y),ln,font=font(45,True),fill='white');y+=56
 y+=27
 for ln in wrap(d,body,font(27),388):d.text((x+26,y),ln,font=font(27),fill='#f5fff5');y+=39
 d.text((x+26,930),f'{i+1}  /  {len(slides)}',font=font(22,True),fill='#cbe6d3')
 d.text((72,1004),'Actual application screenshots · Captions describe the demonstrated workflow · No real fundraising',font=font(20),fill='#476358')
 bg.save(frames/f'{i:02d}.jpg',quality=93)
# ffmpeg concat repeated images with durations, H264, no soundtrack
lst=frames/'list.txt'
lst.write_text(''.join(f"file '{i:02d}.jpg'\nduration {t}\n" for i,(*_,t) in enumerate(slides))+f"file '{len(slides)-1:02d}.jpg'\n")
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(lst),'-vf','fps=24,format=yuv420p','-c:v','libx264','-preset','fast','-crf','22','-movflags','+faststart',str(D/'PawImpact_Walkthrough.mp4')],check=True)
