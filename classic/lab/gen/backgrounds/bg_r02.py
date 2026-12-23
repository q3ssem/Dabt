# تركيب BACKGROUNDS R02: تكبير للعرض فقط، ثم webp
import cv2,numpy as np,glob
D='/home/claude/work/dl4/';L='/home/claude/dabt/classic/lab/'
def up(k,t,w,h):
    i=cv2.imread(glob.glob(D+f'*R02_{k}/ART/{k}_{t}.png')[0]);
    if k=='box': # رفع الوعاء والخريطة 45 بكسل من الأصل بحذف شريط خشب فارغ تحت حافة الطاولة
        c,n,b=1090,45,24; j=i.copy(); j[c:-n]=i[c+n:]; j[-n:]=cv2.flip(i[-2*n:-n],0)
        for r in range(b): w=r/b; j[c+r]=cv2.addWeighted(i[c+r],1-w,i[c+n+r],w,0)
        i=j
    o=cv2.resize(i,(w,h),interpolation=cv2.INTER_LANCZOS4);return cv2.addWeighted(o,1.25,cv2.GaussianBlur(o,(0,0),1.6),-.25,0)
q=[cv2.IMWRITE_WEBP_QUALITY,84]
for t in('day','night'):
    for k,o in(('box',['box/art/bg','meet/art/bg_lab']),('twins',['twins/art/bg','meet/art/bg']),('manor',['manor/art/bg']),('meet_garden',['meet/art/bg_garden'])):
        i=up(k,t,1240,2200)
        for p in o:cv2.imwrite(L+f'{p}_{t}.webp',i,q)
    g=up('manor_ground',t,1320,1191);a=np.full(g.shape[:2],255,np.uint8);a[:44]=np.linspace(0,255,44).astype(np.uint8)[:,None];cv2.imwrite(L+f'manor/art/ground_{t}.webp',np.dstack([g,a]),q)
