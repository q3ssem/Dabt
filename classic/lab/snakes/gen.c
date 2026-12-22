// الأفاعي النحاسية: المولّد. gcc -O3 -march=native gen.c -o gen ؛ ./gen ثوان بذرة جحر(0/1) ثقيلة(0/1/2) أقل أعلى أفاعٍ
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
typedef uint64_t u64; typedef unsigned __int128 K; static u64 S; static u64 rnd(){S^=S<<13;S^=S>>7;S^=S<<17;return S*2685821657736338717ull;} static int ri(int n){return (rnd()>>33)%n;}
static int w,h,N,n,L[6],heavy,ha=-1,hb=-1; static u64 WM; static signed char NB[64][4];
#define CAP 700000
#define HS (1<<21)
static K Q[CAP+99]; static int D[CAP+99],P[CAP+99],HV[HS],used[CAP+99],qn; 
static u64 hashk(K k){u64 a=(u64)k,b=(u64)(k>>64);a^=b*0x9E3779B97F4A7C15ull;a^=a>>31;a*=0xBF58476D1CE4E5B9ull;a^=a>>29;return a*0x94D049BB133111EBull;}
static int put(K k,int d,int p){ unsigned z=hashk(k)>>43; while(HV[z]){if(Q[HV[z]-1]==k)return -1;z=(z+1)&(HS-1);} HV[z]=qn+1;used[qn]=z;Q[qn]=k;D[qn]=d;P[qn]=p;return qn++; }
typedef unsigned char St[6][6]; static K enc(St s){K k=0;for(int i=0;i<n;i++)for(int j=0;j<L[i];j++)k=k<<6|s[i][j];return k;} static void dec(K k,St s){for(int i=n-1;i>=0;i--)for(int j=L[i]-1;j>=0;j--){s[i][j]=k&63;k>>=6;}}
static u64 occ(St s){u64 o=0;for(int i=0;i<n;i++)for(int j=0;j<L[i];j++)o|=1ull<<s[i][j];return o;}
static void pull(unsigned char*a,int l,int e,int p){ if(e){memmove(a,a+1,l-1);a[l-1]=p;}else{memmove(a+1,a,l-1);a[0]=p;} }
static u64 mask(unsigned char*a,int l){u64 o=0;for(int j=0;j<l;j++)o|=1ull<<a[j];return o;}
static u64 G[6]; static int won(St s){for(int i=0;i<n;i++)if(mask(s[i],L[i])!=G[i])return 0;return 1;}
static int bfs(St s0,int goal){ for(int i=0;i<qn;i++)HV[used[i]]=0; qn=0; put(enc(s0),0,-1); for(int x=0;x<qn;x++){ St s;dec(Q[x],s); if(goal&&won(s))return x; if(qn>=CAP)return -2; u64 all=occ(s)|WM;
  for(int i=0;i<n;i++){ u64 rest=all&~mask(s[i],L[i]); for(int e=0;e<((heavy>>i&1)?1:2);e++){ static unsigned char q[4096][6]; static u64 sk[4096]; int c=1; memcpy(q[0],s[i],6); u64 k0=0;for(int j=0;j<L[i];j++)k0=k0<<6|s[i][j];sk[0]=k0;
    for(int y=0;y<c;y++){ int tip=e?q[y][L[i]-1]:q[y][0]; u64 b=rest|mask(q[y],L[i]); for(int d=0;d<4;d++){int p=NB[tip][d]; if(p<0||(b>>p&1))continue; int o=p==ha?hb:p==hb?ha:-1; if(o>=0&&(b>>o&1))continue; unsigned char a[6];memcpy(a,q[y],6);pull(a,L[i],e,p);if(o>=0)pull(a,L[i],e,o); u64 k=0;for(int j=0;j<L[i];j++)k=k<<6|a[j]; int f=0;for(int z=0;z<c;z++)if(sk[z]==k){f=1;break;} if(f||c>=4095)continue; memcpy(q[c],a,6);sk[c++]=k; St t;memcpy(t,s,sizeof t);memcpy(t[i],a,6); if(qn<CAP)put(enc(t),D[x]+1,x);} } } } } return -1; }
