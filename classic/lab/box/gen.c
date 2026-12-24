// الصندوق المائل: المولّد. gcc -O3 -march=native gen.c -o gen ؛ ./gen ثوان بذرة قارورة(0/1) بوابة(0/1) أقل أعلى مغناطيس(0/1)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
typedef uint64_t u64; static u64 S; static u64 rnd(){S^=S<<13;S^=S>>7;S^=S<<17;return S*2685821657736338717ull;} static int ri(int n){return (rnd()>>33)%n;}
static int wall[49],n,W[8],H[8],glass,gate,plate,mag=-1,caps; static const int DX[4]={0,1,0,-1},DY[4]={1,0,-1,0};
static int isopen(const int*at){ if(gate<0)return 1; for(int i=0;i<n;i++)for(int y=0;y<H[i];y++)for(int x=0;x<W[i];x++){int c=at[i]+y*7+x; if(c==plate||c==gate)return 1;} return 0; }
static int cov(const int*at){ int m=0; if(mag>=0)for(int i=1;i<n;i++)if(i!=glass)for(int y=0;y<H[i];y++)for(int x=0;x<W[i];x++)if(at[i]+y*7+x==mag)m|=1<<i; return m; }
static void fall(int*at,int r,int open,int*dist,int fr){ for(int i=0;i<n;i++)dist[i]=0; for(;;){ int own[49]; memset(own,-1,sizeof own); for(int i=0;i<n;i++)for(int y=0;y<H[i];y++)for(int x=0;x<W[i];x++)own[at[i]+y*7+x]=i;
  int st=cov(at)&~fr,hold[8]={0}; for(int i=0;i<n;i++)for(int y=0;y<H[i];y++)for(int x=0;x<W[i];x++){int c=at[i]+y*7+x,a=c%7+DX[r],b=c/7+DY[r],q=b*7+a; if(a<0||b<0||a>6||b>6||wall[q]||(!open&&q==gate)){st|=1<<i;}else if(own[q]>=0&&own[q]!=i)hold[i]|=1<<own[q];}
  for(int ch=1;ch;){ch=0;for(int i=0;i<n;i++)if(!(st>>i&1)&&(hold[i]&st)){st|=1<<i;ch=1;}} if(st==(1<<n)-1)return; for(int i=0;i<n;i++)if(!(st>>i&1)){at[i]+=DY[r]*7+DX[r];dist[i]++;} } }
