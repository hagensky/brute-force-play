'use strict';
// WebGL2-Renderer: HDR, Sonnen-Schatten, 16 Punktlichter, Bloom, FXAA, dynamische Auflösung
const R = (() => {
  let gl, cv, prog = {}, vao0, scale = 1, RW = 0, RH = 0, hdr, depth, fboHDR, ldr, fboLDR, bloom = [], shTex, shFbo, SH = LITE ? 1024 : 1536;
  let texA, texB, atlas, levelMesh = null, signs = [], signVao, signBuf, aspect = 1.78, colFmt;
  const IF = 20, MAXI = 5000, batches = {}, PMAX = 1600, pd = new Float32Array(PMAX * 12); let pn = 0, pVao, pBuf;
  const cam = { x: 0, y: 8, z: 27, fov: 30 * Math.PI / 180, eye: [0, 0, 0], basis: null, vp: null };
  const lights = []; const post = { glitch: 0, dmg: 0, flash: 0, shocks: [], fade: 0, slow: 0 };
  let theme = null, time = 0, stats = { scale: 1, fps: 60 };

  const HEAD = `#version 300 es
${LITE ? "#define LITE" : ""}
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
`;
  const FSQ = HEAD + `out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,1.,1.);}`;
  const SKYF = `
uniform vec3 uSkyTop,uSkyHor,uSkyBot,uSun,uSunCol,uAccent;uniform float uTime;
vec3 skyCol(vec3 d){float h=d.y;vec3 c=mix(uSkyHor,uSkyTop,smoothstep(0.,.45,h));c=mix(c,uSkyBot,smoothstep(0.,-.25,h));return c;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
  const LIGHT = SKYF + `
uniform vec3 uCam;uniform float uFog;uniform int uNL;uniform vec4 uLP[16];uniform vec3 uLC[16];uniform mat4 uShM;uniform sampler2DShadow uSh;
uniform float uAmb;
float shadow(vec3 P,vec3 N){vec4 s=uShM*vec4(P+N*.06,1.);vec3 c=s.xyz*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99||c.z>1.)return 1.;

#ifdef LITE
 c.z-=.002;return texture(uSh,c);
#endif
 float t=1./float(textureSize(uSh,0).x),v=0.;c.z-=.0012;
 v+=texture(uSh,c+vec3(-.6,-.9,0)*t);v+=texture(uSh,c+vec3(.9,-.6,0)*t);v+=texture(uSh,c+vec3(.6,.9,0)*t);v+=texture(uSh,c+vec3(-.9,.6,0)*t);return v*.25;}
vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 alb,vec3 f0,float a2,float k){
 vec3 H=normalize(L+V);float nl=max(dot(N,L),0.);if(nl<=0.)return vec3(0);float nh=max(dot(N,H),0.),nv=max(dot(N,V),.05),vh=max(dot(V,H),0.);
 float d=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*d*d);float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);return (alb*.3183*(1.-F)+min(D*G,8.)*F)*nl;}
vec3 shade(vec3 P,vec3 N,vec3 alb,float rough,float metal,float ao,vec3 em){
 vec3 V=normalize(uCam-P);rough=clamp(rough,.12,1.);float a=rough*rough,a2=a*a,k=(rough+1.)*(rough+1.)/8.;
 vec3 f0=mix(vec3(.04),alb,metal),dif=alb*(1.-metal);
 float back=smoothstep(-1.5,-2.8,P.z);
 vec3 c=brdf(N,V,uSun,dif,f0,a2,k)*uSunCol*shadow(P,N);
 for(int i=0;i<uNL;i++){vec3 d=uLP[i].xyz-P;float r2=dot(d,d),R=uLP[i].w;float w=clamp(1.-r2/(R*R),0.,1.);if(w<=0.)continue;
  c+=brdf(N,V,d/sqrt(r2+1e-4),dif,f0,a2,k)*uLC[i]*w*w/(1.+r2*.35);}
 vec3 sk=mix(uSkyBot,uSkyTop*.8+uSkyHor*.6,N.y*.5+.5);c+=dif*sk*uAmb*ao;
 vec3 Rr=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
 vec3 env=skyCol(Rr)+uAccent*.5*smoothstep(.16,.0,abs(Rr.y-.22))*(1.-rough);
 c+=env*F*ao*(1.1-rough*.65)*uAmb*1.2;
 // Rim-Licht trennt Figuren vom Hintergrund
 c+=uAccent*.18*pow(1.-nv,3.)*ao*(1.-back)*(.4+.6*max(N.y,0.));
 c=c*mix(1.,.8,back)+em;
 float dz=max(0.,-P.z-3.);float f=1.-exp(-dz*uFog);f=max(f,(1.-smoothstep(-3.,3.5,P.y))*.55*step(-40.,P.z));
 vec3 fc=mix(uSkyHor,uSkyBot,.35)*.75;return mix(c,fc,f);}
`;
  const TEX = `
uniform sampler2DArray uTA,uTB;
void mat(vec2 t,float l,inout vec3 alb,inout float ro,inout float me,out vec3 tn,out float em,vec3 tint){
 vec4 a=texture(uTA,vec3(t,l)),b=texture(uTB,vec3(t,l));alb=a.rgb*tint;ro=a.a;me=b.z;em=b.w;tn=vec3(b.xy*2.-1.,0.);tn.z=sqrt(max(.1,1.-dot(tn.xy,tn.xy)));}
`;
  const SH_INST_V = HEAD + `
layout(location=0)in vec3 aN;layout(location=1)in vec3 aS;layout(location=2)in vec4 i0;layout(location=3)in vec4 i1;layout(location=4)in vec4 i2;layout(location=5)in vec4 i3;layout(location=6)in vec4 i4;
uniform mat4 uVP;out vec3 vP,vN,vL,vLN;flat out vec4 vQ,vC,vM;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 h=i2.xyz;float r=min(i0.w,min(h.x,min(h.y,h.z)));vec3 l=aS*max(h-r,0.)+aN*r;l.xz*=1.+i2.w*l.y/h.y;
 vL=l;vLN=aN;vQ=i1;vC=i3;vM=i4;vP=qr(i1,l)+i0.xyz;vN=qr(i1,aN);gl_Position=uVP*vec4(vP,1.);}`;
  const SH_INST_F = HEAD + LIGHT + TEX + `
