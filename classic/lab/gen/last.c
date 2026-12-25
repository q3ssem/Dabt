// الموعد: غرفة واحدة 7×9. يتحركان معًا وفادي معكوس فوق وتحت، وكل خانة يتركانها تنهار. يفوزان إذا تجاورا ومعهما الخاتمان. last <ثوانٍ> <بذرة> <أدنى> <أعلى> [غرفة مفروشة]
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define W 7
#define H 9
#define A 63
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
static int mem[2],ST[4][A];static u64 wall;
typedef struct{u64 x;signed char w[2],k;}S;
#define CAP 400000
#define HB (1<<21)
static S Q[CAP];static int pr[CAP],pm[CAP],D[CAP];static int ht[HB];
static u64 hs(S*s){u64 h=s->x*0x9E3779B97F4A7C15ULL^((u64)(s->w[0]*A+s->w[1])*4+s->k)*0xC2B2AE3D27D4EB4FULL;h^=h>>29;h*=0xBF58476D1CE4E5B9ULL;return h^(h>>32);}
static int put(S*s,int t){u64 h=hs(s)&(HB-1);while(ht[h]>=0){S*q=&Q[ht[h]];if(q->x==s->x&&q->w[0]==s->w[0]&&q->w[1]==s->w[1]&&q->k==s->k)return 0;h=(h+1)&(HB-1);}ht[h]=t;return 1;}
static int fc(int r,int d){return r&&!(d&1)?2-d:d;}
static int step(S*s,int d){int t[2],o[2];for(int r=0;r<2;r++){t[r]=ST[fc(r,d)][s->w[r]];o[r]=t[r]>=0&&!(s->x>>t[r]&1);}
 if(o[0]&&o[1]&&t[0]==t[1])o[0]=o[1]=0;if(o[0]&&t[0]==s->w[1])o[0]=0;if(o[1]&&t[1]==s->w[0])o[1]=0;if(!o[0]&&!o[1])return 0;
 for(int r=0;r<2;r++)if(o[r]){s->x|=1ULL<<s->w[r];s->w[r]=t[r];if(t[r]==mem[r])s->k|=1<<r;}return 1;}
static int won(S*s){if(s->k!=3)return 0;int a=s->w[0],b=s->w[1];return a%W==b%W&&abs(a-b)==W||a/W==b/W&&abs(a-b)==1;}
static int endc,seen;static int solve(S s0,int cap){memset(ht,-1,sizeof ht);int h=0,t=0;Q[t]=s0;pr[t]=-1;D[t]=0;put(&s0,t);t++;while(h<t){S a=Q[h];if(D[h]>=cap)break;for(int d=0;d<4;d++){S b=a;for(int n=1;n<9;n++){if(!step(&b,d))break;if(t>=CAP-2)return -2;if(!put(&b,t)){if(won(&b))break;continue;}Q[t]=b;pr[t]=h;pm[t]=d*16+n;D[t]=D[h]+1;if(won(&b)){endc=t;seen=t;return D[t];}t++;}}h++;}seen=t;return -1;}
int main(int c,char**v){int secs=atoi(v[1]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);int lo=atoi(v[3]),hi=atoi(v[4]),room=c>5;int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++)for(int p=0;p<A;p++){int x=p%W+DX[d],y=p/W+DY[d];ST[d][p]=x<0||y<0||x>=W||y>=H?-1:y*W+x;}
 time_t T=time(0);while(time(0)-T<secs){wall=0;int mid=0;static u64 kw;static int kd=-1,ks,kc[4];int keep=room&&kd>0&&ks<3000,re=!keep||rnd()%4==0;if(!keep){kd=-1;ks=0;}if(keep&&!re)wall=kw;else if(room){int n=11+rnd()%5,k=0;for(int t=0;t<60&&k<n;t++){int p=rnd()%6,c[2],m=2;if(p==0){c[0]=rnd()%6;c[1]=c[0]+1;}else if(p==1){c[0]=56+rnd()%6;c[1]=c[0]+1;}else if(p<4){int y=rnd()%8;if(y==4)continue;c[0]=y*7+(p==2?6:0);c[1]=c[0]+7;}else if(p==4){m=1;c[0]=rnd()%9*7+rnd()%2*6;}else{if(mid>2)continue;m=1;c[0]=(1+rnd()%7)*7+1+rnd()%5;}int bad=0;for(int i=0;i<m;i++){if(wall>>c[i]&1)bad=1;for(int d=0;d<4;d++){int q=ST[d][c[i]];if(q>=0&&wall>>q&1)bad=1;}}if(bad)continue;if(p==5)mid++;for(int i=0;i<m;i++)wall|=1ULL<<c[i];k+=m;}}else{int n=9+rnd()%8;while(n--)wall|=1ULL<<(rnd()%A);}
  S s;s.x=wall;s.k=0;s.w[0]=rnd()%14;s.w[1]=49+rnd()%14;mem[0]=rnd()%35;mem[1]=28+rnd()%35;if(keep){int z=re?-1:rnd()%4;if(z!=0)s.w[0]=kc[0];if(z!=1)s.w[1]=kc[1];if(z!=2)mem[0]=kc[2];if(z!=3)mem[1]=kc[3];}mid=0;for(int i=7;i<56;i++)if(i%7>0&&i%7<6)mid+=wall>>i&1;if(mem[0]==mem[1]||(wall>>s.w[0]&1)||(wall>>s.w[1]&1)||(wall>>mem[0]&1)||(wall>>mem[1]&1)||mem[0]==s.w[0]||mem[1]==s.w[1])continue;
  int d=solve(s,hi);if(room){if(d<1||d<kd){ks++;continue;}if(d>kd)ks=0;else ks++;kd=d;kw=wall;kc[0]=s.w[0];kc[1]=s.w[1];kc[2]=mem[0];kc[3]=mem[1];}if(d<lo)continue;int sn=seen,m[64],k=0;for(int q=endc;pr[q]>=0;q=pr[q])m[k++]=pm[q];int st=0,bl=0,fo=0;S z=s;for(int i=k-1;i>=0;i--){int dd=m[i]>>4,nn=m[i]&15,o=0;for(int e=0;e<4;e++){S y=z;o+=step(&y,e);}fo+=o<=1;while(nn--){S y=z;step(&z,dd);st++;bl+=y.w[0]==z.w[0]||y.w[1]==z.w[1];}}
  printf("{\"par\":%d,\"walls\":[",d);int f=0;for(int i=0;i<A;i++)if(wall>>i&1)printf(f++?",%d":"%d",i);printf("],\"at\":[%d,%d],\"mem\":[%d,%d],\"sol\":[",s.w[0],s.w[1],mem[0],mem[1]);for(int i=k-1;i>=0;i--)printf("[%d,%d]%s",m[i]>>4,m[i]&15,i?",":"");printf("],\"_\":[%d,%d,%d,%d,%d]}\n",sn,st,bl,fo,mid);fflush(stdout);}
}
