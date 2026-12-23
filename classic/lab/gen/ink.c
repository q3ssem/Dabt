// مولّد «مكعب الحبر»: 6×9. ink <ثوانٍ> <بذرة> <نقوش> <أدنى> <أعلى> <بلاط>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define W 6
#define H 9
#define N 54
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
// t: 0 فراغ، 1 بلاط، 10+c بركة، 20+i جسر النقش i، 30+i نقش i. لون النقش i هو i+1
static int t[N],K,ST[4][N],shut,opn;static int*vis,*Q,*pr,*D,stamp;
#define SZ (N*4096*8)
// أوجه باتجاه العالم: 0 أعلى 1 أسفل 2 شمال 3 جنوب 4 شرق 5 غرب، بتّان لكل وجه
static int G(int f,int i){return f>>(2*i)&3;}
static int roll(int f,int d){static const int P[4][6]={{3,2,0,1,4,5},{5,4,2,3,0,1},{2,3,1,0,4,5},{4,5,2,3,1,0}};int o=0;for(int i=0;i<6;i++)o|=G(f,P[d][i])<<(2*i);return o;}
static int R[4][4096];static int endc,seen;
static int go(int s,int d){int m=s&7,f=s>>3&4095,p=s>>15,q=ST[d][p];if(q<0||!t[q])return -1;int c=t[q];if(c>=20&&c<30){int i=c-20;if(i==shut||(!(m>>i&1)&&!opn))return -1;}f=R[d][f];if(c>=10&&c<20)f=(f&~12)|(c-10)<<2;else if(c>=30){int i=c-30;if(!(m>>i&1)&&G(f,1)==i+1){m|=1<<i;f&=~12;}}return ((q<<12|f)<<3)|m;}
static int solve(int p){stamp++;int h=0,n=0,s=p<<15;vis[s]=stamp;Q[n]=s;pr[n]=-1;D[n]=0;n++;while(h<n){for(int d=0;d<4;d++){int e=go(Q[h],d);if(e<0||vis[e]==stamp)continue;vis[e]=stamp;Q[n]=e;pr[n]=h*4+d;D[n]=D[h]+1;if((e&7)==(1<<K)-1){endc=n;seen=n;return D[n];}n++;}h++;}seen=n;return -1;}
int main(int c,char**v){int secs=atoi(v[1]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);K=atoi(v[3]);int lo=atoi(v[4]),hi=atoi(v[5]),F=atoi(v[6]);vis=calloc(SZ*2,4);Q=malloc(SZ*4);pr=malloc(SZ*4);D=malloc(SZ*4);int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++){for(int p=0;p<N;p++){int x=p%W+DX[d],y=p/W+DY[d];ST[d][p]=x<0||y<0||x>=W||y>=H?-1:y*W+x;}for(int f=0;f<4096;f++)R[d][f]=roll(f,d);}
 time_t T=time(0);while(time(0)-T<secs){memset(t,0,sizeof t);int L[N],n=0,p=rnd()%N;t[p]=1;L[n++]=p;int g=0;while(n<F&&g++<4000){int q=ST[rnd()%4][L[rnd()%n]];if(q<0||t[q])continue;int nb=0;for(int d=0;d<4;d++){int z=ST[d][q];nb+=z>=0&&t[z];}if(nb>1&&rnd()%3)continue;t[q]=1;L[n++]=q;}if(n<F)continue;
  for(int i=n-1;i>0;i--){int j=rnd()%(i+1),x=L[i];L[i]=L[j];L[j]=x;}int z=0;for(int i=0;i<K;i++)t[L[z++]]=30+i;for(int i=0;i<K;i++)t[L[z++]]=11+i;for(int i=0;i<K-1;i++)for(int j=1+rnd()%2;j--;)t[L[z++]]=20+i;int st=L[z];
  shut=-1;opn=0;int d=solve(st);if(d<lo||d>hi)continue;int sn=seen,m[300],k=0;for(int q=endc;pr[q]>=0;q=pr[q]>>2)m[k++]=pr[q]&3;int forced=0,s=st<<15;for(int i=k-1;i>=0;i--){int o=0;for(int e=0;e<4;e++)if(go(s,e)>=0&&!(i<k-1&&(e+2)%4==m[i+1]))o++;forced+=o<=1;s=go(s,m[i]);}if(forced*10>k*4)continue;
  opn=1;int dn=solve(st);opn=0;if(d-dn<4)continue;int ok=1;for(shut=0;shut<K-1;shut++){int x=solve(st);if(x>0&&x<d+4)ok=0;}shut=-1;if(!ok)continue;
  printf("{\"par\":%d,\"p\":%d,\"hole\":[",d,st);int f=0;for(int i=0;i<N;i++)if(!t[i])printf(f++?",%d":"%d",i);printf("],\"pool\":[");f=0;for(int i=0;i<N;i++)if(t[i]>10&&t[i]<20)printf("%s[%d,%d]",f++?",":"",i,t[i]-10);printf("],\"seal\":[");for(int j=0;j<K;j++)for(int i=0;i<N;i++)if(t[i]==30+j)printf("%s%d",j?",":"",i);printf("],\"bridge\":[");f=0;for(int i=0;i<N;i++)if(t[i]>=20&&t[i]<30)printf("%s[%d,%d]",f++?",":"",i,t[i]-20);printf("],\"sol\":[");for(int i=k-1;i>=0;i--)printf("%d%s",m[i],i?",":"");printf("],\"_\":[%d,%d,%d]}\n",sn,forced,dn);fflush(stdout);}
}