in vec3 vP,vN,vL,vLN;flat in vec4 vQ,vC,vM;out vec4 o;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 N=normalize(vN),alb=vC.rgb,em=vec3(0);float ro=vM.x,me=vM.y,l=vM.z,mi=vM.w,ao=1.;
 if(mi<0.){float g=-mi;float h=hash(floor(gl_FragCoord.xy/2.)+floor(uTime*24.));if(h<g*.75||fract(vP.y*9.-uTime*3.)<g*.4)discard;}
 if(l>=19.5){vec2 cell=vec2(vL.x+vL.z,vL.y)*vec2(1.1,.8);vec2 f=fract(cell),id=floor(cell)+floor(vQ.yw*31.)+floor(vC.xy*97.);float on=step(.66,hash(id));
  float w=step(.18,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.72)*step(abs(vLN.y),.5);vec3 wc=mix(vec3(1.,.62,.28),uAccent,step(.55,hash(id+7.)));
  em=wc*w*on*(.12+.5*pow(hash(id+3.),2.))*vC.a;ro=.5;alb*=.6+.4*w;}
 else if(l>=0.){vec3 an=abs(vLN),T,B;vec2 t;if(an.z>=an.x&&an.z>=an.y){t=vL.xy;T=vec3(1,0,0);B=vec3(0,1,0);}else if(an.y>=an.x){t=vL.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else{t=vL.zy;T=vec3(0,0,1);B=vec3(0,1,0);}
  vec3 tn;float e;mat(t*.25+vQ.w*.37,l,alb,ro,me,tn,e,vC.rgb*1.4);N=normalize(qr(vQ,T)*tn.x+qr(vQ,B)*tn.y+N*tn.z);em=uAccent*e*3.+vC.rgb*vC.a;}
 else em=vC.rgb*vC.a;
 vec3 c=shade(vP,N,alb,ro,me,ao,em);
 if(mi>0.)c=mix(c,vec3(3.,2.6,2.2),mi*.8);if(mi<0.)c+=vec3(.5,.1,.9)*-mi*.6;o=vec4(c,1.);}`;
  const SH_LEV_V = HEAD + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aNn;layout(location=2)in vec2 aD;uniform mat4 uVP;out vec3 vP;flat out vec3 vN;out float vAo;flat out float vLy;
void main(){vP=aP;vN=aNn;vAo=aD.y;vLy=aD.x;gl_Position=uVP*vec4(aP,1.);}`;
  const SH_LEV_F = HEAD + LIGHT + TEX + `
in vec3 vP;flat in vec3 vN;in float vAo;flat in float vLy;out vec4 o;uniform vec3 uTint,uLiq;
void main(){vec3 alb,N=vN,em=vec3(0);float ro,me;
 if(vLy>14.){vec2 p=vN.y>.5?vP.xz*vec2(.6,1.2):vP.xy*vec2(.6,.9);float n=vn(p+vec2(uTime*.35,sin(uTime*.4)))*.6+vn(p*2.3-vec2(uTime*.5,uTime*.2))*.4;
  float cr=smoothstep(.35,.6,n);alb=uLiq*.1;em=uLiq*mix(.25,1.9,cr*cr)*(vN.y>.5?1.:mix(.25,1.,vAo));ro=.25;me=0.;N=normalize(vN+vec3(n-.5,0,n-.5)*.4);o=vec4(shade(vP,N,alb,ro,me,1.,em),1.);return;}
 vec3 T,B;vec2 t;if(abs(vN.z)>.5){t=vP.xy;T=vec3(1,0,0);B=vec3(0,1,0);}else if(abs(vN.y)>.5){t=vP.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else{t=vP.zy;T=vec3(0,0,1);B=vec3(0,1,0);}
 vec3 tn;float e;mat(t*.25,vLy,alb,ro,me,tn,e,uTint);
 float big=vn(t*.23+vLy*7.)*.6+vn(t*.9)*.4;alb*=.65+.6*big;ro=clamp(ro+(big-.5)*.5,.1,1.);
 if(vN.y>.5){float wet=smoothstep(.55,.75,vn(vP.xz*vec2(.45,.8)+3.));ro=mix(ro,.13,wet*.85);alb*=1.-.45*wet;tn.xy*=1.-wet*.8;}
 N=normalize(T*tn.x+B*tn.y+vN*tn.z);em=uAccent*e*2.6*vAo;float ao=vAo;
 o=vec4(shade(vP,N,alb*mix(.35,1.,ao),ro,me,ao,em),1.);}`;
  const SH_DEP = HEAD + `void main(){}`;
  const SH_DEPI = HEAD + `flat in vec4 vM;void main(){if(vM.w<-.4)discard;}`;
  const SH_SKY = HEAD + SKYF + `in vec2 uv;out vec4 o;uniform vec3 uBr,uBu,uBf;uniform vec2 uTan;uniform float uScroll;uniform int uKind;
void main(){vec2 p=(uv*2.-1.)*uTan;vec3 d=normalize(uBf+uBr*p.x+uBu*p.y);vec3 c=skyCol(d+vec3(0,.1,0));vec2 q=vec2(uv.x*1.8+uScroll*.004,uv.y);
 float cl=vn(q*vec2(3.,6.)+uTime*.02)*.5+vn(q*vec2(7.,15.)-uTime*.03)*.3+vn(q*vec2(17.,33.))*.2;
 c=mix(c,uSkyHor*1.5+uSunCol*.04,smoothstep(.45,.85,cl)*.5);
 if(uKind==0){vec2 m=(uv-vec2(.7-uScroll*.0006,.68))*vec2(1.78,1.);float r=length(m);float disc=smoothstep(.152,.149,r);float st=step(.5,fract(m.y*26.+.2))*smoothstep(.05,-.14,m.y);
  vec3 sun=mix(vec3(1.6,.25,.55),vec3(2.2,1.25,.4),smoothstep(-.15,.15,m.y));c=mix(c,sun*(1.-st*.75),disc*.9);c+=vec3(1.,.35,.5)*.12/(1.+r*r*40.);}
 if(uKind==3){vec2 m=(uv-vec2(.74-uScroll*.0005,.3))*vec2(1.78,1.);float r=length(m)/.36;if(r<1.){vec3 n=vec3(m/.36,sqrt(1.-r*r));float l=max(0.,dot(n,normalize(vec3(-.6,.5,.45))));vec2 s=vec2(atan(n.x,n.z)*2.+uTime*.01,n.y*3.);float k=vn(s*1.5)*.55+vn(s*4.)*.3+vn(s*10.)*.15;vec3 pc=mix(vec3(.02,.1,.3),vec3(.08,.25,.1),smoothstep(.5,.56,k));pc=mix(pc,vec3(.8),smoothstep(.55,.75,vn(s*vec2(2.,5.)+9.))*.8);c=pc*(l*1.6+.02);c+=vec3(1.,.6,.2)*step(.9,hash(floor(s*22.)))*smoothstep(.12,.0,l)*.5*step(.5,k);c+=vec3(.2,.5,1.)*pow(r,6.)*(l+.1);}else c+=vec3(.15,.4,1.)*exp(-(r-1.)*16.)*.5;}
 if(uKind==4){float y=.36-uv.y;vec2 m=(uv-vec2(.6,.5))*vec2(1.78,1.);float r=length(m);c=mix(c,mix(vec3(1.5,.2,.9),vec3(1.8,.9,.4),smoothstep(-.1,.15,m.y))*.9,smoothstep(.172,.168,r)*step(.0,uv.y-.36)*(1.-.8*step(.5,fract(m.y*30.))*smoothstep(.04,-.12,m.y)));c+=vec3(.9,.15,.6)*.1/(1.+r*r*30.);if(y>0.){float z=.12/y;vec2 g=vec2((uv.x-.5)*z*26.+uTime*6.,z*9.);vec2 f=abs(fract(g)-.5);vec2 w=fwidth(g)*1.2+.02;float ln=max(smoothstep(w.x,0.,.5-f.x),smoothstep(w.y,0.,.5-f.y));c=vec3(.015,.004,.03)+vec3(1.3,.15,1.)*ln*exp(-z*.35)*.8;}}
 if(uKind==5){vec2 p=uv*vec2(1.78,1.)*3.+vec2(uScroll*.01,0.);for(int i=0;i<3;i++){float n=vn(p*1.6+uTime*.06)*.65+vn(p*4.)*.35;float l=smoothstep(.035,0.,abs(n-.5));c+=mix(vec3(.5,.05,.5),vec3(.1,.2,.7),float(i)*.5)*l*(.25+.75*pow(.5+.5*sin(uTime*1.5+p.x*2.+float(i)*2.),4.))*.26;p=p*1.5+7.;}}
 vec2 sg=floor(uv*vec2(420.,240.));float s=step(.9965,hash(sg))*(uKind==3?.7:smoothstep(.45,.8,uv.y))*(.5+.5*sin(uTime*2.+hash(sg+2.)*40.));c+=s*.8;o=vec4(c,1.);}`;
  const SH_PART_V = HEAD + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 cc;uniform mat4 uVP;out vec2 p;out vec4 c;flat out float ty;flat out float sd;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=q;c=cc;ty=b.z;sd=b.w;float s=sin(b.y),k=cos(b.y);vec2 e=q*vec2(a.w,b.x);e=vec2(e.x*k-e.y*s,e.x*s+e.y*k);gl_Position=uVP*vec4(a.xy+e,a.z,1.);}`;
  const SH_PART_F = HEAD + SKYF + `in vec2 p;in vec4 c;flat in float ty;flat in float sd;out vec4 o;
