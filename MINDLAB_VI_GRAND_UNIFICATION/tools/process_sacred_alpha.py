"""Technical processing only (no redraw) of verified SACRED ALPHA candidates.
Runtime skin images: trim to alpha bbox (+4% margin), longest side 128px, WebP q86 (alpha kept).
Prepared-but-unbound (A-04/A-05/A-06): ruler cropped to its frame + RGBA + 1024w; channel 1024w; icons 1024 PNG + 256 WebP.
Usage: python3 -I process_sacred_alpha.py <extract_root> <repo_root>"""
import sys,json,hashlib,pathlib
from PIL import Image
E=pathlib.Path(sys.argv[1]);R=pathlib.Path(sys.argv[2])
sha=lambda p:hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
SKIN={'ml10_12/support':'B04_R01/ACCEPTED_CANDIDATE/new/ml10_12/ml10_12_support_R02.png','ml10_12/record_carrier':'B04_R01/ACCEPTED_CANDIDATE/new/ml10_12/ml10_12_record_carrier_R02.png','ml10_12/archive_record':'B04_R01/ACCEPTED_CANDIDATE/new/ml10_12/ml10_12_archive_record_R01.png',
 'ml10_19/pulley':'B06_R01/ACCEPTED_CANDIDATE/new/ml10_19/ml10_19_pulley_R02.png','ml10_19/counterweight':'B06_R01/ACCEPTED_CANDIDATE/new/ml10_19/ml10_19_counterweight_R02.png','ml10_19/crate':'B06_R01/ACCEPTED_CANDIDATE/new/ml10_19/ml10_19_crate_R02.png',
 'ml10_20/read_stamp':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_20/ml10_20_read_stamp_R02.png','ml10_20/verify_stamp':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_20/ml10_20_verify_stamp_R01.png','ml10_20/blocked_slot':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_20/ml10_20_blocked_slot_R01.png',
 'ml10_22/source_vessel':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_22/ml10_22_source_vessel_R01.png','ml10_22/basin':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_22/ml10_22_basin_R01.png','ml10_22/measure':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_22/ml10_22_measure_R01.png',
 'ml10_20/document':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_20/ml10_20_document_R01.png','ml10_21/lantern':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_21/ml10_21_lantern_R01.png','ml10_21/closed_marker':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_21/ml10_21_closed_marker_R02.png','ml10_21/safe_marker':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_21/ml10_21_safe_marker_R02.png','ml10_21/witness_marker':'B07_R01/ACCEPTED_CANDIDATE/new/ml10_21/ml10_21_witness_marker_R02.png',
 'ml10_21/tile':'B07_R01/ACCEPTED_CANDIDATE/prior/ml10_21/ml10_21_tile_original.jpg','ml10_20/board_base':'B07_R01/ACCEPTED_CANDIDATE/prior/ml10_20/ml10_20_board_base_original.jpg'}
RESERVED={'ml10_12/support','ml10_19/pulley','ml10_19/crate','ml10_19/counterweight'}
SIZE={'ml10_20/board_base':720,'ml10_20/document':256,'ml10_22/basin':192,'ml10_22/source_vessel':160,'ml10_22/measure':160}
out=[]
def trim(im,m=0.04):
    a=im.split()[3].point(lambda v:255 if v>24 else 0);b=a.getbbox();w,h=im.size;dx,dy=int((b[2]-b[0])*m),int((b[3]-b[1])*m)
    return im.crop((max(0,b[0]-dx),max(0,b[1]-dy),min(w,b[2]+dx),min(h,b[3]+dy)))
