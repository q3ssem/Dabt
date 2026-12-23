#include "c.h"
static int W=3,H,N,n,door[12],bolt[12],ex,key; static const int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0}; static int nb[12][4];
typedef struct{signed char r[12];int d,k;}T; static u64 enc(T*s){u64 k=s->d*2+s->k;for(int i=0;i<N;i++)k=k<<4|(s->r[i]+1);return k;} static void dec(u64 k,T*s){for(int i=N-1;i>=0;i--){s->r[i]=(k&15)-1;k>>=4;}s->k=k&1;s->d=k>>1;}
#define HS (1<<20)
#define CAP 260000
static u64 Q[CAP+99];static int HV[HS],used[CAP+99],D[CAP+99],P[CAP+99],qn;static char K[CAP+99];
static int put(u64 k,int d,int p,int w){unsigned h=(k*0x9E3779B97F4A7C15ull)>>44;while(HV[h]){if(Q[HV[h]-1]==k)return 0;h=(h+1)&(HS-1);}HV[h]=qn+1;used[qn]=h;Q[qn]=k;D[qn]=d;P[qn]=p;K[qn++]=w;return 1;}
static int reach(T*s){int m=1<<s->d,ps[12];for(int i=0;i<N;i++)if(s->r[i]>=0)ps[(int)s->r[i]]=i;int st[12],t=0;st[t++]=s->d;while(t){int a=st[--t],p=ps[a];for(int d=0;d<4;d++){int q=nb[p][d];if(q<0)continue;int b=s->r[q];if(b>=0&&!(m>>b&1)&&(door[a]>>d&1)&&(door[b]>>((d+2)%4)&1)){m|=1<<b;st[t++]=b;}}}return m;}
static int won(T*s){return s->k&&s->r[ex]==s->d&&(door[s->d]&4);}
static int bfs(T*s0){for(int i=0;i<qn;i++)HV[used[i]]=0;qn=0;put(enc(s0),0,-1,0);for(int i=0;i<qn;i++){T s;dec(Q[i],&s);if(won(&s))return i;if(qn>CAP-40)return -2;int m=reach(&s),kk=s.k||(key>=0&&(m>>key&1));for(int b=0;b<n;b++)if((m>>b&1)&&(b!=s.d||kk!=s.k)){T z=s;z.d=b;z.k=kk;put(enc(&z),D[i]+1,i,1);}
  for(int p=0;p<N;p++)if(s.r[p]<0)for(int d=0;d<4;d++){int q=nb[p][d];if(q<0||s.r[q]<0||bolt[(int)s.r[q]])continue;T z=s;z.r[p]=s.r[q];z.r[q]=-1;put(enc(&z),D[i]+1,i,0);}}return -1;}
int main(int c,char**v){int secs=atoi(v[1]);seed(atoi(v[2]));H=atoi(v[3]);int useK=atoi(v[4]),lo=atoi(v[5]),fr=atoi(v[6]),em=atoi(v[7]);N=W*H;n=N-em;time_t end=time(0)+secs;long ok=0;for(int p=0;p<N;p++)for(int d=0;d<4;d++){int x=p%W+DX[d],y=p/W+DY[d];nb[p][d]=x<0||y<0||x>=W||y>=H?-1:y*W+x;}
 static const int KD[]={3,6,12,9,5,10,7,14,13,11,5,10,3,6,12,9};
 while(time(0)<end){T s;int a[12];for(int i=0;i<N;i++)a[i]=i<n?i:-1;for(int i=N;i>1;){int j=ri(i--);int t=a[i];a[i]=a[j];a[j]=t;}for(int i=0;i<N;i++)s.r[i]=a[i];for(int i=0;i<n;i++){door[i]=KD[ri(16)];bolt[i]=0;}for(int i=0;i<n-fr;){int b=ri(n);if(!bolt[b]){bolt[b]=1;i++;}}ex=(H-1)*W+ri(W);if(s.r[ex]>=0&&bolt[(int)s.r[ex]]&&!(door[(int)s.r[ex]]&4))continue;s.d=-1;for(int i=0;i<W;i++)if(s.r[i]>=0){s.d=s.r[i];if(ri(2))break;}if(s.d<0)continue;key=useK?ri(n):-1;if(key==s.d)continue;s.k=key<0;
  int e=bfs(&s);if(e<0||D[e]<lo||qn<1500)continue;int wk=0,bad=0,car=0;for(int x=e;P[x]>=0;x=P[x]){wk+=K[x];if(K[x]&&P[P[x]]>=0&&K[P[x]])bad=1;if(!K[x]){T u,z;dec(Q[x],&u);dec(Q[P[x]],&z);int pu=0,pz=0;for(int i=0;i<N;i++){if(u.r[i]==u.d)pu=i;if(z.r[i]==z.d)pz=i;}car+=pu!=pz;}}if(bad||wk<4)continue;ok++;
  printf("{\"q\":%.1f,\"states\":%d,\"wk\":%d,\"car\":%d,\"par\":%d,\"w\":3,\"h\":%d",D[e]+wk*1.2+car*.8,qn,wk,car,D[e],H);arr("doors",door,n);int B[12],k=0;for(int i=0;i<n;i++)if(bolt[i])B[k++]=i;arr("bolt",B,k);printf(",\"exit\":%d",ex);for(int i=0;i<N;i++)B[i]=s.r[i];arr("at",B,N);printf(",\"who\":%d",s.d);if(useK)printf(",\"key\":%d",key);printf("}\n");}
 fprintf(stderr,"manor h%d k%d f%d e%d ok %ld\n",H,useK,fr,em,ok);}