void main(){float r=length(p),m;if(ty<.5){m=max(0.,1.-r);m=m*m*(1.+m);}else if(ty<1.5){m=smoothstep(1.,.85,r)*smoothstep(.55,.85,r);}
 else if(ty<2.5){float n=vn(p*2.2+sd*20.)*.6+vn(p*5.+sd*9.)*.4;m=smoothstep(1.,.2,r)*smoothstep(.15,.75,n);}
 else if(ty<3.5){float v=p.y*.5+.5;float w=mix(1.,.28,v);m=smoothstep(w,w*.15,abs(p.x))*v*v*smoothstep(1.,.9,v);}
 else{m=smoothstep(1.,.0,abs(p.y));m*=m;m*=smoothstep(1.,.97,abs(p.x));}
 o=vec4(c.rgb*m,c.a*m);}`;
  const SH_SIGN_V = HEAD + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 cc;uniform mat4 uVP;out vec2 t;out vec4 c;out vec2 q;
void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1);t=mix(b.xw,b.zy,q);c=cc;gl_Position=uVP*vec4(a.xy+(q-.5)*vec2(a.w,cc.a),a.z,1.);}`;
  const SH_SIGN_F = HEAD + SKYF + `in vec2 t;in vec4 c;in vec2 q;out vec4 o;uniform sampler2D uAt;void main(){float a=texture(uAt,t).a;float fl=.85+.15*step(.12,hash(vec2(floor(uTime*9.),floor(c.r*99.+c.g*51.))));float sc=.85+.15*sin(q.y*70.+uTime*4.);a=smoothstep(.25,.95,a)+a*.12;o=vec4(c.rgb*a*fl*sc*.8,a*.85);}`;
  const SH_BRIGHT = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uTh;void main(){vec3 c=vec3(0);
 c+=min(texture(uT,uv+uPx*vec2(-.5,-.5)).rgb,12.);c+=min(texture(uT,uv+uPx*vec2(.5,-.5)).rgb,12.);c+=min(texture(uT,uv+uPx*vec2(-.5,.5)).rgb,12.);c+=min(texture(uT,uv+uPx*vec2(.5,.5)).rgb,12.);c*=.25;
 if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh*.6,uTh*2.2,l);}o=vec4(c,1.);}`;
  const SH_UP = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;void main(){vec3 c=texture(uT,uv).rgb*4.;
 c+=(texture(uT,uv+uPx*vec2(1,0)).rgb+texture(uT,uv-uPx*vec2(1,0)).rgb+texture(uT,uv+uPx*vec2(0,1)).rgb+texture(uT,uv-uPx*vec2(0,1)).rgb)*2.;
 c+=texture(uT,uv+uPx).rgb+texture(uT,uv-uPx).rgb+texture(uT,uv+uPx*vec2(1,-1)).rgb+texture(uT,uv-uPx*vec2(1,-1)).rgb;o=vec4(c/16.*.85,1.);}`;
  const SH_COMP = HEAD + SKYF + `in vec2 uv;out vec4 o;uniform sampler2D uT,uB;uniform vec4 uShk[4];uniform float uGl,uDmg,uFlash,uAsp,uFade,uSlow;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=uv;for(int i=0;i<4;i++){if(uShk[i].w<=0.)continue;vec2 d=(u-uShk[i].xy)*vec2(uAsp,1.);float l=length(d);float w=smoothstep(.09,0.,abs(l-uShk[i].z));u-=normalize(d+1e-5)*w*uShk[i].w/vec2(uAsp,1.);}
 if(uGl>.01){float b=floor(u.y*26.);float h=hash(vec2(b,floor(uTime*18.)));u.x+=(h-.5)*step(.72,h)*uGl*.12;}
 vec2 ce=u-.5;float ca=(.0011+uGl*.006+uDmg*.004)*dot(ce,ce)*4.;vec3 c;c.r=texture(uT,u+ce*ca).r;c.g=texture(uT,u).g;c.b=texture(uT,u-ce*ca).b;
 c+=texture(uB,u).rgb*.3;c*=1.08;c=aces(c);
 float v=1.-dot(ce,ce)*.85;c*=v;c=mix(c,vec3(.8,.02,.04),uDmg*smoothstep(.15,.75,length(ce))*.8);c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.7,.9,1.2),uSlow*.6);c+=uFlash*.5;c*=1.-uFade;
 c=pow(max(c,0.),vec3(1./2.2));c+=(hash(uv*vec2(911.,523.)+fract(uTime))-.5)*.022;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`;
  const SH_FXAA = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;
