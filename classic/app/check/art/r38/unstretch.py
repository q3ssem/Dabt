# لوحات مُطّ جانباها ليبلغ العرض 1400: يعيد كل جانب إلى عرضه الحقيقي، ثم يقص اللوحة بنسبتها. لا رسم جديد.
# python3 check/art/r38/unstretch.py <مجلد الوارد> <مجلد الخارج>
import sys;from PIL import Image
I,O=sys.argv[1:3]
# الرمز: (نهاية الجانب الأيسر، نسبته، بداية الجانب الأيمن، نسبته، بداية القص من الأعلى)
FIX={'C02_A3':(145,.27,1245,.25,0),'C02_B1':(285,.45,1220,.23,70),'C02_B2':(172,.22,1115,.35,30),'C03_A2':(204,.44,1200,.7,60),'C05_A2':(160,.7,1212,.42,60),'C06_B2':(185,.43,1225,.27,0)}
def fix(im,l,a,r,b,y0):
    W,H=im.size;L=round(l*a);R=round((W-r)*b);w=L+r-l+R;out=Image.new('RGB',(w,H))
    out.paste(im.crop((0,0,l,H)).resize((L,H),Image.LANCZOS),(0,0));out.paste(im.crop((l,0,r,H)),(L,0));out.paste(im.crop((r,0,W,H)).resize((R,H),Image.LANCZOS),(L+r-l,0))
    h=round(w*1.5);return out.crop((0,y0,w,y0+h)).resize((1400,2100),Image.LANCZOS),(L-l,y0,1400/w)
if __name__=='__main__':
    for k,v in FIX.items():
        o,t=fix(Image.open(f'{I}/{k}.png').convert('RGB'),*v);o.save(f'{O}/{k}.png');print(k,'إزاحة س',t[0],'إزاحة ص',-t[1],'تكبير %.3f'%t[2])
