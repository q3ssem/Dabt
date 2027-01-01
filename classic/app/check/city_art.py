"""The city of the taxi from Gebti's R71: 24 blocks, the edges round them as one frame, the street, the small picture of the whole city and the cover.
   python3 check/city_art.py <folder of R71> <folder of R70> [a picture to look at]
Measures are those of games/taxi/city.js: a block 900 wide, a street 160, a margin of 460; his blocks are 1000 wide from rim to rim."""
import sys;from pathlib import Path;import numpy as np;from PIL import Image,ImageDraw,ImageFilter
R=Path(__file__).resolve().parent.parent;T=R/'games/taxi';I,O=Path(sys.argv[1]),Path(sys.argv[2]);op=lambda n,d=I:Image.open(d/f'{n}.png').convert('RGBA')
M,S,B=460,160,900;P=B+S;W,H=2*M+4*P+S,2*M+6*P+S;K=46  # K: the pavement on the far side of the outer street
TOWNS=['WOOD','FARM','TOWER','WORK','PORT','COAST'];DIR=dict(zip(TOWNS,['woods','farms','towers','works','port','coast']));SHOP={'WOOD':5,'FARM':1,'TOWER':3,'WORK':2,'PORT':0,'COAST':4}  # which house of PLACES stands on the fourth block
def noise(w,h,cell,seed=0):
    r=np.random.default_rng(seed);a=sum(np.asarray(Image.fromarray((r.random((max(2,h//c+2),max(2,w//c+2)))*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype(float)/255*k for c,k in((cell,.6),(cell//3,.28),(cell//8,.12)));return a-.5
def block(n,k,d):
    b=op(f'{n}_{k}_{d}');a=np.array(b);a[a[...,3]<14]=0;b=Image.fromarray(a)
    if k==4:
        p=op(f'PLACES_{d}',O);i=SHOP[n];w,h=p.width//3,p.height//2;p=p.crop((i%3*w,i//3*h,i%3*w+w,i//3*h+h));a=np.array(p);a[a[...,3]<14]=0;p=Image.fromarray(a);p=p.crop(p.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox());q=430/max(p.size);p=p.resize((round(p.width*q),round(p.height*q)),3)
        sh=Image.new('RGBA',b.size);sh.paste((30,14,8,255),(512-p.width//2+7,500-p.height//2+10),p.getchannel('A'));sh=sh.filter(ImageFilter.GaussianBlur(8));a=np.array(sh);a[...,3]=(a[...,3]*.42).astype('uint8');b.alpha_composite(Image.fromarray(a));b.alpha_composite(p,(512-p.width//2,500-p.height//2))
    al=b.getchannel('A');sh=Image.new('L',b.size);sh.paste(al,(5,8));sh=sh.filter(ImageFilter.GaussianBlur(5)).point(lambda v:int(v*.5));o=Image.new('RGBA',b.size,(16,8,8,0));o.putalpha(sh);o.alpha_composite(b);return o
def street(d):  # his paving of the two crossings, made to go on for ever
    a=np.asarray(op(f'TWO_1_{d}',O).convert('RGB')).astype(float)[960:1640,768:1092];h,w=a.shape[:2];v=52
    low=np.asarray(Image.fromarray(a.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(40))).astype(float);a=a-low+low.mean((0,1))+(9 if d=='day' else 0)
    t=np.linspace(0,1,v)[:,None,None];a[:v]=a[:v]*t+a[h-v:]*(1-t);a=a[:h-v];t=t.transpose(1,0,2);a[:,:v]=a[:,:v]*t+a[:,w-v:]*(1-t);a=a[:,:w-v]
    if d=='night':g=a.mean(-1,keepdims=True);a=(g-g.mean())*1.15+np.array([50,47,60.])
    return Image.fromarray(a.clip(0,255).astype('uint8'))
def frame(d):
    """the edges laid round the city as one picture, so that no seam is left for the game to draw"""
    q=M/512;e={n:op(f'EDGE_{n}_{d}').convert('RGB') for n in('NORTH','SIDE','PORT','COAST')};row=lambda n:e[n].resize((round(1536*q),M),3);side=e['SIDE'].resize((M,round(1536*q)),3);L=side.height
    o=Image.new('RGB',(W,H))
    for y in range(-200,H,L):o.paste(side,(0,y));o.paste(side.transpose(Image.FLIP_LEFT_RIGHT),(W-M,y))
    def over(src,y,mask):o.paste(src,(0,y),Image.fromarray((mask.clip(0,1)*255).astype('uint8')))
    N=Image.new('RGB',(W,M));[N.paste(row('NORTH'),(x,0)) for x in range(-300,W,row('NORTH').width)]
    Y,X=np.mgrid[0:M,0:W].astype(float);wob=noise(W,M,150,3);out=np.minimum(X,W-1-X);m=np.where(out<M+60,(M-90-Y)/90+wob*1.6,1.);m=np.where(out>=M-K,1.,m);t=((out-(M-K-130))/130).clip(0,1);m=m*(1-t)+t;over(N,0,m)
    # the sea: the quay to the left, the beach to the right, and one runs into the other
    # they meet where both are bare: between the lamp and the first bollard of his quay, and between the shell and the pebbles of his beach
    s=Image.new('RGB',(W,M));c=Image.new('RGB',(W,M));w=row('PORT').width;[s.paste(row('PORT'),(round(W/2-350*q)+k*w,0)) for k in range(-3,2)];[c.paste(row('COAST'),(round(W/2-592*q)+k*w,0)) for k in range(-2,4)]
    t=((X-W/2-(Y-190)*.06)/34+noise(W,M,46,5)*1.3+.5).clip(0,1)[...,None];sea=Image.fromarray((np.asarray(s)*(1-t)+np.asarray(c)*t).astype('uint8'))
    over(sea,H-M,((Y-np.where(out<M-K,26,-60))/60+noise(W,M,110,9)*1.4).clip(0,1)*np.where(out<M-K,1,1)+np.where(out>=M-K,1,0))
    # the far pavement of the outer streets, of the same stone as the blocks
    b=op('COAST_4_day' if d=='day' else 'WOOD_2_night').convert('RGB');u=b.crop((170,13,425,69)).resize((round(255*.9),K),3);z=u.transpose(Image.FLIP_TOP_BOTTOM);dr=ImageDraw.Draw(o);x0,y0,x1,y1=M-K,M-K,W-M+K,H-M+K;ink=(70,44,30) if d=='day' else (26,20,32)
    for x in range(x0,x1,u.width):w=min(u.width,x1-x);o.paste(z.crop((0,0,w,K)),(x,y0));o.paste(u.crop((0,0,w,K)),(x,y1-K))
    a=z.rotate(90,expand=True);c=u.rotate(90,expand=True)
    for y in range(y0+K,y1-K,a.height):h=min(a.height,y1-K-y);o.paste(a.crop((0,0,K,h)),(x0,y));o.paste(c.crop((0,0,K,h)),(x1-K,y))
    for k in(0,K):dr.rectangle([x0+k,y0+k,x1-k-1,y1-k-1],outline=ink,width=3)
    return o
def save(c,where,name,d,q):p=T/f'parts/{where}/art';p.mkdir(parents=True,exist_ok=True);c.save(p/f'{name}_{d}.webp',quality=q,method=6)
if __name__=='__main__':
    for d in('day','night'):
        st=street(d);st.save(T/f'art/street_{d}.webp',quality=86,method=6);f=frame(d);w,h=W//4,(H-2*M)//5
        for i in range(4):save(f.crop((i*w,0,i*w+w,M)),'frame',f'n{i}',d,82);save(f.crop((i*w,H-M,i*w+w,H)),'frame',f's{i}',d,82)
        for i in range(5):save(f.crop((0,M+i*h,M,M+i*h+h)),'frame',f'w{i}',d,82);save(f.crop((W-M,M+i*h,W,M+i*h+h)),'frame',f'e{i}',d,82)
        g=ImageDraw.Draw(f);full=f;tile=Image.new('RGB',(W-2*M,H-2*M))
        for x in range(0,tile.width,st.width):
            for y in range(0,tile.height,st.height):tile.paste(st,(x,y))
        full.paste(tile,(M,M))
        for t,n in enumerate(TOWNS):
            for k in range(1,5):
                b=block(n,k,d);save(b,DIR[n],f'b{k}',d,85);c,r=t%2*2+(k-1)%2,t//2*2+(k-1)//2;b=b.resize((922,922),3);full.paste(b,(M+S+c*P-11,M+S+r*P-11),b)
        s=full.resize((1064,1488),3);s.save(T/f'art/city_{d}.webp',quality=82,method=6)
        if len(sys.argv)>3:full.resize((W//3,H//3),3).save(f'{sys.argv[3]}_{d}.jpg',quality=88);full.crop((W//2-1500,H-1900,W//2+1500,H)).resize((1500,950),3).save(f'{sys.argv[3]}_{d}_s.jpg',quality=88);full.crop((0,0,1900,1500)).resize((1267,1000),3).save(f'{sys.argv[3]}_{d}_c.jpg',quality=88);full.crop((0,H-1500,1900,H)).resize((1267,1000),3).save(f'{sys.argv[3]}_{d}_b.jpg',quality=88)
    for d,s in(('day',''),('night','-n')):
        c=op(f'TAXI_COVER_{d}').convert('RGB');c.resize((1056,800),3).save(T/f'art/cover{s}.webp',quality=82,method=6);c.crop((560,330,1550,1080)).resize((528,400),3).save(T/f'scene{s}.webp',quality=86,method=6)
    # the two sloughs, the three puddles
    m=op('MUD',O);a=np.array(m);a[a[...,3]<14]=0;m=Image.fromarray(a);o=Image.new('RGBA',(1000,360));x=0
    for b,w in(((40,20,720,440),400),((815,20,1490,440),400)):o.paste(m.crop(b).resize((w,round(w*420/(b[2]-b[0]))),3),(x,0));x+=w
    x=0
    for b in((30,530,480,765),(620,530,925,770),(1055,540,1505,755)):c=m.crop(b);c.thumbnail((200,106));o.paste(c,(x,252));x+=200
    o.save(T/'art/mud.webp',quality=86,method=6)
