// مولّد «موعد عند الشق»: عالمان 7×5، شخصان يتحركان معًا، وصناديق تتحرك في العالمين معًا. النقلة سحبة بأي طول.
// الاستعمال: meet <ثوانٍ> <بذرة> <صناديق> <انعكاس> <أدنى> <أعلى>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define A 35
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
static int wl[2][A],nb,mir,rift,mem[2],still;static int ST[4][A];
#define MAXS (A*A*A*A*4)
static int *vis,stamp,*Q,*pr,*pm;static int dist0;
static int fc(int i,int d){return i==0?d:(d&1)?((mir&1)?4-d:d):((mir&2)?2-d:d);}
typedef struct{int w[2],b[2],k;}S;
static int enc(S*s){int b0=s->b[0],b1=s->b[1];if(nb==2&&b0>b1){int t=b0;b0=b1;b1=t;}return (((s->w[0]*A+s->w[1])*A+(nb>0?b0:0))*A+(nb>1?b1:0))*4+s->k;}
static S dec(int c){S s;s.k=c&3;c>>=2;s.b[1]=c%A;c/=A;s.b[0]=c%A;c/=A;s.w[1]=c%A;s.w[0]=c/A;return s;}
static int boxat(S*s,int c){for(int i=0;i<nb;i++)if(s->b[i]==c)return i;return -1;}
static int step(S*s,int d,int*pushed){int t[2],bx[2]={-1,-1},to[2]={-1,-1},ok[2];
 for(int i=0;i<2;i++){t[i]=ST[fc(i,d)][s->w[i]];ok[i]=t[i]>=0&&!wl[i][t[i]];if(!ok[i])continue;bx[i]=boxat(s,t[i]);if(bx[i]>=0){int c=ST[fc(i,d)][t[i]];if(still||c<0||wl[0][c]||wl[1][c]||boxat(s,c)>=0||s->w[0]==c||s->w[1]==c||c==rift||c==mem[0]||c==mem[1])ok[i]=0;else to[i]=c;}}
 if(ok[0]&&ok[1]&&bx[0]>=0&&bx[0]==bx[1]&&to[0]!=to[1])ok[0]=ok[1]=0;
 if(ok[0]&&ok[1]&&bx[0]>=0&&bx[1]>=0&&bx[0]!=bx[1]&&to[0]==to[1])ok[0]=ok[1]=0;
 for(int i=0;i<2;i++)if(ok[i]&&bx[i]>=0&&ok[1-i]&&t[1-i]==to[i])ok[1-i]=0;
 int ch=0;for(int i=0;i<2;i++)if(ok[i]){s->w[i]=t[i];ch=1;if(bx[i]>=0){s->b[bx[i]]=to[i];if(pushed)(*pushed)++;}if(t[i]==mem[i])s->k|=1<<i;}return ch;}
static int won(S*s){return s->k==3&&s->w[0]==rift&&s->w[1]==rift;}
static int endc,seen;static int solve(S s0,int cap){stamp++;int h=0,t=0,c=enc(&s0);vis[c]=stamp;Q[t]=c;pr[t]=-1;pm[t]=0;t++;static int D[MAXS];D[0]=0;while(h<t){S a=dec(Q[h]);for(int d=0;d<4;d++){S b=a;for(int n=1;n<8;n++){if(!step(&b,d,0))break;int e=enc(&b);if(vis[e]==stamp)continue;vis[e]=stamp;Q[t]=e;pr[t]=h;pm[t]=d*8+n;D[t]=D[h]+1;if(won(&b)){endc=t;seen=t;return D[t];}t++;if(t>cap)return -2;}}h++;}seen=t;return -1;}
int main(int c,char**v){int secs=atoi(v[1]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);nb=atoi(v[3]);mir=atoi(v[4]);int lo=atoi(v[5]),hi=atoi(v[6]);
 vis=calloc(MAXS,4);Q=malloc(MAXS*4);pr=malloc(MAXS*4);pm=malloc(MAXS*4);int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++)for(int p=0;p<A;p++){int x=p%7+DX[d],y=p/7+DY[d];ST[d][p]=x<0||y<0||x>6||y>4?-1:y*7+x;}
 time_t T=time(0);while(time(0)-T<secs){memset(wl,0,sizeof wl);for(int r=0;r<2;r++){int n=5+rnd()%4;while(n--)wl[r][rnd()%A]=1;}
  int F[A],n=0;for(int i=0;i<A;i++)if(!wl[0][i]&&!wl[1][i])F[n++]=i;for(int i=n-1;i>0;i--){int j=rnd()%(i+1),t=F[i];F[i]=F[j];F[j]=t;}if(n<12)continue;S s={{F[0],F[1]},{F[2],F[3]},0};rift=F[4];mem[0]=F[5];mem[1]=F[6];if(nb<2)s.b[1]=0;int bad=0;for(int i=0;i<nb;i++){int x=s.b[i]%7,y=s.b[i]/7;if(x==0||x==6||y==0||y==4)bad=1;}if(bad)continue;
  still=0;int d=solve(s,160000);if(d<lo||d>hi)continue;int sn=seen,m[64],k=0;for(int q=endc;pr[q]>=0;q=pr[q])m[k++]=pm[q];int push=0,used[2]={0,0};S z=s;int free=0,forced=0;for(int i=k-1;i>=0;i--){int dd=m[i]>>3,nn=m[i]&7;int o=0;for(int e=0;e<4;e++){S y=z;if(step(&y,e,0)&&!(i<k-1&&(e+2)%4==(m[i+1]>>3)))o++;}if(o<=1)forced++;while(nn--){S y=z;step(&z,dd,&push);for(int b=0;b<nb;b++)if(y.b[b]!=z.b[b])used[b]=1;}}
  if(push<nb*2+1)continue;int all=1;for(int b=0;b<nb;b++)all&=used[b];if(!all||forced*4>k)continue;still=1;int ds=solve(s,900000);still=0;if(ds>0&&ds<d+4)continue;
  // كل السكون: يحتاج كلاهما ذكراه فعلًا
  printf("{\"par\":%d,\"mirror\":%d,\"walls\":[[",d,mir);for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(wl[r][i])printf(f++?",%d":"%d",i);printf(r?"]]":"],[");}printf(",\"at\":[%d,%d],\"box\":[",s.w[0],s.w[1]);for(int b=0;b<nb;b++)printf(b?",%d":"%d",s.b[b]);printf("],\"mem\":[%d,%d],\"rift\":%d,\"sol\":[",mem[0],mem[1],rift);for(int i=k-1;i>=0;i--)printf("[%d,%d]%s",m[i]>>3,m[i]&7,i?",":"");printf("],\"_\":[%d,%d,%d,%d]}\n",sn,push,forced,ds);fflush(stdout);}
}
