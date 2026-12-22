// قاعة التماثيل: مولّد المراحل. بحث كامل في كل الأوضاع لكل خريطة.
#include <bits/stdc++.h>
using namespace std;const int W=6,H=8,N=48;mt19937 R(atoi(getenv("SEED")?getenv("SEED"):"5"));int DX[]={0,1,0,-1},DY[]={-1,0,1,0};
bool wall[N];int gate=-1,eye=-1;const int L[3]={1,2,1};
int stp(int p,int d){int x=p%W+DX[d],y=p/W+DY[d];return x<0||y<0||x>=W||y>=H?-1:y*W+x;}
// ظل تمثال: يعيد خانة الطرف أو -1 إذا انقطع
int tip(const int*s,int i,int lamp,bool*cov){int d=(lamp+2)%4,p=s[i];for(int k=0;k<L[i];k++){p=stp(p,d);if(p<0||wall[p]||p==s[0]||p==s[1]||p==s[2])return-1;if(p==eye&&cov)*cov=true;}return p;}
bool open_(const int*s,int l){if(gate<0)return true;bool c=false;for(int i=0;i<3;i++){tip(s,i,l,&c);if(s[i]==eye)c=true;}return c||s[0]==gate||s[1]==gate||s[2]==gate;}
bool freec(const int*s,int l,int p){return p>=0&&!wall[p]&&p!=s[0]&&p!=s[1]&&p!=s[2]&&(p!=gate||open_(s,l));}
int main(int c,char**v){int maps=atoi(v[1]);bool gated=atoi(v[2]);int lo=atoi(v[3]);static int D[N*N*N*4],P[N*N*N*4],M[N*N*N*4];static int best[N*N*N];
 for(int m=0;m<maps;m++){fill(wall,wall+N,false);gate=eye=-1;int k=gated?3+R()%4:7+R()%6;for(int i=0;i<k;i++)wall[R()%N]=true;
  if(gated){bool ver=atoi(v[2])==2;int o=ver?1:W;if(ver){int x=2+R()%2;for(int y=0;y<H;y++)wall[y*W+x]=true;gate=(1+R()%6)*W+x;}else{int y=3+R()%2;for(int x=0;x<W;x++)wall[y*W+x]=true;gate=y*W+1+R()%4;}wall[gate]=wall[gate-o]=wall[gate+o]=false;do eye=R()%N;while(wall[eye]||eye==gate||eye==gate-o||eye==gate+o);}
  int s[3];for(int i=0;i<3;i++){do s[i]=R()%N;while(wall[s[i]]||s[i]==gate||s[i]==eye||(i&&s[i]==s[0])||(i>1&&s[i]==s[1]));}int l=R()%4;
  fill(D,D+N*N*N*4,-1);fill(best,best+N*N*N,-1);auto id=[](const int*s,int l){return((s[0]*N+s[1])*N+s[2])*4+l;};int S=id(s,l);D[S]=0;vector<int>q{S};
  for(size_t i=0;i<q.size();i++){int u=q[i],a[3]={u/4/N/N,u/4/N%N,u/4%N},b=u%4;auto add=[&](const int*z,int g,int mv){int w=id(z,g);if(D[w]<0){D[w]=D[u]+1;P[w]=u;M[w]=mv;q.push_back(w);}};
   int t[3];bool ok=true;for(int j=0;j<3;j++){t[j]=tip(a,j,b,0);if(t[j]<0||t[j]==gate||t[j]==eye)ok=false;}if(ok&&t[0]!=t[1]&&t[0]!=t[2]&&t[1]!=t[2]){int key=(t[0]*N+t[1])*N+t[2];if(best[key]<0)best[key]=u;}
   for(int g=0;g<4;g++)if(g!=b)add(a,g,100+g);
   for(int j=0;j<3;j++)for(int d=0;d<4;d++){if(!freec(a,b,stp(a[j],(d+2)%4)))continue;int z[3]={a[0],a[1],a[2]};for(int n=1;;n++){int e=stp(z[j],d);if(!freec(z,b,e))break;z[j]=e;add(z,b,j*40+d*8+n>=0?j*32+d*8+n:0);}}}
  int bi=-1;for(int i=0;i<N*N*N;i++)if(best[i]>=0&&(bi<0||D[best[i]]>D[best[bi]]))bi=i;if(bi<0||D[best[bi]]<lo)continue;
  vector<int>sol;int u=best[bi];while(u!=S){sol.push_back(M[u]);u=P[u];}reverse(sol.begin(),sol.end());int lamp=0,mv[3]={0,0,0};for(int x:sol)x>=100?lamp++:mv[x/32]++;
  bool cross=!gated;if(gated){int a[3]={s[0],s[1],s[2]};for(int x:sol)if(x<100){for(int n=0;n<x%8;n++){a[x/32]=stp(a[x/32],x/8%4);if(a[x/32]==gate)cross=true;}}}
  if(mv[0]<2||mv[1]<2||mv[2]<1||!cross||lamp<(gated?3:1))continue;
  printf("{\"w\":6,\"h\":8,\"par\":%d,\"lamps\":%d,\"walls\":[",(int)sol.size(),lamp);bool f=0;for(int i=0;i<N;i++)if(wall[i]){printf(f?",%d":"%d",i);f=1;}printf("],\"gate\":%d,\"eye\":%d,\"at\":[%d,%d,%d],\"lamp\":%d,\"goal\":[%d,%d,%d],\"sol\":[",gate,eye,s[0],s[1],s[2],l,bi/N/N,bi/N%N,bi%N);for(size_t i=0;i<sol.size();i++)printf(i?",%d":"%d",sol[i]);printf("]}\n");fflush(stdout);}}
