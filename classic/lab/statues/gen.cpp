// قاعة التماثيل: مولّد المراحل (قاعة 6×10، ثلاثة تماثيل أو أربعة). بحث عرضي كامل حتى عمق الهدف لكل خريطة.
// الاستعمال: SEED=1 ./gen عدد_الخرائط نوع_البوابة(0 بلا،1 أفقية،2 رأسية) عدد_التماثيل أقل_حل أعلى_حل
#include <bits/stdc++.h>
using namespace std;typedef unsigned U;const int W=6,H=10,N=60;mt19937 R(atoi(getenv("SEED")?getenv("SEED"):"5"));
int K,ST[N][4],gate=-1,eye=-1;bool wall[N];const int L[4]={1,2,1,1};U PW[4];
struct S{int a[4];int l;};
inline U id(const S&s){U r=0;for(int i=0;i<K;i++)r=r*N+s.a[i];return r*4+s.l;}
inline S un(U u){S s;s.l=u&3;u>>=2;for(int i=K-1;i>=0;i--){s.a[i]=u%N;u/=N;}return s;}
inline bool occ(const S&s,int p){for(int i=0;i<K;i++)if(s.a[i]==p)return true;return false;}
inline int tip(const S&s,int i,bool*c){int d=(s.l+2)&3,p=s.a[i];for(int k=0;k<L[i];k++){p=ST[p][d];if(p<0||wall[p]||occ(s,p))return-1;if(c&&p==eye)*c=true;}return p;}
inline bool op(const S&s){if(gate<0||occ(s,gate)||occ(s,eye))return true;bool c=false;for(int i=0;i<K&&!c;i++)tip(s,i,&c);return c;}
inline bool fr(const S&s,int p){return p>=0&&!wall[p]&&!occ(s,p)&&(p!=gate||op(s));}
int main(int c,char**v){int maps=atoi(v[1]),gt=atoi(v[2]);K=atoi(v[3]);int lo=atoi(v[4]),hi=atoi(v[5]);for(int p=0;p<N;p++)for(int d=0;d<4;d++){int x=p%W+(d==1)-(d==3),y=p/W+(d==2)-(d==0);ST[p][d]=x<0||y<0||x>=W||y>=H?-1:y*W+x;}
 U T=4;for(int i=0;i<K;i++)T*=N;vector<unsigned char>D(T);vector<U>P(T),q;
 for(int m=0;m<maps;m++){fill(wall,wall+N,false);gate=eye=-1;int k=gt?5+R()%5:9+R()%7;for(int i=0;i<k;i++)wall[R()%N]=true;
  if(gt){int o=gt==2?1:W;if(gt==2){int x=2+R()%2;for(int y=0;y<H;y++)wall[y*W+x]=true;gate=(1+R()%8)*W+x;}else{int y=3+R()%4;for(int x=0;x<W;x++)wall[y*W+x]=true;gate=y*W+1+R()%4;}wall[gate]=wall[gate-o]=wall[gate+o]=false;do eye=R()%N;while(wall[eye]||eye==gate||eye==gate-o||eye==gate+o);}
  S s;for(int i=0;i<4;i++)s.a[i]=-9;for(int i=0;i<K;i++){int p;do p=R()%N;while(wall[p]||p==gate||p==eye||occ(s,p));s.a[i]=p;}s.l=R()%4;
  fill(D.begin(),D.end(),255);q.clear();U s0=id(s);D[s0]=0;q.push_back(s0);vector<U>cand;long seen=0;
  for(size_t i=0;i<q.size();i++){U u=q[i];int d0=D[u];if(d0>hi)break;S a=un(u);
   if(d0>=lo){int t[4];bool ok=true;for(int j=0;j<K&&ok;j++){t[j]=tip(a,j,0);if(t[j]<0||t[j]==gate||t[j]==eye)ok=false;for(int z=0;z<j&&ok;z++)if(t[z]==t[j])ok=false;}
    if(ok)for(int l=0;l<4&&ok;l++)if(l!=a.l){S b;b.l=l;for(int j=0;j<K&&ok;j++){int p=t[j];for(int z=0;z<L[j];z++)if(p>=0)p=ST[p][l];if(p<0||wall[p])ok=false;b.a[j]=p;}if(!ok){ok=true;continue;}bool dup=false;for(int j=0;j<K;j++)for(int z=0;z<j;z++)if(b.a[j]==b.a[z])dup=true;if(!dup&&D[id(b)]<d0)ok=false;}
    if(ok){seen++;if(cand.size()<400)cand.push_back(u);else{size_t z=R()%seen;if(z<400)cand[z]=u;}}}
   if(d0==hi)continue;auto add=[&](const S&z){U w=id(z);if(D[w]==255){D[w]=d0+1;P[w]=u;q.push_back(w);}};
   for(int g=0;g<4;g++)if(g!=a.l){S z=a;z.l=g;add(z);}
   for(int j=0;j<K;j++)for(int d=0;d<4;d++){if(!fr(a,ST[a.a[j]][(d+2)&3]))continue;S z=a;for(;;){int e=ST[z.a[j]][d];if(!fr(z,e))break;z.a[j]=e;add(z);}}}
  double bs=-1;vector<int>bsol;S be;int bl=0;
  for(U u:cand){vector<int>sol;U x=u;int mv[4]={0,0,0,0},lamps=0,turn=0;bool cross=!gt;while(x!=s0){S b=un(x),a=un(P[x]);if(a.l!=b.l){sol.push_back(1000+b.l);lamps++;}else for(int j=0;j<K;j++)if(a.a[j]!=b.a[j]){int df=b.a[j]-a.a[j],d=df%W==0&&abs(df)>=W?(df>0?2:0):(df>0?1:3),n=d%2?abs(df):abs(df)/W;sol.push_back(j*64+d*16+n);mv[j]++;int p=a.a[j];for(int z=0;z<n;z++){p=ST[p][d];if(p==gate)cross=true;}}x=P[x];}
   int mn=99;for(int j=0;j<K;j++)mn=min(mn,mv[j]);reverse(sol.begin(),sol.end());for(size_t i=1;i<sol.size();i++)if(sol[i]<1000&&sol[i-1]<1000&&sol[i]/64!=sol[i-1]/64)turn++;
   if(mn<2||!cross||lamps<(gt?3:1))continue;double sc=sol.size()*.6+mn*2.+lamps+turn*.25;if(sc>bs){bs=sc;bsol=sol;be=un(u);bl=lamps;}}
  if(bs<0)continue;auto pr=[&](const char*n,vector<int>z){printf("\"%s\":[",n);for(size_t i=0;i<z.size();i++)printf(i?",%d":"%d",z[i]);printf("]");};vector<int>w,g;for(int i=0;i<N;i++)if(wall[i])w.push_back(i);for(int j=0;j<K;j++)g.push_back(tip(be,j,0));
  printf("%.1f {\"par\":%d,\"lamps\":%d,",bs,(int)bsol.size(),bl);pr("walls",w);printf(",\"gate\":%d,\"eye\":%d,",gate,eye);pr("at",vector<int>(s.a,s.a+K));printf(",\"lamp\":%d,",s.l);pr("goal",g);printf(",");pr("sol",bsol);printf("}\n");fflush(stdout);}}
