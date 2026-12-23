// الصدى: فادي يكرر خطوات ليان متأخرًا ثلاث خطوات. باب كل عالم يفتحه وقوف الآخر على زره. النقلة سحبة. echo <ثوانٍ> <بذرة> <أدنى> <أعلى>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define A 35
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
static int wl[2][A],rift,mem[2],gate[2],plate[2],ST[4][A],useg;
// door gate[r] في عالم r يفتحه من يقف على plate[r] في العالم الآخر
#define N (A*A*4*125)
static int vis[N],stamp,Q[N],pr[N],pm[N],D[N];
typedef struct{int w[2],k,q[3],n;}S;
static int enc(S*s){int q=0;for(int i=0;i<3;i++)q=q*5+(i<s->n?s->q[i]+1:0);return ((s->w[0]*A+s->w[1])*4+s->k)*125+q;}
static S dec(int c){S s;int q=c%125;c/=125;int a[3]={q/25,q/5%5,q%5};s.n=0;for(int i=0;i<3;i++)if(a[i])s.q[s.n++]=a[i]-1;s.k=c&3;c>>=2;s.w[1]=c%A;s.w[0]=c/A;return s;}
static int op(S*s,int r){return !useg||s->w[1-r]==plate[r];}
static int can(S*s,int r,int d){int t=ST[d][s->w[r]];if(t<0||wl[r][t])return -1;if(t==gate[r]&&!op(s,r))return -1;return t;}
static int step(S*s,int d,int*bl){int t=can(s,0,d);if(t<0)return 0;int f=-1,had=0;if(s->n==3){had=1;f=can(s,1,s->q[0]);s->q[0]=s->q[1];s->q[1]=s->q[2];s->n=2;}s->q[s->n++]=d;s->w[0]=t;if(t==mem[0])s->k|=1;if(f>=0){s->w[1]=f;if(f==mem[1])s->k|=2;}else if(had&&bl)(*bl)++;return 1;}
static int won(S*s){return s->k==3&&s->w[0]==rift&&s->w[1]==rift;}
static int endc,seen;static int solve(S s0){stamp++;int h=0,t=0,c=enc(&s0);vis[c]=stamp;Q[t]=c;pr[t]=-1;D[t]=0;t++;while(h<t){S a=dec(Q[h]);for(int d=0;d<4;d++){S b=a;for(int n=1;n<8;n++){if(!step(&b,d,0))break;int e=enc(&b);if(vis[e]==stamp)continue;vis[e]=stamp;Q[t]=e;pr[t]=h;pm[t]=d*8+n;D[t]=D[h]+1;if(won(&b)){endc=t;seen=t;return D[t];}t++;}}h++;}seen=t;return -1;}
int main(int c,char**v){int secs=atoi(v[1]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);int lo=atoi(v[3]),hi=atoi(v[4]);int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++)for(int p=0;p<A;p++){int x=p%7+DX[d],y=p/7+DY[d];ST[d][p]=x<0||y<0||x>6||y>4?-1:y*7+x;}
 time_t T=time(0);while(time(0)-T<secs){memset(wl,0,sizeof wl);for(int r=0;r<2;r++){int n=8+rnd()%5;while(n--)wl[r][rnd()%A]=1;}
  int F[2][A],n[2]={0,0};for(int r=0;r<2;r++){for(int i=0;i<A;i++)if(!wl[r][i])F[r][n[r]++]=i;for(int i=n[r]-1;i>0;i--){int j=rnd()%(i+1),t=F[r][i];F[r][i]=F[r][j];F[r][j]=t;}}
  S s={{F[0][0],F[1][0]},0,{0,0,0},0};mem[0]=F[0][1];mem[1]=F[1][1];gate[0]=F[0][2];gate[1]=F[1][2];plate[1]=F[0][3];plate[0]=F[1][3];rift=F[0][4];if(wl[1][rift]||rift==s.w[1]||rift==mem[1]||rift==gate[1]||rift==plate[0])continue;
  useg=1;int d=solve(s);if(d<lo||d>hi)continue;int sn=seen,m[64],k=0;for(int q=endc;pr[q]>=0;q=pr[q])m[k++]=pm[q];int bl=0,st=0,g[2]={0,0},pl=0;S z=s;for(int i=k-1;i>=0;i--){int dd=m[i]>>3,nn=m[i]&7;while(nn--){step(&z,dd,&bl);st++;for(int r=0;r<2;r++){if(z.w[r]==gate[r])g[r]=1;}}}
  if(!g[0]||!g[1])continue;
  // بلا أبواب يجب أن يكون أسهل بوضوح
  useg=0;int e=solve(s);useg=1;if(e<0||e>d-3)continue;
  printf("{\"par\":%d,\"walls\":[[",d);for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(wl[r][i])printf(f++?",%d":"%d",i);printf(r?"]]":"],[");}printf(",\"at\":[%d,%d],\"gate\":[%d,%d],\"plate\":[%d,%d],\"mem\":[%d,%d],\"rift\":%d,\"sol\":[",s.w[0],s.w[1],gate[0],gate[1],plate[0],plate[1],mem[0],mem[1],rift);for(int i=k-1;i>=0;i--)printf("[%d,%d]%s",m[i]>>3,m[i]&7,i?",":"");printf("],\"_\":[%d,%d,%d,%d]}\n",sn,st,bl,e);fflush(stdout);}
}