typedef struct{u64 h;int d,x;}F; static F ft[HS]; static int fu[CAP],fn;
int main(int c,char**v){ int secs=atoi(v[1]);S=atoi(v[2])*7919ull+4242;for(int i=0;i<20;i++)rnd();int useH=atoi(v[3]),useV=atoi(v[4]),lo=atoi(v[5]),hi=atoi(v[6]),ns=atoi(v[7]);time_t end=time(0)+secs;long tries=0,ok=0;
 while(time(0)<end){ tries++; w=5+ri(2);h=6+ri(2);N=w*h;n=ns; for(int p=0;p<N;p++){int x=p%w,y=p/w;NB[p][0]=y?p-w:-1;NB[p][1]=x<w-1?p+1:-1;NB[p][2]=y<h-1?p+w:-1;NB[p][3]=x?p-1:-1;} int tot=0;for(int i=0;i<n;i++){L[i]=(n>4?3:n>3?3+ri(3):4+ri(2));tot+=L[i];} if(n>4)for(int z=0;z<n&&tot<19;z++){L[z]++;tot++;} if(tot>21)continue;
  int freec=tot+6+ri(5); int nw=N-freec; if(nw<6||nw>15)continue; WM=0;for(int i=0;i<nw;){int p=ri(N);if(!(WM>>p&1)){WM|=1ull<<p;i++;}} ha=hb=-1; u64 o=WM; if(useH){do ha=ri(N);while(o>>ha&1);do hb=ri(N);while((o>>hb&1)||hb==ha||abs(ha%w-hb%w)+abs(ha/w-hb/w)<3);o|=1ull<<ha|1ull<<hb;} heavy=0;while(__builtin_popcount(heavy)<useV)heavy|=1<<ri(n);
  St s0;memset(s0,0,sizeof s0);int good=1;for(int i=0;i<n&&good;i++){int f=0;for(int t=0;t<40&&!f;t++){int l=0,p=ri(N);if(o>>p&1)continue;u64 m=o;s0[i][l++]=p;m|=1ull<<p;while(l<L[i]){int q[4],k=0;for(int d=0;d<4;d++)if(NB[p][d]>=0&&!(m>>NB[p][d]&1))q[k++]=NB[p][d];if(!k)break;p=q[ri(k)];s0[i][l++]=p;m|=1ull<<p;}if(l==L[i]){f=1;o=m;}}good=f;} if(!good)continue;
  if(bfs(s0,0)==-2)continue; if(qn<1500)continue; int all=qn;
  for(int i=0;i<fn;i++)ft[fu[i]].h=0;fn=0;int best=-1; u64 m0[6];for(int i=0;i<n;i++)m0[i]=mask(s0[i],L[i]); u64 HM=ha>=0?1ull<<ha|1ull<<hb:0;
  for(int x=0;x<qn;x++){St s;dec(Q[x],s);u64 H=1469598103934665603ull;int bad=0;for(int i=0;i<n;i++){u64 m=mask(s[i],L[i]);if(m==m0[i]||(m&HM))bad=1;H=(H^m)*0x9E3779B97F4A7C15ull;H^=H>>32;} H|=1;unsigned z=H>>43;while(ft[z].h&&ft[z].h!=H)z=(z+1)&(HS-1);if(ft[z].h)continue;ft[z].h=H;fu[fn++]=z;if(!bad&&D[x]<=hi)best=x;} if(best<0||D[best]<lo)continue; {int k=0,cnt=0,dd=D[best];for(int x=best;x>=0&&D[x]==dd&&cnt<1;x--)cnt++;(void)k;}
  St g;dec(Q[best],g);for(int i=0;i<n;i++)G[i]=mask(g[i],L[i]); int par=D[best]; int e=bfs(s0,1); if(e<0||D[e]!=par)continue; static K path[99];int k=par;for(int x=e;x>=0;x=P[x])path[k--]=Q[x]; int cnt[6]={0},hu=0,sw=0,lasti=-1; for(int i=1;i<=par;i++){St a,b;dec(path[i-1],a);dec(path[i],b);for(int j=0;j<n;j++)if(memcmp(a[j],b[j],L[j])){cnt[j]++;if(j!=lasti)sw++;lasti=j;}} int mn=99;for(int i=0;i<n;i++)if(cnt[i]<mn)mn=cnt[i]; if(mn<2)continue;
  int gh=0; if(useH){int a=ha,b=hb;u64 wm=WM;ha=hb=-1;WM|=1ull<<a|1ull<<b;int z=bfs(s0,1);int alt=z>=0?D[z]:-1;ha=a;hb=b;WM=wm;if(alt>=0&&alt<par+2)continue;gh=alt<0?99:alt-par;} int gv=0; if(useV){int hv=heavy;heavy=0;int z=bfs(s0,1);heavy=hv;if(z<0)continue;gv=par-D[z];if(gv<2)continue;}
  ok++; double q=par+mn*1.2+sw*.3+n; printf("{\"q\":%.2f,\"states\":%d,\"gh\":%d,\"gv\":%d,\"par\":%d,\"w\":%d,\"h\":%d,\"walls\":[",q,all,gh,gv,par,w,h);int f=0;for(int i=0;i<N;i++)if(WM>>i&1)printf(f++?",%d":"%d",i);printf("],\"at\":[");for(int i=0;i<n;i++){printf(i?",[":"[");for(int j=0;j<L[i];j++)printf(j?",%d":"%d",s0[i][j]);printf("]");}printf("],\"goal\":[");for(int i=0;i<n;i++){printf(i?",[":"[");for(int j=0;j<L[i];j++)printf(j?",%d":"%d",g[i][j]);printf("]");}printf("]");if(useH)printf(",\"hole\":[%d,%d]",ha,hb);if(useV){printf(",\"heavy\":[");f=0;for(int i=0;i<n;i++)if(heavy>>i&1)printf(f++?",%d":"%d",i);printf("]");}printf("}\n");fflush(stdout); }
 fprintf(stderr,"h%d v%d n%d tries %ld ok %ld\n",useH,useV,ns,tries,ok); }
