// غرفة الفصل 10: يولد أثاثًا 5×5 ويثبت أقصر حل ببحث كامل من البداية. gcc -O3 -march=native room.c -o room && ./room <seed> <sec>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
#define N 8
#define CAP (1<<22)
typedef uint64_t u64; static uint64_t rs; static int rnd(int n){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs%n;}
// الصندوق 0، ثم المائدة والأريكة والخزانة والرف والكراسي
static const int SW[N]={1,2,3,1,2,1,1,1},SH[N]={1,2,1,2,1,2,1,1}; static int LEAF=3,FIX,FIX2;
static u64 mk[N][25]; static u64 *key; static int *par; static uint8_t (*mv)[3]; static int *ht; static u64 Q[CAP],NK[CAP]; static int hs[1<<23];
static u64 enc(const uint8_t*a,int d){u64 k=d;for(int i=0;i<N;i++)k=k<<6|a[i];return k;} static int dec(u64 k,uint8_t*a){for(int i=N-1;i>=0;i--){a[i]=k&63;k>>=6;}return k&1;}
static u64 norm(const uint8_t*a,int d){uint8_t b[N];memcpy(b,a,N);
 if(b[3]>b[5]){int t=b[3];b[3]=b[5];b[5]=t;} for(int i=6;i<8;i++)for(int j=i+1;j<8;j++)if(b[i]>b[j]){int t=b[i];b[i]=b[j];b[j]=t;} return enc(b,d);}
static int place(uint8_t*a,int box,u64 ban){u64 o=ban; for(int i=0;i<N;i++){ if(i==0&&box>=0){a[0]=box;o|=mk[0][box];continue;} int t=0;for(;t<60;t++){int c=rnd(25);if(mk[i][c]&&!(mk[i][c]&o)){a[i]=c;o|=mk[i][c];break;}} if(t==60)return 0;} return 1;}
int main(int c,char**v){rs=atoi(v[1])*7919+12345;int sec=atoi(v[2]);par=malloc(CAP*4);mv=malloc(CAP*3);time_t T=time(0);int best=0;
 for(int i=0;i<N;i++)for(int q=0;q<25;q++){mk[i][q]=0;if(q%5+SW[i]<=5&&q/5+SH[i]<=5)for(int y=0;y<SH[i];y++)for(int x=0;x<SW[i];x++)mk[i][q]|=1ull<<(q+y*5+x);}
 static uint8_t dep[CAP]; int D[4]={-5,1,5,-1};
 while(time(0)-T<sec){uint8_t g[N],a[N];FIX=rnd(3)?20+rnd(5):rnd(3);FIX2=rnd(4)*5+rnd(2)*4;if(FIX2==FIX||FIX2==LEAF+5||FIX2==LEAF)continue;u64 fx=1ull<<FIX|1ull<<FIX2;int box=LEAF+5; if(!place(g,box,fx|1ull<<LEAF)||!place(a,-1,fx)||a[0]/5<3)continue; u64 G=norm(g,1);
  memset(hs,-1,sizeof hs);int n=0;
  #define ADD(k,p,m0,m1,m2) {u64 _r=k;uint8_t _b[N];int _d=dec(_r,_b);u64 _k=norm(_b,_d);u64 h=(_k*0x9E3779B97F4A7C15ull)>>41;while(hs[h]>=0&&NK[hs[h]]!=_k)h=(h+1)&((1<<23)-1);if(hs[h]<0){hs[h]=n;Q[n]=_r;NK[n]=_k;par[n]=p;mv[n][0]=m0;mv[n][1]=m1;mv[n][2]=m2;dep[n]=p<0?0:dep[p]+1;n++;}}
  ADD(enc(a,0),-1,0,0,0) int hit=-1; 
  for(int q=0;q<n&&n<400000;q++){uint8_t b[N];int d=dec(Q[q],b);if(d&&norm(b,1)==G){hit=q;break;} u64 o=fx|(d?1ull<<LEAF:0);for(int i=0;i<N;i++)o|=mk[i][b[i]];
   if(d){if(b[0]!=box)ADD(enc(b,0),q,255,0,0)}else if(!(o>>LEAF&1))ADD(enc(b,1),q,255,0,0)
   for(int i=0;i<N;i++){u64 r=o&~mk[i][b[i]];int s0=b[i];for(int e=0;e<4;e++){int p=s0;for(int z=1;z<5;z++){int x=p%5;if((e==1&&x+SW[i]>=5)||(e==3&&x==0)||(e==0&&p<5)||(e==2&&p/5+SH[i]>=5))break;p+=D[e];if(!mk[i][p]||mk[i][p]&r)break;b[i]=p;ADD(enc(b,d),q,i,e,z)}b[i]=s0;}}}
  if(hit<0||mv[hit][0]!=0)continue; {int o=0;for(int i=0;i<N;i++)if(mk[i][a[i]]>>LEAF&1)o=1;if(!o)continue;} int L=dep[hit]; int sc=L>24?48-L:L; if(sc<=best)continue;best=sc;
  printf("%d {\"kind\":\"room\",\"box\":0,\"leaf\":%d,\"fix\":[%d,%d],\"size\":[",L,LEAF,FIX,FIX2);for(int i=0;i<N;i++)printf("%s[%d,%d]",i?",":"",SW[i],SH[i]);printf("],\"at\":[");for(int i=0;i<N;i++)printf("%s%d",i?",":"",a[i]);printf("],\"goal\":[");for(int i=0;i<N;i++)printf("%s%d",i?",":"",g[i]);printf("],\"par\":%d,\"sol\":[",L);
  int st[99],k=0;for(int q=hit;par[q]>=0;q=par[q])st[k++]=q;while(k--){int q=st[k];if(mv[q][0]==255)printf("[-1,0,0]");else printf("[%d,%d,%d]",mv[q][0],mv[q][1],mv[q][2]);if(k)printf(",");}printf("],\"seen\":%d}\n",n);fflush(stdout);}
}
