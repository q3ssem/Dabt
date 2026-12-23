// المرايا: لكل عالم شعاع، والمرآة واحدة في العالمين لكنها معكوسة. على كل شعاع أن يمر بنصف الصورة ثم يصل الشق. light <ثوانٍ> <بذرة> <أدنى>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define A 35
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
static int ST[4][A],src[2],sd[2],mi[A],gem[2],rift,wl[2][A],M;static const int SL[4]={1,0,3,2},BS[4]={3,2,1,0};
static int hitm,plen,bnc;static int beam(int s,int r){int c=src[r],d=sd[r],g=0;hitm=0;plen=0;bnc=0;for(int n=0;n<90;n++){c=ST[d][c];if(c<0||wl[r][c]||c==src[r])return 0;plen++;if(c==gem[r])g=1;if(c==rift)return g;int m=mi[c];if(m>=0){hitm|=1<<m;bnc++;d=(((s>>m)&1)^r)?SL[d]:BS[d];}}return 0;}
int main(int c,char**v){int secs=atoi(v[1]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);int lo=atoi(v[3]);int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++)for(int p=0;p<A;p++){int x=p%7+DX[d],y=p/7+DY[d];ST[d][p]=x<0||y<0||x>6||y>4?-1:y*7+x;}
 time_t T=time(0);while(time(0)-T<secs){int C[A];for(int i=0;i<A;i++)C[i]=i;for(int i=A-1;i>0;i--){int j=rnd()%(i+1),t=C[i];C[i]=C[j];C[j]=t;}M=11+rnd()%3;memset(mi,-1,sizeof mi);for(int i=0;i<M;i++)mi[C[i]]=i;int n=M;rift=C[n++];gem[0]=C[n++];gem[1]=C[n++];src[0]=C[n++];src[1]=C[n++];memset(wl,0,sizeof wl);int a=2+rnd()%3,b=2+rnd()%3;for(int i=0;i<a;i++)wl[0][C[n++]]=1;for(int i=0;i<b;i++)wl[1][C[n++]]=1;
  int bad=0;for(int r=0;r<2;r++){int x=src[r]%7,y=src[r]/7;if(x==0)sd[r]=1;else if(x==6)sd[r]=3;else if(y==0)sd[r]=2;else if(y==4)sd[r]=0;else bad=1;}if(bad)continue;
  int ns=0,sol[40],u[40],bo[40],mp[40],p0=0,p1=0;for(int s=0;s<1<<M&&ns<40;s++){int x=beam(s,0),h=hitm,l=plen,k=bnc;if(x)p0++;int y=beam(s,1);if(y)p1++;if(x&&y){sol[ns]=s;u[ns]=__builtin_popcount(h|hitm);bo[ns]=__builtin_popcount(h&hitm);mp[ns]=k<bnc?k:bnc;ns++;}}
  if(!ns||ns>12)continue;int mb=9,mu=99,mm=99;for(int i=0;i<ns;i++){if(bo[i]<mb)mb=bo[i];if(u[i]<mu)mu=u[i];if(mp[i]<mm)mm=mp[i];}if(mu<M-3||mb<3||mm<5||(double)p0/(1<<M)>.06||(double)p1/(1<<M)>.06)continue;
  int bp=0,ba=0,bz=-1;for(int q=0;q<600;q++){int at=rnd()%(1<<M),d=99;for(int i=0;i<ns;i++){int e=__builtin_popcount(sol[i]^at);if(e<d)d=e;}if(d<lo||d>M-2)continue;if(beam(at,0))continue;int z=bnc;if(beam(at,1))continue;z+=bnc;if(d*4+z>bp*4+bz){bp=d;ba=at;bz=z;}}if(!bp)continue;
  int g=0;for(int i=0;i<ns;i++)if(__builtin_popcount(sol[i]^ba)==bp)g=sol[i];
  printf("{\"par\":%d,\"src\":[[%d,%d],[%d,%d]],\"mir\":[",bp,src[0],sd[0],src[1],sd[1]);for(int i=0;i<M;i++)printf(i?",%d":"%d",C[i]);printf("],\"gem\":[%d,%d],\"rift\":%d,\"walls\":[[",gem[0],gem[1],rift);for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(wl[r][i])printf(f++?",%d":"%d",i);printf(r?"]]":"],[");}printf(",\"at\":%d,\"sol\":[",ba);int f=0;for(int i=0;i<M;i++)if((g^ba)>>i&1)printf(f++?",%d":"%d",i);printf("],\"_\":[%d,%d,%d,%d,%d,%d]}\n",ns,mb,mm,p0,p1,M);fflush(stdout);}
}