static int fragile=1,force=-1; // force: -1 عادي، 1 مفتوحة دائمًا، 0 مغلقة دائمًا
static int turn(int*at,int r){ int d[8],fr=cov(at),open=force>=0?force:isopen(at); for(;;){ fall(at,r,open,d,fr); if(fragile&&glass>=0&&d[glass]>3)return 0; int o=force>=0?force:isopen(at),was=open; open=o; if(!o||was)break; } caps=cov(at)&~fr; return 1; }
static u64 enc(const int*at,int r){u64 k=r;for(int i=0;i<n;i++)k=k*49+at[i];return k;} static int dec(u64 k,int*at){for(int i=n-1;i>=0;i--){at[i]=k%49;k/=49;}return k;}
#define CAP 60000
#define HS 262144
static u64 Q[CAP+2],HK[HS]; static int HV[HS],D[CAP+2],P[CAP+2],qn,used[CAP+2]; static char M[CAP+2];
static int put(u64 k,int d,int p,int m){ unsigned h=(k*0x9E3779B97F4A7C15ull)>>46; while(HV[h]){if(HK[h]==k)return HV[h]-1;h=(h+1)&(HS-1);} HV[h]=qn+1;HK[h]=k;used[qn]=h;Q[qn]=k;D[qn]=d;P[qn]=p;M[qn]=m;return qn++; }
static int bfs(const int*at0,int lock){ for(int i=0;i<qn;i++)HV[used[i]]=0; qn=0; put(enc(at0,0),0,-1,0); for(int i=0;i<qn;i++){int at[8],r=dec(Q[i],at); if(lock>=0&&at[0]==lock)return i; if(qn>=CAP-2)return -2; for(int m=1;m<4;m+=2){int b[8];memcpy(b,at,sizeof b); if(turn(b,(r+m)%4))put(enc(b,(r+m)%4),D[i]+1,i,m);}} return -1; }
int main(int c,char**v){ int secs=atoi(v[1]);S=atoi(v[2])*7919ull+12345;for(int i=0;i<20;i++)rnd();int useG=atoi(v[3]),useB=atoi(v[4]),lo=atoi(v[5]),hi=atoi(v[6]),useM=c>7?atoi(v[7]):0;time_t end=time(0)+secs;long tries=0,ok=0; static const int KW[7]={1,1,2,1,2,1,2},KH[7]={1,1,1,2,1,2,2};
 while(time(0)<end){ tries++; int occ[49]={0}; memset(wall,0,sizeof wall); int nw=7+ri(8); for(int i=0;i<nw;){int p=ri(49);if(!wall[p]){wall[p]=occ[p]=1;i++;}} gate=plate=glass=mag=-1; if(useM){do mag=ri(49);while(occ[mag]);occ[mag]=1;} if(useB){do gate=ri(49);while(occ[gate]);occ[gate]=1;do plate=ri(49);while(occ[plate]);}
  n=1+2+ri(3); W[0]=H[0]=1; for(int i=1;i<n;i++){int k=ri(7);W[i]=KW[k];H[i]=KH[k];} if(useG){glass=n-1;W[glass]=H[glass]=1;} int at[8],good=1; for(int i=0;i<n&&good;i++){int t=0;for(;;){if(++t>60){good=0;break;}int p=ri(49),x=p%7,y=p/7;if(x+W[i]>7||y+H[i]>7)continue;int f=1;for(int a=0;a<H[i];a++)for(int b=0;b<W[i];b++)if(occ[p+a*7+b])f=0;if(!f)continue;for(int a=0;a<H[i];a++)for(int b=0;b<W[i];b++)occ[p+a*7+b]=1;at[i]=p;break;}} if(!good)continue;
  fragile=0;force=-1;turn(at,0);fragile=1; if(cov(at))continue; bfs(at,-1); if(qn>=CAP-2||qn<120)continue; int all=qn; int first[49];memset(first,-1,sizeof first);for(int i=0;i<qn;i++){int a[8];dec(Q[i],a);if(first[a[0]]<0)first[a[0]]=D[i];} int cand=-1; for(int t=0;t<3;t++){int b=-1;for(int q=0;q<49;q++)if(q!=gate&&q!=plate&&q!=mag&&first[q]>=lo&&first[q]<=hi&&(b<0||first[q]>first[b]))b=q; if(b<0)break; cand=b;first[b]=-1;
   int e=bfs(at,cand); int par=D[e],sol[64],k=par; for(int x=e;P[x]>=0;x=P[x])sol[--k]=M[x]; int runm=1,run=1,ch=0; for(int i=1;i<par;i++){if(sol[i]==sol[i-1]){run++;if(run>runm)runm=run;}else{run=1;ch++;}} if(runm>4)continue; int bal=ch<par-1-ch?ch:par-1-ch; if(bal*4<par)continue;
   // المفتاح وحده لا يصل بالطول نفسه
   int sn=n,sg=glass,sb=gate; int solo[8]={at[0]}; n=1;glass=-1;int fs=force;force=1;turn(solo,0);int a1=bfs(solo,cand);int alone=a1>=0?D[a1]:-1;n=sn;glass=sg;force=fs; if(alone>=0&&alone>=par-3&&alone<=par)continue; if(alone>=0)continue;
   int gg=0; if(useG){fragile=0;int z=bfs(at,cand);fragile=1; if(z<0)continue;gg=par-D[z];if(gg<2)continue;} int go=0,gc=0; if(useB){force=1;int z=bfs(at,cand);go=z>=0?D[z]:-1;force=0;z=bfs(at,cand);gc=z>=0?D[z]:-1;force=-1;if(go==par)continue;if(gc>=0&&gc<=par+1)continue;}
   int mc=0,mz=0; if(useM){int sm=mag;mag=-1;int z=bfs(at,cand);mz=z>=0?D[z]:-1;mag=sm;if(z==-2||(mz>=0&&mz<=par+1))continue; int b[8];memcpy(b,at,sizeof b);int r=0;for(int i=0;i<par;i++){r=(r+sol[i])%4;turn(b,r);if(caps)mc++;} if(mc<2)continue;}
   // حصة الأوضاع المسدودة
   bfs(at,-1); static int hd[CAP],nx[2*CAP+4],to[2*CAP+4],can[CAP],qq[CAP]; int en=0; memset(hd,-1,sizeof(int)*qn); for(int i=0;i<qn;i++){int a[8],r=dec(Q[i],a);for(int m=1;m<4;m+=2){int b[8];memcpy(b,a,sizeof b);if(turn(b,(r+m)%4)){int j=put(enc(b,(r+m)%4),0,0,0);to[en]=i;nx[en]=hd[j];hd[j]=en++;}}} int qh=0,qt=0; for(int i=0;i<qn;i++){int a[8];dec(Q[i],a);can[i]=a[0]==cand;if(can[i])qq[qt++]=i;} while(qh<qt){int j=qq[qh++];for(int x=hd[j];x>=0;x=nx[x])if(!can[to[x]]){can[to[x]]=1;qq[qt++]=to[x];}} double dead=1-(double)qt/qn; if(dead>.4)continue; (void)sb; ok++;
   double q=par+(mc>5?5:mc)*1.2+(mz<0)*3+bal*.8+(gg>8?8:gg)*.4+n*.7+(all>3000?2:all/1500.)-dead*6; printf("{\"q\":%.2f,\"states\":%d,\"dead\":%.2f,\"gg\":%d,\"go\":%d,\"gc\":%d,\"mc\":%d,\"mz\":%d,\"par\":%d,\"walls\":[",q,all,dead,gg,go,gc,mc,mz,par); int f=0;for(int i=0;i<49;i++)if(wall[i])printf(f++?",%d":"%d",i); printf("],\"pieces\":[");for(int i=0;i<n;i++)printf(i?",[%d,%d]":"[%d,%d]",W[i],H[i]);printf("],\"at\":[");for(int i=0;i<n;i++)printf(i?",%d":"%d",at[i]);printf("],\"lock\":%d",cand);if(useG)printf(",\"glass\":%d",glass);if(useB)printf(",\"gate\":%d,\"plate\":%d",gate,plate);if(useM)printf(",\"mag\":%d",mag); printf(",\"sol\":[");for(int i=0;i<par;i++)printf(i?",%d":"%d",sol[i]);printf("]}\n"); break; } }
 fprintf(stderr,"g%d b%d tries %ld ok %ld\n",useG,useB,tries,ok); }
