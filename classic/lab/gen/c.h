#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
typedef uint64_t u64; static u64 S; static u64 rnd(){S^=S<<13;S^=S>>7;S^=S<<17;return S*2685821657736338717ull;} static int ri(int n){return (rnd()>>33)%n;}
static void seed(int s){S=s*7919ull+12345;for(int i=0;i<20;i++)rnd();}
static void arr(const char*n,int*a,int k){printf(",\"%s\":[",n);for(int i=0;i<k;i++)printf(i?",%d":"%d",a[i]);printf("]");}
