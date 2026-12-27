// Adds many single voices into a stereo buffer. Each voice: harmonics of a gliding pitch, shaped by the resonances of an open mouth.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define R 32000
typedef struct{float t0,dur,f0,rise,fall,gain,pan,tilt,att,syl,v0,v1,far;}V;
static const float F[5][3]={{760,1250,2550},{420,820,2400},{560,1750,2500},{330,2150,2800},{620,1050,2450}};
static unsigned s=1;static float rn(){s=s*1664525u+1013904223u;return s/4294967296.f;}
static float res(float f,const float*q){float a=0;const float bw[3]={95,120,190},g[3]={1,.62,.28};for(int i=0;i<3;i++){float d=(f-q[i])/bw[i];a+=g[i]/(1+d*d);}return a+.012f;}
int main(int c,char**v){int n;long N;int wrap;if(scanf("%d %ld %d",&n,&N,&wrap)!=3)return 1;float*o=calloc(2*N,4);
 for(int i=0;i<n;i++){V q;if(scanf("%f %f %f %f %f %f %f %f %f %f %f %f %f",&q.t0,&q.dur,&q.f0,&q.rise,&q.fall,&q.gain,&q.pan,&q.tilt,&q.att,&q.syl,&q.v0,&q.v1,&q.far)!=13)return 2;s=i*7919+13;
  int M=q.dur*R,H=(int)fmin(60,7000/q.f0);if(H<1)H=1;float cr[64],ci[64],am[64]={0},to[64];for(int h=0;h<H;h++){float p=rn()*6.2832f;cr[h]=cosf(p);ci[h]=sinf(p);}
  float jit=0,vib=rn()*6.28f,vr=4+2.5f*rn(),sp=rn()*6.28f,L=sqrtf(.5f*(1-q.pan)),Rr=sqrtf(.5f*(1+q.pan)),wob=.004f+.012f*rn();
  for(int b=0;b<M;b+=64){float u=(float)b/M;jit=.93f*jit+.012f*(rn()-.5f);vib+=6.2832f*vr*64/R;
   float f=q.f0*(1+q.rise*(1-powf(1-fminf(1,u*3.2f),2))-q.fall*u*u)*(1+jit+wob*sinf(vib));
   float e=fminf(1,b/(q.att*R))*fminf(1,(1-u)*M/(.22f*R+1)); if(e<0)e=0;e*=e*(3-2*e);
   if(q.syl>0){float a=.5f+.5f*sinf(sp+6.2832f*q.syl*b/R+1.3f*sinf(b*.00011f+sp));e*=a*a;}
   float fm[3];int a0=(int)q.v0,a1=(int)q.v1;float k=fminf(1,u*2.5f);for(int j=0;j<3;j++)fm[j]=(F[a0][j]*(1-k)+F[a1][j]*k)*(q.f0>240?1.13f:1);
   float dr[64],di[64],st[64];for(int h=0;h<H;h++){float ff=f*(h+1);to[h]=ff>9000?0:q.gain*e*res(ff,fm)*powf(h+1,-q.tilt)*expf(-ff*q.far/9000);float w=6.2832f*ff/R;dr[h]=cosf(w);di[h]=sinf(w);st[h]=(to[h]-am[h])/64;}
   int m=M-b<64?M-b:64;long p0=(long)(q.t0*R)+b;
   for(int x=0;x<m;x++){float y=0;for(int h=0;h<H;h++){float a=cr[h]*dr[h]-ci[h]*di[h];ci[h]=cr[h]*di[h]+ci[h]*dr[h];cr[h]=a;am[h]+=st[h];y+=ci[h]*am[h];}
    long p=p0+x;if(wrap)p=((p%N)+N)%N;if(p>=0&&p<N){o[2*p]+=y*L;o[2*p+1]+=y*Rr;}}
   for(int h=0;h<H;h++){float g=1/sqrtf(cr[h]*cr[h]+ci[h]*ci[h]);cr[h]*=g;ci[h]*=g;}}}
 fwrite(o,4,2*N,stdout);return 0;}
