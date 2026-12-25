// غرف مفروشة لفصلي time وhome، كما في rooms.mjs لكن أسرع. rooms <time|home> <ثوانٍ> <بذرة> <أقل> <أكثر>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define A 35
typedef unsigned long long u64; static u64 rs; static int rn(int n){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (rs>>20)%n;}
static int ST[4][A],wl[2][A]; static int inner(int c){return c%7>0&&c%7<6&&c>6&&c<28;}
static int cnt; static int put(int*w,int n,const int*c,int k){if(cnt+k>n)return 0;for(int i=0;i<k;i++){if(w[c[i]])return 0;for(int d=0;d<4;d++){int t=ST[d][c[i]];if(t>=0&&w[t])return 0;}}for(int i=0;i<k;i++)w[c[i]]=1;cnt+=k;return 1;}
static char PL[8000][40];static int np;static void pool(const char*f){FILE*h=fopen(f,"r");while(np<8000&&fscanf(h,"%39s",PL[np])==1)np++;fclose(h);}static void room(int*w){int k=rn(np);for(int i=0;i<A;i++)w[i]=PL[k][i]=='1';}
typedef struct{signed char w[2],b[3],t[2],k;}S; static int home,rift,mem[2],hide[2],gate[2],when[2],goal[3];
static int step(S*s,int d){int t[2];S o=*s;
 if(!home){int mv=0;for(int r=0;r<2;r++){int c=ST[d][o.w[r]],v=o.t[1-r];if(c<0||wl[r][c]||(c==gate[r]&&v!=when[r]&&v!=(when[r]+1)%6))continue;s->w[r]=c;s->t[r]=(o.t[r]+1)%6;mv=1;}for(int r=0;r<2;r++)if(s->w[r]==mem[r])s->k|=1<<r;for(int r=0;r<2;r++)if(s->w[r]==hide[r]&&s->k>>(1-r)&1)s->k|=4<<r;return mv;}
 int ok[2],hit[2];int g=gate[0];for(int r=0;r<2;r++){int c=t[r]=ST[d][o.w[r]];ok[r]=c>=0&&!wl[r][c]&&c!=g;hit[r]=-1;if(ok[r])for(int i=2;i>=0;i--)if(o.b[i]==c||(i==0&&o.b[0]+1==c))hit[r]=i;}int open=o.b[0]==goal[0]&&o.b[1]==goal[1];
 for(int r=0;r<2;r++){int i=hit[r];if(i<0||s->b[i]!=o.b[i])continue;if(i==0&&hit[1-r]!=0)continue;int fr=1;for(int z=0;z<(i==0?2:1)&&fr;z++){int c=ST[d][o.b[i]+z];if(c<0||wl[0][c]||wl[1][c]||c==o.w[0]||c==o.w[1]||(c==g&&!(i==2&&open)))fr=0;for(int j=0;j<3&&fr;j++)if(j!=i&&(s->b[j]==c||(j==0&&s->b[0]+1==c)))fr=0;}if(fr)s->b[i]=ST[d][o.b[i]];}
 for(int r=0;r<2;r++)if(ok[r]&&t[r]!=s->b[0]&&t[r]!=s->b[0]+1&&t[r]!=s->b[1]&&t[r]!=s->b[2])s->w[r]=t[r];return s->w[0]!=o.w[0]||s->w[1]!=o.w[1];}