for aid,src in SKIN.items():
    p=E/('SACRED_ALPHA_'+src);im=trim(Image.open(p).convert('RGBA'));n=SIZE.get(aid,128);im.thumbnail((n,n),Image.LANCZOS)
    res=aid in RESERVED;o=(R/'ATHRAN_SOURCE/SACRED_ALPHA_PROCESSED/reserved' if res else R/'ATHRAN/regenesis/art/sacred_alpha')/(aid+'.webp');o.parent.mkdir(parents=True,exist_ok=True);im.save(o,'WEBP',quality=86,method=6)
    out.append({'asset_id':aid,'use':'prepared, reserved: its station (19) or control (12 support mode) has no drawn piece yet' if res else 'runtime (production view)','source':'SACRED_ALPHA_'+src,'source_sha256':sha(p),'output':str(o.relative_to(R)),'output_sha256':sha(o),'output_size':im.size,'bytes':o.stat().st_size,'processing':f'alpha-bbox trim +4%, Lanczos to {SIZE.get(aid,128)}px, WebP q86'})
P=R/'ATHRAN_SOURCE/SACRED_ALPHA_PROCESSED';P.mkdir(parents=True,exist_ok=True)
# A-04 ruler: crop to the painted frame (non-background), add alpha channel, 1024 wide
p=E/'SACRED_ALPHA_B03_R01/NEEDS_REFINEMENT/new/ml10_07/ml10_07_resource_ruler_R02.png';im=Image.open(p).convert('RGB')
import numpy as np
a=np.asarray(im).astype(int);bg=a[2,2];d=np.abs(a-bg).sum(2)>40;ys,xs=np.where(d);box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
r=im.crop(box).convert('RGBA');r=r.resize((1024,round(1024*r.height/r.width)),Image.LANCZOS)
o=P/'ml10_07_resource_ruler_1024.webp';r.save(o,'WEBP',quality=88,method=6);o2=o
out.append({'asset_id':'ml10_07/resource_ruler','use':'prepared, not bound (no slot in the locked 07 view)','source':str(p.relative_to(E)),'source_sha256':sha(p),'crop_box':[int(x) for x in box],'output':[str(o.relative_to(R)),str(o2.relative_to(R))],'output_sha256':[sha(o),sha(o2)],'output_size':r.size,'processing':'crop to frame, RGBA, Lanczos 1024w'})
p=E/'SACRED_ALPHA_B04_R01/NEEDS_REFINEMENT/new/ml10_11/ml10_11_channel_R02.png';c=Image.open(p).convert('RGBA');c=c.resize((1024,round(1024*c.height/c.width)),Image.LANCZOS)
o=P/'ml10_11_channel_1024.webp';c.save(o,'WEBP',quality=88,method=6)
out.append({'asset_id':'ml10_11/channel','use':'prepared, not bound (no slot in the locked 11 view)','source':str(p.relative_to(E)),'source_sha256':sha(p),'output':str(o.relative_to(R)),'output_sha256':sha(o),'output_size':c.size,'processing':'Lanczos 1024w, alpha kept'})
for n,f in [('19','B06_R01/NEEDS_REFINEMENT/new/ml10_19/ml10_19_icon_R01.png'),('20','B07_R01/NEEDS_REFINEMENT/new/ml10_20/ml10_20_icon_R01.png'),('21','B07_R01/NEEDS_REFINEMENT/new/ml10_21/ml10_21_icon_R02.png'),('22','B07_R01/NEEDS_REFINEMENT/new/ml10_22/ml10_22_icon_R02.png')]:
    p=E/('SACRED_ALPHA_'+f);im=Image.open(p).convert('RGBA');big=im.resize((1024,1024),Image.LANCZOS);small=im.resize((256,256),Image.LANCZOS)
    o1=P/f'ml10_{n}_icon_1024.webp';o2=P/f'ml10_{n}_icon_256.webp';big.save(o1,'WEBP',quality=90,method=6);small.save(o2,'WEBP',quality=88,method=6)
    out.append({'asset_id':f'ml10_{n}/icon','use':'prepared, not bound (D-05 icon system)','source':'SACRED_ALPHA_'+f,'source_sha256':sha(p),'output':[str(o1.relative_to(R)),str(o2.relative_to(R))],'output_sha256':[sha(o1),sha(o2)],'processing':'Lanczos 1254->1024 WebP q90 and 256 WebP (1024 PNG reproducible with this script)'})
(R/'MINDLAB_VI_GRAND_UNIFICATION/SACRED_ALPHA_PROCESSING.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
print(len(out),sum(o.get('bytes',0) for o in out))
