// الخيط: خط واحد يغطي كل خانات الغرفتين ويمر بالذكريات بترتيبها. الشق ينقله إلى الغرفة الأخرى فورًا. thread <ثوانٍ> <بذرة>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#define A 35
#define rn(n) (rnd()%(n))
#define N 70
typedef unsigned long long u64; static u64 rs; static unsigned rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>20;}
static int ST[4][N],rf[N],used[N],P[N+8],pl,mark[N],nm;
static int tot;static long nodes;static int sols;static int sol[2][N+8],soln[2],endp;
static int twin(int p){return (p+A)%N;}
static int deg(int p){int k=0;for(int d=0;d<4;d++){int t=ST[d][p];if(t>=0&&!used[t])k++;}return k;}
static void dfs(int p,int cnt,int nx){if(sols>1||nodes++>3000000)return;if(cnt==tot){if(p==endp){if(sols<2){memcpy(sol[sols],P,sizeof(int)*pl);soln[sols]=pl;}sols++;}return;}if(p==endp)return;
 // تقليم: خانة معزولة. جار الرأس يكفيه منفذ واحد آخر
 int dead=0;for(int q=0;q<N&&dead<1;q++)if(!used[q]&&q!=endp){int k=deg(q);if(rf[q])k+=1;for(int d=0;d<4;d++)if(ST[d][q]==p)k++;if(k<2)dead++;}if(dead)return;
 for(int d=0;d<4;d++){int t=ST[d][p];if(t<0||used[t])continue;if(mark[t]&&mark[t]!=nx)continue;int add=1,q=t,nn=nx+(mark[t]>0);if(rf[t]){q=twin(t);if(used[q]||q==endp)continue;add=2;}used[t]=1;used[q]=1;P[pl++]=t;if(q!=t)P[pl++]=q;dfs(q,cnt+add,nn);pl-=add;used[t]=0;used[q]=0;}}
static char PL[8000][40];static int np;static void pool(const char*f){FILE*h=fopen(f,"r");while(np<8000&&fscanf(h,"%39s",PL[np])==1)np++;fclose(h);}int main(int c,char**v){int secs=atoi(v[1]);pool(v[3]);rs=88172645463325252ULL^((u64)atoi(v[2])*0x9E3779B97F4A7C15ULL);int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};for(int d=0;d<4;d++)for(int p=0;p<N;p++){int q=p%A,x=q%7+DX[d],y=q/7+DY[d];ST[d][p]=x<0||y<0||x>6||y>4?-1:p/A*A+y*7+x;}
 time_t T=time(0);while(time(0)-T<secs){int op=0,wa=rn(np),wb=rn(np);for(int i=0;i<A;i++){used[i]=PL[wa][i]=='1';used[i+A]=PL[wb][i]=='1';op+=2-used[i]-used[i+A];}memset(rf,0,sizeof rf);memset(mark,0,sizeof mark);int R[3];for(int i=0;i<3;i++){R[i]=rnd()%A;rf[R[i]]=rf[R[i]+A]=1;}if(R[0]==R[1]||R[1]==R[2]||R[0]==R[2])continue;if(used[R[0]]||used[R[1]]||used[R[2]]||used[R[0]+A]||used[R[1]+A]||used[R[2]+A])continue;int p=rnd()%A;if(rf[p]||used[p])continue;pl=0;P[pl++]=p;used[p]=1;int dir=-1;
  for(;;){int best=-1,bs=1e9,bd=0;for(int d=0;d<4;d++){int t=ST[d][p];if(t<0||used[t])continue;if(rf[t]&&used[twin(t)])continue;int s=deg(t)*10+rnd()%16-(d==dir?4:0);if(rf[t])s+=pl<8?40:rnd()%30;if(s<bs){bs=s;best=t;bd=d;}}if(best<0)break;used[best]=1;P[pl++]=best;p=best;dir=bd;if(rf[best]){p=twin(best);used[p]=1;P[pl++]=p;}}
  if(pl!=op||p<A||rf[p])continue;int cr=0;for(int i=0;i<pl;i++)cr+=rf[P[i]];if(cr!=6)continue;tot=pl;endp=p;int path[N];memcpy(path,P,sizeof(int)*pl);int L=pl;
  // أربع ذكريات بالتناوب على أرباع الطريق
  int ok=0;for(int tr=0;tr<6&&!ok;tr++){memset(mark,0,sizeof mark);int mk[4],bad=0;for(int i=0;i<4;i++){int a=(i*L)/4+3+rnd()%(L/4-4);if(rf[path[a]]||a>=L-1){bad=1;break;}mark[path[a]]=i+1;mk[i]=path[a];}if(bad)continue;
   for(int i=0;i<N;i++)used[i]=1;for(int i=0;i<L;i++)used[path[i]]=0;used[path[0]]=1;pl=1;P[0]=path[0];sols=0;nodes=0;dfs(path[0],1,1);if(sols!=1||nodes>3000000)continue;ok=1;
   int seg=0,ld=-1,w=0;char on[N];memset(on,0,N);for(int i=0;i<L;i++)on[path[i]]=1;printf("{\"walls\":[[");for(int r=0;r<2;r++){int f=0;for(int i=0;i<A;i++)if(!on[r*A+i])printf(f++?",%d":"%d",i),w++;printf(r?"]]":"],[");}printf(",\"at\":[%d,%d],\"rifts\":[%d,%d,%d],\"marks\":[%d,%d,%d,%d],\"sol\":[",path[0],path[L-1]-A,R[0],R[1],R[2],mk[0],mk[1],mk[2],mk[3]);
   int n=0;for(int i=1;i<L;i++){if(rf[path[i]]&&path[i]==twin(path[i-1]))continue;int d=0;for(;d<4;d++)if(ST[d][path[i-1]]==path[i])break;if(d==ld)n++;else{if(ld>=0)printf("[%d,%d],",ld,n);ld=d;n=1;seg++;}}printf("[%d,%d]],\"par\":%d,\"_\":[%ld,%d,%d]} %d %d\n",ld,n,seg,nodes,L,w,wa,wb);fflush(stdout);}}
}