void main(){vec4 m=texture(uT,uv);float nw=texture(uT,uv+vec2(-1,-1)*uPx).a,ne=texture(uT,uv+vec2(1,-1)*uPx).a,sw=texture(uT,uv+vec2(-1,1)*uPx).a,se=texture(uT,uv+vec2(1,1)*uPx).a;
 float mn=min(m.a,min(min(nw,ne),min(sw,se))),mx=max(m.a,max(max(nw,ne),max(sw,se)));if(mx-mn<max(.04,mx*.1)){o=vec4(m.rgb,1);return;}
 vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078);float k=1./(min(abs(d.x),abs(d.y))+r);d=clamp(d*k,-8.,8.)*uPx;
 vec3 a=.5*(texture(uT,uv-d*.1667).rgb+texture(uT,uv+d*.1667).rgb);vec3 b=a*.5+.25*(texture(uT,uv-d*.5).rgb+texture(uT,uv+d*.5).rgb);float l=dot(b,vec3(.299,.587,.114));o=vec4((l<mn||l>mx)?a:b,1.);}`;

  function compile(n, v, f) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, a.name); }
    prog[n] = { p, u };
  }
  // ---- Meshes ----
  function boxMesh(k) {
    const v = [], ix = []; const ps = []; for (let i = 0; i <= k; i++)ps.push([-1 + i / k, -1]); for (let i = 0; i <= k; i++)ps.push([i / k, 1]); const n = ps.length;
    for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
      const b = v.length / 6, ua = (ax + 1) % 3, va = (ax + 2) % 3;
      for (let j = 0; j < n; j++)for (let i = 0; i < n; i++) {
        const N = [0, 0, 0], S = [0, 0, 0]; N[ax] = sg; S[ax] = sg; N[ua] = Math.tan(ps[i][0] * Math.PI / 4); N[va] = Math.tan(ps[j][0] * Math.PI / 4); S[ua] = ps[i][1]; S[va] = ps[j][1]; const l = Math.hypot(...N); v.push(N[0] / l, N[1] / l, N[2] / l, ...S);
      }
      for (let j = 0; j < n - 1; j++)for (let i = 0; i < n - 1; i++) { const a = b + j * n + i; if (sg > 0) ix.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); else ix.push(a, a + n + 1, a + 1, a, a + n, a + n + 1); }
    }
    return [v, ix];
  }
  function cylMesh(seg) {
    const v = [], ix = [], rings = [[0, 1, 0, 0], [0, 1, 1, 1], [.5, .866, 1, 1], [.866, .5, 1, 1], [1, 0, 1, 1], [1, 0, 1, -1], [.866, -.5, 1, -1], [.5, -.866, 1, -1], [0, -1, 1, -1], [0, -1, 0, 0]]; // nr, ny, coreR, coreY
    rings[0][3] = 1; rings[9][3] = -1;
    for (const r of rings) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); v.push(c * r[0], r[1], s * r[0], c * r[2], r[3], s * r[2]); }
    const n = seg + 1; for (let j = 0; j < rings.length - 1; j++)for (let i = 0; i < seg; i++) { const a = j * n + i; ix.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); } return [v, ix];
  }
  function mkBatch(n, [v, ix]) {
    const b = batches[n] = { data: new Float32Array(MAXI * IF), n: 0, cnt: ix.length }; b.vao = gl.createVertexArray(); gl.bindVertexArray(b.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    b.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferData(gl.ARRAY_BUFFER, b.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, IF * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
  }
  function quadInst(stride) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride, i * 16); gl.vertexAttribDivisor(i, 1); } return [vao, buf];
  }
  // ---- Prozedurale Materialien ----
  function makeTextures() {
    const S = 512, L = 9, r = seeded(7), mk = (f) => { const g = []; for (let i = 0; i < f * f; i++)g.push(r()); const o = new Float32Array(S * S); for (let y = 0; y < S; y++)for (let x = 0; x < S; x++) { const u = x / S * f, v = y / S * f, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % f, j1 = (j + 1) % f; o[y * S + x] = lerp(lerp(g[j * f + i], g[j * f + i1], a), lerp(g[j1 * f + i], g[j1 * f + i1], a), b); } return o; };
    const n4 = mk(5), n8 = mk(11), n16 = mk(23), n32 = mk(47), n64 = mk(97), n128 = mk(211), f1 = new Float32Array(S * S), f2 = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { f1[i] = n4[i] * .4 + n8[i] * .25 + n16[i] * .17 + n32[i] * .1 + n64[i] * .08; f2[i] = n32[i] * .45 + n64[i] * .3 + n128[i] * .25; }
    const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const cellR = []; for (let i = 0; i < 4096; i++)cellR.push(r()); const cr = (x, y) => cellR[((x * 73 + y * 151) % 4096 + 4096) % 4096];
    const A = new Uint8Array(S * S * 4 * L), B = new Uint8Array(S * S * 4 * L), H = new Float32Array(S * S), o = { h: 0, c: [0, 0, 0], r: .5, m: 0, e: 0 };
    const panel = (u, v, nx, ny) => { const x = u * nx, y = v * ny, fx = x % 1, fy = y % 1, e = Math.min(Math.min(fx, 1 - fx) / nx, Math.min(fy, 1 - fy) / ny); return { e, ix: x | 0, iy: y | 0, fx, fy }; };
    const fns = [
      (u, v, i) => { const p = panel(u, v, 2, 2), k = cr(p.ix + 3, p.iy); let e = sm(.002, .009, p.e), d = .38 + k * .16 + (f2[i] - .5) * .12; const wear = sm(.02, .0, p.e - .006) * sm(.45, .6, f1[i]); const rust = sm(.52, .7, f1[i]); let rv = 0; const bx = Math.min(p.fx, 1 - p.fx), by = Math.min(p.fy, 1 - p.fy), rr = Math.hypot(bx - .06, by - .06); if (rr < .02) rv = 1; const inner = panel(u, v, 2, 2); const slot = (p.ix + p.iy) % 2 === 0 && Math.abs(p.fy - .5) < .16 && Math.abs(p.fx - .5) < .3 ? sm(.3, .45, Math.abs((p.fy * 24) % 1 - .5)) : 1; o.h = e * .7 + rv * .5 + slot * .5; o.c = [d * lerp(1, .62, rust) * lerp(.35, 1, slot) + wear * .25, d * lerp(1.04, .42, rust) * lerp(.35, 1, slot) + wear * .25, d * lerp(1.12, .32, rust) * lerp(.35, 1, slot) + wear * .25]; if (e < .5) o.c = o.c.map(q => q * .4); o.r = .42 + rust * .4 - wear * .15 + (f2[i] - .5) * .25; o.m = .75 - rust * .6; o.e = 0; },
      (u, v, i) => { const p = panel(u, v, 2, 1), e = sm(.0015, .006, p.e); const ck = sm(.012, .003, Math.abs(n8[i] - .5) + (n4[i] < .55 ? .1 : 0)); const st = sm(.5, .72, f1[i]); const d = .42 + (f2[i] - .5) * .22 - st * .14; o.h = e * .6 + f2[i] * .5 - ck * .5; o.c = [d * 1.02, d, d * .98].map(q => q * (1 - ck * .6) * (.5 + .5 * e)); o.r = .85 - st * .15; o.m = 0; o.e = 0; },
      (u, v, i) => { const p = panel(u, v, 2, 8), e = sm(.002, .006, p.e); let d = .09 + cr(p.ix, p.iy) * .05, em = 0; const vent = p.fx > .45 && p.fx < .93 && p.fy > .2 && p.fy < .8 ? sm(.2, .4, Math.abs((p.fx * 40) % 1 - .5)) : 1; const lx = (p.fx - .06) * 14, li = lx | 0; if (lx > 0 && li < 4 && Math.abs(lx % 1 - .5) < .22 && Math.abs(p.fy - .5) < .13 && cr(p.ix * 9 + li, p.iy + 5) > .4) em = 1; o.h = e * .8 + vent * .4; o.c = [d, d * 1.1, d * 1.25].map(q => q * (.4 + .6 * vent)); o.r = .35 + f2[i] * .2; o.m = .6; o.e = em; },
      (u, v, i) => { const s = ((u + v) * 8) % 1 < .5, w = sm(.48, .62, f1[i] * .6 + f2[i] * .4), e = sm(.002, .01, panel(u, v, 1, 2).e); o.h = e * .6 + (1 - w) * .12; o.c = s && w < .6 ? [.85, .55, .06] : [.09, .09, .1]; o.c = o.c.map(q => q * (.6 + f2[i] * .8) * (.4 + .6 * e)); o.r = .5 + w * .3; o.m = w * .6; o.e = 0; },
      (u, v, i) => { const x = u * 24, y = v * 24, a = (x | 0) + (y | 0) & 1; let fx = x % 1 - .5, fy = y % 1 - .5; const p = a ? fx + fy : fx - fy, q = a ? fx - fy : fx + fy, b = sm(1, .6, Math.hypot(p / .62, q / .17)); const d = .3 + (f2[i] - .5) * .15 + b * .1; o.h = b * .7; o.c = [d, d * 1.02, d * 1.06]; o.r = .38 + f1[i] * .3 - b * .1; o.m = .85; o.e = 0; },
      (u, v, i) => { const h = Math.abs(n8[i] - .5) * 1.4 + Math.abs(n16[i] - .5) * .8 + Math.abs(n32[i] - .5) * .4; const d = .12 + h * .22 + (f2[i] - .5) * .1; o.h = h * 1.6; o.c = [d * 1.15, d * .95, d * .9]; o.r = .8; o.m = .1; o.e = sm(.03, .0, Math.abs(n8[i] - .5)) * sm(.55, .7, n4[i]) * .5; },
      (u, v, i) => { const g = 32, x = u * g, y = v * g, ix = x | 0, iy = y | 0, fx = x % 1 - .5, fy = y % 1 - .5, h = cr(ix >> 2, iy) > .5; const tr = (h ? Math.abs(fy) : Math.abs(fx)) < .1 ? 1 : 0, pad = cr(ix, iy + 9) > .86 && Math.hypot(fx, fy) < .34 ? 1 : 0; const chip = cr((ix / 5 | 0) + 50, (iy / 5 | 0)) > .75 && ix % 5 > 0 && ix % 5 < 4 && iy % 5 > 0 && iy % 5 < 4; o.h = tr * .25 + pad * .3 + (chip ? .9 : 0); o.c = chip ? [.04, .04, .05] : tr || pad ? [.5, .38, .16] : [.03, .12, .1]; o.r = .4; o.m = tr || pad ? .8 : .1; o.e = tr && !chip && cr(ix >> 3, iy >> 1) > .6 ? .55 : 0; },
      (u, v, i) => { const y = v * 16, iy = y | 0, x = u * 8 + (iy & 1) * .5, fx = x % 1, fy = y % 1, e = Math.min(Math.min(fx, 1 - fx) * 2, Math.min(fy, 1 - fy)); const b = sm(.05, .14, e + (f2[i] - .5) * .08), k = cr((x | 0) % 8, iy); o.h = b * .8 + f2[i] * .2; o.c = [lerp(.2, .42 + k * .14, b), lerp(.19, .17 + k * .07, b), lerp(.18, .13 + k * .05, b)].map(q => q * (.7 + f1[i] * .6)); o.r = .85; o.m = 0; o.e = 0; },
      (u, v, i) => { const w = Math.sin(u * Math.PI * 2 * 20) * .5 + .5, e = sm(.001, .006, panel(u, v, 1, 2).e), st = sm(.5, .7, f1[i]); const d = .24 + (f2[i] - .5) * .1; o.h = w * .9 * e; o.c = [d * lerp(1, 1.3, st), d * lerp(1.02, .7, st), d * lerp(1.1, .5, st)].map(q => q * (.35 + .65 * w) * (.5 + .5 * e)); o.r = .5 + st * .35; o.m = .6 - st * .4; o.e = 0; }
    ];
    for (let l = 0; l < L; l++) {
      const off = l * S * S * 4; for (let y = 0; y < S; y++)for (let x = 0; x < S; x++) { const i = y * S + x, j = off + i * 4; fns[l](x / S, y / S, i); H[i] = o.h; for (let c = 0; c < 3; c++)A[j + c] = clamp(Math.pow(clamp(o.c[c], 0, 1), 1) * 255, 0, 255); A[j + 3] = clamp(o.r, .05, 1) * 255; B[j + 2] = clamp(o.m, 0, 1) * 255; B[j + 3] = clamp(o.e, 0, 1) * 255; }
      for (let y = 0; y < S; y++)for (let x = 0; x < S; x++) { const i = y * S + x, dx = (H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S]) * 1.6, dy = (H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x]) * 1.6, q = 1 / Math.hypot(dx, dy, 1); B[off + i * 4] = (-dx * q * .5 + .5) * 255; B[off + i * 4 + 1] = (-dy * q * .5 + .5) * 255; }
    }
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    const up = (d, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, f, S, S, L, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
    texA = up(A, gl.SRGB8_ALPHA8); texB = up(B, gl.RGBA8);
  }
  function tex2(w, h, fmt) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k + '_FILTER'], gl.LINEAR); for (const k of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + k], gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
  }
  const kill = o => { if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); } };
  function resize() {
    const dpr = window.devicePixelRatio || 1; let w = innerWidth * dpr, h = innerHeight * dpr; const q = Store.data.quality, cap = TOUCH ? (LITE ? 720 : 1080) : q === 'high' ? 1440 : 1080; if (h > cap) { w *= cap / h; h = cap; } w = Math.max(320, w | 0); h = Math.max(180, h | 0);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } aspect = w / h; const rw = Math.max(2, w * scale | 0), rh = Math.max(2, h * scale | 0); if (rw === RW && rh === RH) return; RW = rw; RH = rh;
    kill(hdr); kill(ldr); bloom.forEach(kill); bloom = []; if (depth) gl.deleteRenderbuffer(depth);
    hdr = tex2(rw, rh, colFmt); depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, rw, rh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    ldr = tex2(rw, rh, gl.RGBA8); let bw = rw, bh = rh; for (let i = 0; i < (LITE ? 5 : 6); i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); bloom.push(tex2(bw, bh, colFmt)); }
  }
  function init(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('WebGL2 wird von diesem Browser nicht unterstützt.');
    colFmt = gl.getExtension('EXT_color_buffer_float') ? gl.R11F_G11F_B10F : gl.RGBA8; gl.getExtension('OES_texture_float_linear');
    compile('inst', SH_INST_V, SH_INST_F); compile('lev', SH_LEV_V, SH_LEV_F); compile('instD', SH_INST_V, SH_DEPI); compile('levD', SH_LEV_V, SH_DEP); compile('sky', FSQ, SH_SKY); compile('part', SH_PART_V, SH_PART_F); compile('sign', SH_SIGN_V, SH_SIGN_F); compile('bright', FSQ, SH_BRIGHT); compile('up', FSQ, SH_UP); compile('comp', FSQ, SH_COMP); compile('fxaa', FSQ, SH_FXAA);
    vao0 = gl.createVertexArray(); mkBatch('box', boxMesh(1)); mkBatch('hi', boxMesh(LITE ? 2 : 3)); mkBatch('cyl', cylMesh(LITE ? 12 : 20)); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
    [pVao, pBuf] = quadInst(48); gl.bufferData(gl.ARRAY_BUFFER, pd.byteLength, gl.DYNAMIC_DRAW);[signVao, signBuf] = quadInst(48);
    makeTextures();
    shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    shFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
    if (Store.data.quality === 'low') scale = .6; resize();
  }
  // ---- Level-Upload ----
  function setLevel(verts, idx, chunks, th, signList) {
    theme = th; if (levelMesh) { gl.deleteVertexArray(levelMesh.vao); gl.deleteBuffer(levelMesh.vb); gl.deleteBuffer(levelMesh.ib); }
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); levelMesh = { vao, vb, ib, chunks };
    // Schilder-Atlas
    const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.textBaseline = 'middle'; let x = 8, y = 4; const rowH = 92; const dat = [];
    for (const s of signList) {
      g.font = '800 ' + (s.mono ? 56 : 62) + 'px ' + (s.mono ? 'Consolas,monospace' : '"Segoe UI","Arial Black",sans-serif'); const tw = Math.min(2000, Math.ceil(g.measureText(s.t).width) + 24); if (x + tw > 2040) { x = 8; y += rowH + 6; }
      g.shadowColor = '#fff'; g.shadowBlur = 5; g.fillStyle = '#fff'; g.fillText(s.t, x + 12, y + rowH / 2, 1976); const w = s.h * tw / rowH; s.w = w;
      dat.push(s.x, s.y, s.z, w, x / 2048, y / 2048, (x + tw) / 2048, (y + rowH) / 2048, s.c[0], s.c[1], s.c[2], s.h); x += tw + 8;
    }
    signs = dat.length / 12; gl.bindVertexArray(signVao); gl.bindBuffer(gl.ARRAY_BUFFER, signBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dat), gl.STATIC_DRAW);
    if (atlas) gl.deleteTexture(atlas); atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  // ---- Zeichenbefehle ----
  function begin() { for (const n in batches) batches[n].n = 0; pn = 0; lights.length = 0; }
  function inst(b, x, y, z, q, hx, hy, hz, r, m, mi = 0, taper = 0) {
    const B = batches[b]; if (B.n >= MAXI) return; const d = B.data; let o = B.n++ * IF; const c = m.c;
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = r; d[o + 4] = q[0]; d[o + 5] = q[1]; d[o + 6] = q[2]; d[o + 7] = q[3]; d[o + 8] = hx; d[o + 9] = hy; d[o + 10] = hz; d[o + 11] = taper; d[o + 12] = c[0]; d[o + 13] = c[1]; d[o + 14] = c[2]; d[o + 15] = m.e || 0; d[o + 16] = m.r === undefined ? .5 : m.r; d[o + 17] = m.m || 0; d[o + 18] = m.l === undefined ? -1 : m.l; d[o + 19] = mi;
  }
  function props(list, cx) { // statische Deko, vorberechnet
    for (let i = 0; i < list.length; i++) { const p = list[i]; if (Math.abs(p.x - cx) > 17 + p.ext + (p.z < 0 ? -p.z * .55 : 0)) continue; const B = batches[p.b]; if (B.n >= MAXI) continue; const d = B.data, s = p.d; let o = B.n++ * IF; for (let k = 0; k < IF; k++)d[o + k] = s[k]; }
  }
  function mkProp(b, x, y, z, q, hx, hy, hz, r, m, taper = 0) { const c = m.c; return { b, x, z, ext: Math.max(hx, hy), d: [x, y, z, r, ...q, hx, hy, hz, taper, c[0], c[1], c[2], m.e || 0, m.r === undefined ? .5 : m.r, m.m || 0, m.l === undefined ? -1 : m.l, 0] }; }
  function part(x, y, z, sx, sy, rot, type, seed, r, g, b, a) { if (pn >= PMAX) return; const o = pn++ * 12; pd[o] = x; pd[o + 1] = y; pd[o + 2] = z; pd[o + 3] = sx; pd[o + 4] = sy; pd[o + 5] = rot; pd[o + 6] = type; pd[o + 7] = seed; pd[o + 8] = r; pd[o + 9] = g; pd[o + 10] = b; pd[o + 11] = a; }
  function light(x, y, z, rad, r, g, b, prio = 0) { lights.push({ x, y, z, rad, r, g, b, p: prio }); }
  const limb = (b, x1, y1, z1, x2, y2, z2, r, m, mi, taper) => { const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, l = Math.hypot(dx, dy, dz); inst(b, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, Q.fromY(dx, dy, dz), r, l / 2 + r * .6, r, r, m, mi, taper); };

  const LPa = new Float32Array(64), LCa = new Float32Array(48), shkA = new Float32Array(16);
  function setCommon(p) {
    const u = p.u, t = theme; gl.uniform3fv(u.uSkyTop, t.top); gl.uniform3fv(u.uSkyHor, t.hor); gl.uniform3fv(u.uSkyBot, t.bot); gl.uniform3fv(u.uSun, t.sunN); if (u.uSunCol) gl.uniform3fv(u.uSunCol, t.sunC); gl.uniform3fv(u.uAccent, t.acc); gl.uniform1f(u.uTime, time);
    if (u.uCam) { gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uFog, t.fog); gl.uniform1f(u.uAmb, t.amb); gl.uniform1i(u.uNL, nl); gl.uniform4fv(u.uLP, LPa); gl.uniform3fv(u.uLC, LCa); gl.uniformMatrix4fv(u.uShM, false, shM); gl.uniform1i(u.uSh, 2); gl.uniform1i(u.uTA, 0); gl.uniform1i(u.uTB, 1); }
  }
  let nl = 0, shM;
  function drawInst() { for (const n in batches) { const b = batches[n]; if (!b.n) continue; gl.bindVertexArray(b.vao); gl.drawElementsInstanced(gl.TRIANGLES, b.cnt, gl.UNSIGNED_SHORT, 0, b.n); } }
  function drawLevel() { gl.bindVertexArray(levelMesh.vao); for (const c of levelMesh.chunks) if (c.x1 > cam.x - 24 && c.x0 < cam.x + 24) gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.o * 4); }
  function setCam(x, y, dist, shx = 0, shy = 0) {
    cam.x = x + shx; cam.y = y + shy; cam.z = dist; cam.eye = [cam.x, cam.y + 1.6, dist]; cam.basis = M4.basis([0, -1.6, -dist]); cam.vp = M4.mul(M4.persp(cam.fov, aspect, 2, 220), M4.view(cam.eye, cam.basis));
  }
  function project(x, y, z = 0) { const m = cam.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5), ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5 + .5)]; }
  function unproject(px, py) { const t = Math.tan(cam.fov / 2), nx = (px / innerWidth * 2 - 1) * t * aspect, ny = (1 - py / innerHeight * 2) * t, { r, u, f } = cam.basis, d = [0, 1, 2].map(i => f[i] + r[i] * nx + u[i] * ny), k = -cam.eye[2] / d[2]; return [cam.eye[0] + d[0] * k, cam.eye[1] + d[1] * k]; }

  function render(t) {
    time = t % 1000; if (!theme || !levelMesh) return; resize();
    // Lichter wählen
    for (const l of lights) l.s = Math.hypot(l.x - cam.x, (l.y - cam.y)) - l.p * 40 - l.rad; lights.sort((a, b) => a.s - b.s); nl = Math.min(LITE ? 7 : 16, lights.length);
    for (let i = 0; i < nl; i++) { const l = lights[i]; LPa.set([l.x, l.y, l.z, l.rad], i * 4); LCa.set([l.r, l.g, l.b], i * 3); }
    for (const n in batches) { const b = batches[n]; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.data, 0, b.n * IF); }
    // Schatten
    const sn = theme.sunN, bs = M4.basis([-sn[0], -sn[1], -sn[2]]), ext = 19, tx = ext * 2 / SH, dt = a => a[0] * cam.x + a[1] * cam.y; let lx = Math.round(dt(bs.r) / tx) * tx, ly = Math.round(dt(bs.u) / tx) * tx, lz = dt(bs.f);
    const e = [0, 1, 2].map(i => bs.r[i] * lx + bs.u[i] * ly + bs.f[i] * (lz - 40)); shM = M4.mul(M4.ortho(ext, ext, 1, 80), M4.view(e, bs));
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    gl.useProgram(prog.levD.p); gl.uniformMatrix4fv(prog.levD.u.uVP, false, shM); drawLevel(); gl.useProgram(prog.instD.p); gl.uniformMatrix4fv(prog.instD.u.uVP, false, shM); drawInst(); gl.disable(gl.POLYGON_OFFSET_FILL);
    // Szene
    gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.f); gl.viewport(0, 0, RW, RH); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texB); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(prog.lev.p); setCommon(prog.lev); gl.uniformMatrix4fv(prog.lev.u.uVP, false, cam.vp); gl.uniform3fv(prog.lev.u.uTint, theme.tint); gl.uniform3fv(prog.lev.u.uLiq, theme.liq); drawLevel();
    gl.enable(gl.CULL_FACE); gl.useProgram(prog.inst.p); setCommon(prog.inst); gl.uniformMatrix4fv(prog.inst.u.uVP, false, cam.vp); drawInst(); gl.disable(gl.CULL_FACE);
    const ks = prog.sky; gl.useProgram(ks.p); setCommon(ks); const tn = Math.tan(cam.fov / 2); gl.uniform2f(ks.u.uTan, tn * aspect, tn); gl.uniform3fv(ks.u.uBr, cam.basis.r); gl.uniform3fv(ks.u.uBu, cam.basis.u); gl.uniform3fv(ks.u.uBf, cam.basis.f); gl.uniform1f(ks.u.uScroll, cam.x); gl.uniform1i(ks.u.uKind, theme.kind); gl.bindVertexArray(vao0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (signs) { const p = prog.sign; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, cam.vp); gl.uniform1f(p.u.uTime, time); gl.uniform1i(p.u.uAt, 0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.bindVertexArray(signVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, signs); }
    if (pn) { gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pd, 0, pn * 12); gl.useProgram(prog.part.p); gl.uniformMatrix4fv(prog.part.u.uVP, false, cam.vp); gl.uniform1f(prog.part.u.uTime, time); gl.bindVertexArray(pVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pn); }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vao0);
    // Bloom
    let src = hdr; const pb = prog.bright; gl.useProgram(pb.p); gl.uniform1i(pb.u.uT, 0);
    for (let i = 0; i < bloom.length; i++) { const d = bloom[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.viewport(0, 0, d.w, d.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(pb.u.uPx, 1 / src.w, 1 / src.h); gl.uniform1f(pb.u.uTh, i ? 0 : .8); gl.drawArrays(gl.TRIANGLES, 0, 3); src = d; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const pu = prog.up; gl.useProgram(pu.p); gl.uniform1i(pu.u.uT, 0);
    for (let i = bloom.length - 1; i > 0; i--) { const s = bloom[i], d = bloom[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.viewport(0, 0, d.w, d.h); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform2f(pu.u.uPx, 1 / s.w, 1 / s.h); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
    // Komposition + FXAA
    const pc = prog.comp; gl.useProgram(pc.p); gl.bindFramebuffer(gl.FRAMEBUFFER, ldr.f); gl.viewport(0, 0, RW, RH); gl.bindTexture(gl.TEXTURE_2D, hdr.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bloom[0].t); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(pc.u.uT, 0); gl.uniform1i(pc.u.uB, 1);
    shkA.fill(0); post.shocks.slice(-4).forEach((s, i) => { const p = project(s.x, s.y); shkA.set([p[0], p[1], s.t * .9, s.p * (1 - s.t / .6)], i * 4); }); gl.uniform4fv(pc.u.uShk, shkA); gl.uniform1f(pc.u.uGl, post.glitch); gl.uniform1f(pc.u.uDmg, post.dmg); gl.uniform1f(pc.u.uFlash, post.flash); gl.uniform1f(pc.u.uFade, post.fade); gl.uniform1f(pc.u.uSlow, post.slow); gl.uniform1f(pc.u.uAsp, aspect); gl.uniform1f(pc.u.uTime, time); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(prog.fxaa.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, ldr.t); gl.uniform1i(prog.fxaa.u.uT, 0); gl.uniform2f(prog.fxaa.u.uPx, 1 / RW, 1 / RH); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // ---- Dynamische Auflösung: hält 60 FPS ----
  let acc = 0, cnt = 0, good = 0, ceil = 1, bad = 0, firstAvg = 0, hold = 0;
  function tune(dt) { const lim = Store.data.fps30 ? .0365 : .0186, hard = Store.data.fps30 ? .045 : .024;
    if (dt > .2) return; acc += dt; cnt++; if (cnt < 45) return; const avg = acc / cnt; stats.fps = Math.round(1 / avg); acc = cnt = 0; stats.scale = scale; stats.w = RW; stats.h = RH;
    const q = Store.data.quality; if (q === 'high' && !TOUCH) { scale = 1; return; } // am Handy regelt die Automatik auch bei "Maximal" if (q === 'low') { scale = .6; return; }
    if (hold-- > 0) return;
    if (scale >= 1) firstAvg = avg;
    // Bringt weniger Auflösung nichts, bremst nicht die Grafikkarte: dann zurück auf volle Schärfe
    if (scale < .75 && avg > lim && firstAvg > lim && avg > firstAvg * .88) { scale = 1; ceil = 1; hold = 30; bad = good = 0; return; }
    if (avg > lim) { good = 0; if (++bad > 1 || avg > hard) { bad = 0; ceil = scale; scale = Math.max(.5, scale - (avg > hard ? .15 : .08)); } }
    else { bad = 0; if (++good > 10 && scale < 1) { if (scale + .06 < ceil || good > 45) { scale = Math.min(1, scale + .06); good = 0; } } }
  }
  return { init, begin, inst, props, mkProp, part, light, limb, setLevel, setCam, project, unproject, render, tune, cam, post, stats, get gl() { return gl; }, get aspect() { return aspect; }, resetScale() { scale = 1; ceil = 1; } };
})();