static int won(S*s){return home?s->b[0]==goal[0]&&s->b[1]==goal[1]&&s->b[2]==goal[2]:s->k==15&&s->w[0]==rift&&s->w[1]==rift&&(s->t[0]-s->t[1]+6)%6==1;}
#define CAP 700000
#define HB (1<<21)
static S Q[CAP];static u64 KY[CAP];static int pr[CAP],pm[CAP],D[CAP],ht[HB],used[CAP],nu,endc;
static u64 enc(S*s){u64 k=s->w[0]*A+s->w[1];return home?((k*A+s->b[0])*A+s->b[1])*A+s->b[2]:((k*6+s->t[0])*6+s->t[1])*16+s->k;}
static int add(S*s){u64 k=enc(s),h=(k*0x9E3779B97F4A7C15ULL)>>43;while(ht[h]>=0){if(KY[ht[h]]==k)return 0;h=(h+1)&(HB-1);}ht[h]=nu;used[nu]=h;KY[nu]=k;Q[nu++]=*s;return 1;}
static int solve(S s0,int hi,int cap){for(int i=0;i<nu;i++)ht[used[i]]=-1;nu=0;add(&s0);pr[0]=-1;D[0]=0;for(int h=0;h<nu;h++){if(D[h]>=hi)return -1;for(int d=0;d<4;d++){S b=Q[h];for(int n=1;n<9;n++){if(!step(&b,d))break;if(nu>=cap)return -2;if(!add(&b))continue;pr[nu-1]=h;pm[nu-1]=d*16+n;D[nu-1]=D[h]+1;if(won(&b)){endc=nu-1;return D[nu-1];}}}}return -1;}
static int free1(int r,char*u){for(int t=0;t<200;t++){int c=rn(A);if(!wl[r][c]&&!u[c]){u[c]=1;return c;}}return -1;}
static int dist(int a,int b){return abs(a%7-b%7)+abs(a/7-b/7);}
static void lst(const char*n,int*a,int k){printf(",\"%s\":[",n);for(int i=0;i<k;i++)printf(i?",%d":"%d",a[i]);printf("]");}
int main(int c,char**v){home=v[1][0]=='h';pool(v[6]);int gt=c>7?atoi(v[7]):0;int secs=atoi(v[2]);rs=88172645463325252ULL^((u64)atoi(v[3])*0x9E3779B97F4A7C15ULL);int lo=atoi(v[4]),hi=atoi(v[5]),DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};memset(ht,-1,sizeof ht);for(int d=0;d<4;d++)for(int p=0;p<A;p++){int x=p%7+DX[d],y=p/7+DY[d];ST[d][p]=x<0||y<0||x>6||y>4?-1:y*7+x;}
 if(!home){ // تحسين متدرج: نغيّر شيئًا واحدًا ونبقي ما يزيد الصعوبة
  typedef struct{int w[2][A],at[2],m[2],h[2],g[2],n[2],r;}G;G cur,nx;int have=-1,stale=0;double top=-99;time_t T=time(0);while(time(0)-T<secs){int fr=have<0||stale>2500;if(fr){room(cur.w[0]);room(cur.w[1]);cur.r=rn(A);for(int r=0;r<2;r++){cur.at[r]=rn(A);cur.m[r]=rn(A);cur.h[r]=rn(A);cur.g[r]=rn(A);cur.n[r]=rn(6);}have=-1;stale=0;}nx=cur;if(!fr)for(int z=1+rn(2);z--;){int r=rn(2);switch(rn(8)){case 0:room(nx.w[r]);break;case 1:nx.at[r]=rn(A);break;case 2:nx.m[r]=rn(A);break;case 3:nx.h[r]=rn(A);break;case 4:case 5:nx.g[r]=rn(A);break;case 6:nx.n[r]=rn(6);break;case 7:nx.r=rn(A);}}
   int bad=!((nx.r>15&&nx.r<19)||(nx.r>22&&nx.r<26));for(int r=0;r<2;r++){int q[5]={nx.r,nx.at[r],nx.m[r],nx.h[r],nx.g[r]};for(int i=0;i<5;i++){if(nx.w[r][q[i]])bad=1;for(int j=0;j<i;j++)if(q[i]==q[j])bad=1;}if(dist(nx.at[r],nx.m[r])<2||dist(nx.at[r],nx.h[r])<3||dist(nx.m[r],nx.h[r])<3||dist(nx.h[r],nx.r)<2)bad=1;}if(bad){if(fr)have=-1;continue;}
   memcpy(wl,nx.w,sizeof wl);rift=nx.r;S s;memset(&s,0,sizeof s);for(int r=0;r<2;r++){s.w[r]=nx.at[r];mem[r]=nx.m[r];hide[r]=nx.h[r];gate[r]=nx.g[r];when[r]=nx.n[r];}int d=solve(s,hi,CAP);if(d<1||d<have){stale++;continue;}if(d>have)stale=0;else stale++;have=d;cur=nx;if(d<lo)continue;int m[64],k=0;for(int q=endc;pr[q]>=0;q=pr[q])m[k++]=pm[q];S z=s;int via[2]={0,0},gm=99,last=0,ev=0,mid=0;for(int i=0;i<A;i++)if(inner(i))mid+=wl[0][i]+wl[1][i];for(int i=k-1;i>=0;i--){int n=m[i]&15,k0=z.k;while(n--){step(&z,m[i]>>4);for(int r=0;r<2;r++)if(z.w[r]==gate[r])via[r]=1;}if(z.k!=k0){ev++;int w=k-i;if(w-last<gm)gm=w-last;last=w;}}if(!via[0]||!via[1]||ev<4)continue;double sc=10+gm*.8-mid*1.2-abs(d*2-lo-hi)*.15;if(sc<=top)continue;top=sc;
   printf("%.1f {\"kind\":\"time\",\"par\":%d,\"walls\":[[",sc,d);for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(wl[r][i])printf(f++?",%d":"%d",i);printf(r?"]]":"],[");}lst("at",nx.at,2);lst("mem",mem,2);lst("hide",hide,2);lst("gate",gate,2);printf(",\"when\":[[%d,%d],[%d,%d]],\"rift\":%d,\"sol\":[",when[0],(when[0]+1)%6,when[1],(when[1]+1)%6,rift);for(int i=k-1;i>=0;i--)printf("[%d,%d]%s",m[i]>>4,m[i]&15,i?",":"");printf("]} %d\n",nu);fflush(stdout);}return 0;}
 time_t T=time(0);long tried=0;double best=-99;while(time(0)-T<secs){tried++;room(wl[0]);room(wl[1]);int mid=0;for(int i=0;i<A;i++)if(inner(i))mid+=wl[0][i]+wl[1][i];char u[2][A];memset(u,0,sizeof u);S s;memset(&s,0,sizeof s);
  if(!home){rift=rn(A);if(!inner(rift)||wl[0][rift]||wl[1][rift])continue;u[0][rift]=u[1][rift]=1;int bad=0;for(int r=0;r<2;r++){s.w[r]=free1(r,u[r]);gate[r]=free1(r,u[r]);mem[r]=free1(r,u[r]);hide[r]=free1(r,u[r]);when[r]=rn(6);if(dist(s.w[r],mem[r])<2||dist(s.w[r],hide[r])<3||dist(mem[r],hide[r])<3||dist(hide[r],rift)<2)bad=1;}if(bad)continue;}
  else{int g=gt;for(int r=0;r<2;r++)if(wl[r][g]||wl[r][g+7])mid=99;if(mid==99)continue;gate[0]=g;char z[A];for(int i=0;i<A;i++)z[i]=wl[0][i]||wl[1][i]||i==g||i==g+7;int q=rn(A),p=rn(A);if(q%7==6||p%7==6||z[q]||z[q+1]||z[p]||z[p+1]||dist(p,q)<3)continue;z[q]=z[q+1]=z[p]=z[p+1]=1;int a[5];for(int i=0;i<5;i++){int k;do k=rn(A);while(z[k]);z[k]=1;a[i]=k;}s.b[0]=p;s.b[1]=a[0];s.b[2]=a[1];goal[0]=q;goal[1]=a[2];goal[2]=g;s.w[0]=a[3];s.w[1]=a[4];if(p/7==0||p/7==4&&q/7!=4||!inner(a[0]))continue;}
  int d=solve(s,hi,home?300000:CAP);if(d<lo)continue;int m[64],k=0;for(int q=endc;pr[q]>=0;q=pr[q])m[k++]=pm[q];double sc=10-mid*1.2;S z=s;int via[2]={0,0},gapm=99,last=0,ev=0,push=0;for(int i=k-1;i>=0;i--){int n=m[i]&15,k0=z.k;while(n--){S y=z;step(&z,m[i]>>4);for(int r=0;r<2;r++)if(z.w[r]==gate[r]&&!home)via[r]=1;push+=memcmp(y.b,z.b,3)!=0;}if(z.k!=k0){ev++;int w=k-i;if(w-last<gapm)gapm=w-last;last=w;}}
  if(!home){if(!via[0]||!via[1]||ev<4)continue;sc+=gapm*.8;}else sc+=push*.15;sc-=abs(d*2-lo-hi)*.15;if(sc<=best)continue;best=sc;
  printf("%.1f {\"kind\":\"%s\",\"par\":%d,\"walls\":[[",sc,v[1],d);for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(wl[r][i])printf(f++?",%d":"%d",i);printf(r?"]]":"],[");}int at[2]={s.w[0],s.w[1]};lst("at",at,2);
  if(!home){lst("mem",mem,2);lst("hide",hide,2);lst("gate",gate,2);printf(",\"when\":[[%d,%d],[%d,%d]],\"rift\":%d",when[0],(when[0]+1)%6,when[1],(when[1]+1)%6,rift);}else{int b[3]={s.b[0],s.b[1],s.b[2]};lst("pieces",b,3);lst("goal",goal,3);printf(",\"gate\":%d,\"size\":[2,1,1],\"box\":2",gate[0]);}
  printf(",\"sol\":[");for(int i=k-1;i>=0;i--)printf("[%d,%d]%s",m[i]>>4,m[i]&15,i?",":"");printf("]} %d\n",nu);fflush(stdout);}
 printf("جُرّب %ld\n",tried);}
