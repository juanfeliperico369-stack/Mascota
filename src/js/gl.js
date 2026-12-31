// El pintor: WebGL 2, sombra por escalones, tinta por casco invertido y diez maneras de dibujar.
const VERT = (piel) => `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=4) in float aM;
${piel ? 'layout(location=3) in vec3 aB; uniform mat4 uB[7];' : ''}
uniform mat4 uVP,uM; uniform float uInk,uT,uWind,uPlano; uniform vec3 uCam;
out vec3 vN,vP,vL,vQ; out vec4 vC; flat out float vM;
void main(){
  vL=aP; vC=aC; vQ=aN; vM=aM; mat4 m=uM;
  ${piel ? 'mat4 b=uB[int(aB.x)]*aB.z+uB[int(aB.y)]*(1.-aB.z); m=uM*b;' : ''}
  vec3 p=aP;
  vec4 w=m*vec4(p,1.); vec3 n=normalize(mat3(m)*aN);
  ${piel ? '' : 'float s=(1.-aC.a)*uWind; w.xyz+=vec3(sin(uT*1.7+aP.y*3.+aP.x*2.),sin(uT*2.3+aP.x*4.)*.5,cos(uT*1.3+aP.z*3.))*s*.07;'}
  float d=length(uCam-w.xyz);
  w.xyz+=n*uInk*clamp(d*.12,.5,3.);
  if(uPlano>.5){ w.x-=w.y*.42; w.z-=w.y*.3; w.y=.012; }
  vN=n; vP=w.xyz; gl_Position=uVP*w;
}`;
const RUIDO = `
${HASH}
uniform float uEst,uPx; uniform vec3 uTin;
float gris(vec3 c){return dot(c,vec3(.3,.59,.11));}
// tr: cuánta sombra hay (0 luz, 1 sombra). Cada estilo la dibuja a su manera.
vec3 pinta(vec3 c,float tr,vec2 q){
  int e=int(uEst+.5); vec2 g=q/uPx; vec3 so=c*mix(vec3(.62,.55,.78),uTin+.25,.3);
  if(e==0){ vec2 r=mat2(.8,-.6,.6,.8)*g/5.; float d=length(fract(r)-.5); float k=smoothstep(.5,.62,tr)+(1.-smoothstep(tr*.62-.06,tr*.62,d))*step(.12,tr); return mix(c,so,clamp(k,0.,1.)); }
  if(e==1){ float n=fb(g*.02)*.35+fb(g*.11)*.18; vec3 w=mix(c,so,smoothstep(.1,.95,tr+n-.2)); return mix(w,vec3(1.),.16+n*.22); }
  if(e==2){ float f=fract((g.x+g.y)/7.+sin(g.x*.02)*.4)-.5, f2=fract((g.x-g.y)/7.)-.5; float k=step(abs(f),tr*.34)*step(.1,tr)+step(abs(f2),(tr-.55)*.5); return mix(mix(vec3(.96,.93,.84),c,.35),uTin*.35,clamp(k,0.,1.)); }
  if(e==3){ float l=smoothstep(.12,.86,gris(c))-tr*.22; vec2 r=mat2(.7,-.7,.7,.7)*g/3.4; float d=length(fract(r)-.5); vec3 a=vec3(1.,.36,.47),b=vec3(.05,.33,.62); vec3 o=vec3(.97,.95,.9); o=mix(o,a,step(d,(1.-l)*.62)*.85+.12); return mix(o,b,step(length(fract(mat2(.96,.26,-.26,.96)*g/3.4)-.5),(.5-l)*1.25)*.92); }
  if(e==4){ float l=gris(c)*1.15-tr*.55; float rojo=smoothstep(.12,.3,c.r-max(c.g,c.b)); vec3 o=vec3(step(.34,l)*.55+step(.6,l)*.42); return mix(o+.03,vec3(.86,.1,.16),rojo*step(.2,l)); }
  if(e==5){ vec3 o=c*mix(.8,.3,tr); return o*o*.95+c*pow(1.-tr,5.)*.2; }
  if(e==6){ float n=ru(vec2(g.x*.09+g.y*.32,g.y*.09-g.x*.32)*2.4); vec3 w=mix(c,so,smoothstep(.2,.8,tr+n*.5-.25)); return mix(w,vec3(1.,.99,.96),step(.74,n)*.45+step(.9,ru(g*.8))*.35); }
  if(e==7){ return clamp(mix(c*1.12,c*vec3(.55,.42,.75),smoothstep(.42,.5,tr)),0.,1.); }
  if(e==8){ float d=h21(floor(g/3.)); vec3 w=mix(c,so,step(.35+d*.3,tr)); return floor(w*7.+.5)/7.; }
  float n=fb(g*.03); float l=gris(c)-tr*.3; vec3 p=mix(vec3(.28,.17,.1),vec3(.95,.86,.67),smoothstep(.05,.75,l)); return mix(p,c,.32)+(n-.5)*.09;
}
vec3 tinta(){int e=int(uEst+.5);return e==5?uTin*1.35+.25:e==9?vec3(.24,.13,.08):e==1?vec3(.24,.24,.36):e==3?vec3(.04,.2,.42):vec3(.085,.075,.15);}
`;
const FRAG = (piel) => CAB + `in vec3 vN,vP,vL,vQ; in vec4 vC; flat in float vM; out vec4 o; uniform vec3 uCam,uMult,uSol,uNie; uniform float uOut,uAmb,uBri,uNoche,uCorte,uMoja,uLejos,uHoy;
uniform sampler2DArray uMat; uniform sampler2D uEnv,uRef; uniform mat4 uM; uniform vec4 uFx,uAgua,uFoco[2]; uniform vec2 uMed; uniform float uPlano;
${RUIDO}${SOMBRA}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec3 env(vec3 d,float r){return textureLod(uEnv,vec2(atan(d.x,d.z)*.159155+.5,asin(clamp(d.y,-1.,1.))*.31831+.5),r).rgb*uHoy;}
// El material en ese punto: relieve en xy, rugosidad en z y huecos en w. Se mira por los tres lados y se mezclan.
vec4 mate(vec3 p,vec3 n,float k,float e,out vec3 rel){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec4 x=texture(uMat,vec3(p.zy*e,k)),y=texture(uMat,vec3(p.xz*e,k)),z=texture(uMat,vec3(p.xy*e,k));vec2 a=x.xy*2.-1.,b=y.xy*2.-1.,c=z.xy*2.-1.;rel=w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c,0.);return x*w.x+y*w.y+z*w.z;}
// Cáustica: la red de luz que devuelve el agua
float red(vec2 p){float a=0.;for(int i=0;i<2;i++){p=mat2(.8,.6,-.6,.8)*p*1.35+uT*vec2(.21,-.17);float n=abs(ru(p*1.6)-ru(p*1.6+vec2(5.2,uT*.4)));a+=pow(1.-n,9.);}return a*.5;}
${piel ? `uniform sampler2D uCara; uniform vec3 uC1,uC2,uC3; uniform float uPat,uTope;
vec3 dibujo(vec3 l){
  int p=int(uPat+.5); vec2 q=vec2(atan(l.x,l.z),l.y*2.); vec3 c=uC1;
  float vi=smoothstep(.62,.5,length(vec2(l.x*1.12,(l.y-.62)*1.05)))*step(0.,l.z);
  if(p==1)c=mix(c,uC2,step(.55,fb(l.xy*5.+l.z*3.)));
  else if(p==2)c=mix(c,uC2,step(.5,fract(l.y*5.+sin(l.x*6.+l.z*4.)*.35)));
  else if(p==3){vec3 g=floor(l*9.+sin(l.yzx*7.)*.8);float n=h21(g.xy+g.z*7.);c=mix(c,n>.5?uC2:uC3,step(.42,n)*.85);}
  else if(p==4)c=mix(c,uC2,step(.5,fract(l.x*1.9+.25+l.y*.3)));
  else if(p==5)c=mix(c,uC2,step(1.,mod(floor(l.x*4.4+l.y*4.4+.5)+floor(l.x*4.4-l.y*4.4+.5),2.)));
  else if(p==6){vec2 g=floor(q*vec2(1.6,1.6));float n=h21(g);vec2 f=abs(fract(q*1.6)-.5);c=n<.33?c:n<.66?uC2:uC3;c=mix(c,vec3(.12,.1,.2),step(.455,max(f.x,f.y))*step(.4,fract((q.x+q.y)*7.)));}
  else if(p==7)c=mix(c,uC2,smoothstep(.45,.7,fb(l.xy*4.+2.))*.8+step(.93,h21(floor(l.xy*38.)+floor(l.z*20.))));
  else if(p==8){float n=abs(fb(l.xy*2.6+l.z*1.7)-.5);c=mix(c,uC2,step(n,.022));}
  else if(p==9){float n=abs(ru(l.xy*5.+l.z*3.)-.5);c=mix(c,uC2,step(n,.05)*step(.4,fb(l.yx*3.)));}
  else if(p==10){float n=fb(l.xy*2.4+l.z);c=mix(uC1,mix(uC2,uC3,n),smoothstep(.35,.7,n));c+=step(.965,h21(floor(l.xy*46.)+floor(l.z*9.)))*(.6+.4*sin(uT*2.+l.x*40.));}
  else if(p==11)c=mix(c,uC2,step(length(fract(q*vec2(1.6,1.5)+vec2(step(1.,mod(q.y*1.5,2.))*.5,0.))-.5),.24));
  float cb=uTope-.47+.055*abs(sin(atan(l.x,l.z)*4.)), dc=l.y-cb;
  if(dc>0.){ vec2 e=vec2(atan(l.x,l.z)*3.2,(l.y-cb)*8.5); e.x+=step(1.,mod(e.y,2.))*.5; float k=length(fract(e)-vec2(.5,.15)); c=mix(c*vec3(.56,.46,.44),c*vec3(.4,.32,.34),smoothstep(.42,.5,k)); }
  if(abs(dc)<.017)c=vec3(.085,.075,.15);
  if(dc<0.&&p!=10&&p!=6)c=mix(c,mix(uC3,vec3(1.),.35),vi*.8);
  return c;
}` : ''}
vec3 aire(vec3 c){ return mix(c,uNie,clamp(smoothstep(-.35,-3.,vP.y)*.55+(1.-exp(-max(length(uCam-vP)-14.,0.)*.0032))*uLejos,0.,.7)*uFx.z); }
void main(){
  if(uCorte>-50.&&vP.y<uCorte+.015)discard;
  if(uOut>1.5&&abs(uEst-5.)<.5){ o=vec4(.0002,.0005,.003,1.); return; } if(uOut>.5){ o=vec4(aire(lin(tinta())),1.); return; }
  int m=int(vM+.5); vec3 n=normalize(vN),v=normalize(uCam-vP),rel=vec3(0.); vec4 t4=vec4(.5,.5,.6,1.); float cp=float(m);
  ${piel ? 'cp=6.; float es=.8;' : 'float es=m==1?.55:m==2?.7:m==4?1.6:m==5?.35:.9; if(m==5)cp=5.; if(m==8)cp=0.;'}
  if(uHoy>0.){ vec3 lp=vL; ${piel ? '' : 'if(m==5)lp=vP+vec3(uT*.09,0.,uT*.06);'} t4=mate(lp,normalize(vQ),cp,es,rel); }
  float fu=uFx.x*${piel ? '.3' : '(m==5?1.4:1.)'}; vec3 nr=normalize(n+mat3(uM)*rel*fu*.55); float ru0=mix(.6,t4.z,uFx.x), hu=mix(1.,smoothstep(.2,.85,t4.w),uFx.x*${piel ? '.25' : '.55'});
  float l=dot(nr,uLuz)*.5+.5; vec3 c=vC.rgb*uMult; float a=0.;
  ${piel ? `c=dibujo(vL); if(vC.a<.5)c*=vec3(.6,.5,.5); if(vL.z>0.){ vec4 t=texture(uCara,vec2(vL.x/1.8+.5,1.-vL.y/2.1)); float k=smoothstep(.0,.12,vL.z); c=mix(c,t.rgb/max(t.a,.001),t.a*k); a=t.a*k; }` : 'c*=mix(1.,.84+.24*t4.w,uFx.x*uHoy);'}
  float so=1.; if(uSK.x>.5){ so=tapa(vP+n*.03,1.7); so*=mix(1.,calado(vP),${piel ? '.3' : '.62'}); so=mix(1.,so,uSK.z); }
  // La sombra entra por el mismo escalón de siempre: cada estilo la dibuja con su trama
  float lz=l*mix(${piel ? '.6' : '.42'},1.,so)*mix(.86,1.,hu), tr=1.-smoothstep(${piel ? '.24,.7' : '.3,.66'},lz*uAmb+(1.-uAmb)*.5);
  tr=mix(tr,0.,max(uBri,a*.75)); if(m==8)tr*=.3; ${piel ? '' : 'if(m==5)tr*=.4;'}
  float mir=1.-max(dot(n,v),0.), b=pow(mir,3.)*step(.45,l);
  c=pinta(c,tr,gl_FragCoord.xy); vec3 L=lin(c);
  if(uHoy<=0.){ if(uEst<.5||uEst>5.5)c+=b*.22; o=vec4(lin(c),1.); return; }
  float cla=1.-tr, br=uFx.y*(1.-a); L*=mix(vec3(1.),uSol,.3+.45*cla);
  // Luz que entra y vuelve a salir: la piel se enciende donde empieza la sombra y las hojas a contraluz
  ${piel ? 'L+=lin(c)*vec3(.55,.16,.07)*smoothstep(0.,.45,tr)*(1.-smoothstep(.45,1.,tr))*(.4+.6*uFx.z)*(1.-a);' : 'if(m==4)L+=lin(c)*vec3(.9,1.1,.35)*pow(max(dot(-v,normalize(uLuz+n*.4)),0.)*.6+max(dot(-n,uLuz),0.)*.7,1.5)*so*.8*uFx.z;'}
  // Brillo por rugosidad (GGX), reflejo del panorama y borde de Fresnel
  vec3 hv=normalize(uLuz+v); float al=ru0*ru0,nh=max(dot(nr,hv),0.),dd=nh*nh*(al*al-1.)+1.,D=al*al/(3.1416*dd*dd+.0001); float metal=m==3?1.:0.; vec3 f0=mix(vec3(m==5?.05:.04),lin(vC.rgb),metal);
  float fre=pow(1.-max(dot(nr,v),0.),5.); vec3 F=f0+(1.-f0)*fre*(1.-ru0*.75); vec3 r=reflect(-v,nr), ev=env(r,ru0*5.5);
  float esp=min(D*${piel ? '.25' : '(m==1?.1:.22)'},4.)*max(dot(nr,uLuz),0.); if(uEst<.5||abs(uEst-7.)<.5)esp=mix(esp,smoothstep(.12,.2,esp)*.75,.6);
  L=mix(L,L*.45,metal*br); L+=esp*so*uSol*mix(vec3(1.),lin(vC.rgb),metal)*br*(1.-uNoche*.5)*${piel ? '.35' : '1.'}; L+=ev*F*hu*br*(m==3?1.1:m==1?.4:.8);
  L+=mix(env(n,5.),uSol,.35)*b*mix(.1,.2,cla)*(uEst>1.5&&uEst<4.5?.2:1.);
  // Reflejo planar: el piso lustrado y el agua muestran lo que tienen encima
  if(n.y>.8&&abs(vP.y-uAgua.w)<.035&&uMed.x>0.){ vec4 rf=texture(uRef,gl_FragCoord.xy*uMed+rel.xz*vec2(.02,.03)*(m==5?1.6:1.)); float k=(m==5?.34+.5*fre:m==1?(.1+.2*uMoja)*(1.-ru0*.5)+fre*.25:0.)*max(uFx.y,.35); L=mix(L,rf.rgb/max(rf.a,.01),k*rf.a); }
  float da=length(vP.xz-uAgua.xy); if(uAgua.z>0.&&da<3.4){ float k=smoothstep(3.4,.9,da)*uAgua.z*(m==5?.9:.55)*(vP.y>.3?1.:.4)*(1.-a*.8)*uFx.z; L+=pow(red(vP.xy*1.1+vP.zz*.7),2.)*k*mix(uSol,vec3(.4,.6,1.),uNoche)*lin(c+.25); }
  for(int i=0;i<2;i++)if(uFoco[i].w>0.){ vec3 q=uFoco[i].xyz-vP; float d2=dot(q,q); L+=lin(c)*vec3(1.6,1.,.42)*max(dot(n,q)/sqrt(d2)*.6+.4,0.)*uFoco[i].w/(1.+d2*1.7); }
  if(m==8)L=lin(vC.rgb)*mix(1.05,3.4,uNoche)*uMult.z;
  o=vec4(aire(L),1.);
}`;
const FONDO = CAB + `in vec2 q; out vec4 o; uniform vec3 uA,uZ,uH,uF,uSol; uniform vec2 uR,uSitio; uniform sampler2D uNub; uniform vec4 uFx; uniform float uAlba,uHayNub,uHoy; uniform float uX,uNoche,uT,uEsc,uLluvia;
${RUIDO}
float perfil(float x,float k){
  int e=int(uEsc+.5);
  if(e==1)return sin(x*2.2)*.09+sin(x*5.1+k)*.03;
  if(e==2){float f=fract(x*1.3+k);return (abs(f-.5)*-.5+.2)*(.5+h21(vec2(floor(x*1.3+k),k)));}
  if(e==3){float c=floor(x*7.+k*3.);return h21(vec2(c,k))*.16+step(.8,h21(vec2(c,k+4.)))*.1-.03+fb(vec2(x*.7,k))*.12;}
  if(e==4){float c=floor(x*3.+k);float r=h21(vec2(c,k))-.5;return .1+r*.2+(fract(x*3.+k)-.5)*r*.5;}
  if(e==8)return -.12+step(.62,h21(vec2(floor(x*5.),k)))*.2;
  if(e==9)return .16-abs(fract(x*.9+k*.37)-.5)*.5;
  return fb(vec2(x*1.7,k))*.34-.12;
}
void main(){
  vec2 p=q*.5+.5; float as=uR.x/uR.y; vec2 s=vec2((p.x-.5)*as,p.y);
  vec3 c=mix(uZ,uA,smoothstep(.25,1.,p.y+(fb(s*3.)-.5)*.12)); float tr=0.,bri=0.;
  // Dispersión en el aire: al amanecer y al atardecer el horizonte se queda sin azul, y hay un halo alrededor del sol
  vec2 lu=s-vec2(uSitio.x*min(as,1.6),uSitio.y); float d=length(lu); c=mix(c,c*uSol*1.12+vec3(.1,.03,0.),uAlba*smoothstep(1.05,.4,p.y)*uHoy); c+=uSol*uHoy*uFx.z*mix(.13,.08,uNoche)*pow(1./(1.+d*d*30.),1.5);
  float ast=mix(d,max(d,.155-length(lu-vec2(.045,.03))),uNoche); vec3 cl=mix(vec3(1.,.84,.3),vec3(.98,.95,.82),uNoche);
  {float k=smoothstep(.092,.089,ast);c=mix(c,cl,k);bri=k*mix(1.1,.7,uNoche);} c=mix(c,cl,(1.-uNoche)*.3*step(fract(atan(lu.y,lu.x)*2.546+uT*.03),.5)*smoothstep(.34,.1,d));
  if(uNoche>.3){vec2 g=s*26.+vec2(uX*.02,0.);vec2 i=floor(g);float r=h21(i);c+=step(.9,r)*smoothstep(.16,.04,length(fract(g)-.5))*(.6+.4*sin(uT*2.+r*60.))*uNoche;}
  float kn;
  if(uHayNub>.5){ vec4 w=texture(uNub,p); kn=smoothstep(.2,.42,w.g); float lz=smoothstep(.25,.75,w.r/max(uHoy,.01)); lz=mix(lz,floor(lz*3.+.5)/3.,.55); vec3 cn=mix(mix(uZ,uA,.4)*.86,mix(vec3(1.),uSol*1.05,uAlba),lz); cn=mix(cn,mix(uZ,uA,.35)*(.8+.7*lz),uNoche*.85); kn*=1.-(1.-uNoche)*smoothstep(.17,.09,d); c=mix(c,cn,kn*.93); bri*=1.-kn; }
  else { float nu=fb(vec2(s.x*2.2+uX*.03+uT*.012,s.y*5.)); kn=smoothstep(.56,.6,nu)*smoothstep(.42,.6,p.y)*(1.-smoothstep(.8,.98,p.y)); c=mix(c,mix(vec3(1.),uZ,uNoche*.75),kn*.8); }
  // El Árbol Infinito, lejos: un tronco que se abre en dos y en dos otra vez
  float tx=s.x+uX*.018-.55; float w=.05+pow(max(.62-p.y,0.),2.)*.35;
  float ar=smoothstep(w+.004,w,abs(tx))*step(p.y,.8); for(int i=0;i<2;i++){float f=float(i),y0=.46+f*.09,yy=p.y-y0,b=abs(abs(tx+f*.03)-pow(max(yy,0.),.7)*(.62-f*.2)); ar=max(ar,smoothstep(.024,.02,b)*step(0.,yy)*step(yy,.3));}
  float co=fb(vec2(tx*7.,p.y*9.)); ar=max(ar,smoothstep(.01,-.01,length(vec2(tx*.82,(p.y-.88)*1.35))-.3-(co-.5)*.42));
  {vec3 ho=mix(uH,uZ,.62);ho=mix(ho,mix(uH,vec3(1.,.86,.4),.6),smoothstep(.3,.06,d)*(1.-uNoche)*uHoy*.8);c=mix(c,ho,ar*(.85-.4*smoothstep(.2,.08,d)*(1.-uNoche)));bri*=1.-ar;}
  for(int i=0;i<3;i++){float f=float(i);float x=s.x*(1.+f*.2)+uX*(.03+f*.03)+f*9.;float h=.46-f*.085+perfil(x,f*3.+1.);float m=smoothstep(h+.003,h,p.y);vec3 hc=mix(mix(uZ,uH,.35+f*.28),uF,f*.12);float bo=smoothstep(h-.012,h-.008,p.y);c=mix(c,hc,m);tr=mix(tr,.25+.4*smoothstep(h,h-.2,p.y),m);c=mix(c,tinta(),m*bo*(.35+f*.25));bri*=1.-m;
    float ni=m*smoothstep(h-.02,h-.3,p.y)*(.35+.65*fb(vec2(x*1.3-uT*.02,p.y*4.+f*5.)))*uHoy*uFx.z;c=mix(c,mix(uZ,c,.25),ni*.42);tr*=1.-ni*.7;}
  if(uLluvia>.01){float r=step(.985,h21(vec2(floor(s.x*90.+s.y*14.),floor(s.y*5.+uT*7.))));c=mix(c,vec3(.85,.93,1.),r*uLluvia*.7);}
  o=vec4(pow(max(pinta(c,tr*(1.-kn),gl_FragCoord.xy),0.),vec3(2.2))*(1.+bri*uHoy*uFx.z),1.);
}`;
// Láminas: dibujos planos (pincel, píxel o letra) puestos de pie en el mundo, con profundidad, sombra, luz y niebla como lo demás
const VLAM = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; uniform mat4 uVP,uM; out vec2 vU; out vec3 vP; void main(){vU=vec2(aP.x+.5,1.-aP.y);vec4 w=uM*vec4(aP,0.,1.);vP=w.xyz;gl_Position=uVP*w;}`;
const FLAM = CAB + `in vec2 vU; in vec3 vP; out vec4 o; uniform sampler2D uCar; uniform vec3 uCam,uMult,uSol,uNie; uniform vec4 uFx; uniform float uBri,uCorte,uLejos;
${RUIDO}${SOMBRA}
void main(){ if(uCorte>-50.&&vP.y<uCorte+.015)discard; vec4 t=texture(uCar,vU); float a=clamp((t.a-.5)/max(fwidth(t.a),.001)+.5,0.,1.); if(a<.02)discard; vec3 c=t.rgb/max(t.a,.01)*uMult;
  float so=1.; if(uSK.x>.5)so=mix(1.,tapa(vP+vec3(0.,0.,.06),1.7),uSK.z*(1.-uBri)); c=mix(pinta(c,(1.-so)*.7+.05,gl_FragCoord.xy),c,uBri*.8);
  vec3 L=pow(max(c,0.),vec3(2.2))*mix(vec3(1.),uSol,.4*(1.-uBri))*(1.+uBri*1.4);
  L=mix(L,uNie,clamp((1.-exp(-max(length(uCam-vP)-14.,0.)*.0032))*uLejos,0.,.7)*uFx.z); o=vec4(L,a); }`;
const FLAMS = '#version 300 es\nprecision mediump float; in vec2 vU; uniform sampler2D uCar; void main(){if(texture(uCar,vU).a<.5)discard;}';
const UNIDAD = { uCar: 9, uCara: 0, uSom: 1, uMat: 2, uEnv: 3, uRef: 4, uNub: 5, uImg: 5, uProf: 6, uAireT: 7, uHaloT: 8 };
const GL = {
  ok: false, est: 0, tin: [.2, .5, .4], cal: 2, tope: 2, suave: 1, cola: [], lienzos: new Map(), n: 0, brisa: 1, laminas: new Set(),
  abre(lienzo) {
    const g = this.g = lienzo.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' }); this.c = lienzo; if (!g) return false;
    this.arma(); lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); lienzo.addEventListener('webglcontextrestored', () => { this.arma(); this.vuelve && this.vuelve(); });
    return true;
  },
  arma() {
    const g = this.g; this.lienzos.clear(); this.envK = ''; this.nubK = ''; this.hdr = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    const FS = '#version 300 es\nprecision mediump float; void main(){}';
    this.p = { est: this.prog(VERT(0), FRAG(0)), piel: this.prog(VERT(1), FRAG(1)), fondo: this.prog(VPLANO, FONDO), som: this.prog(VERT(0), FS), somP: this.prog(VERT(1), FS), nubes: this.prog(VPLANO, NUBES), env: this.prog(VPLANO, PANORAMA), aire: this.prog(VPLANO, AIRE), halo: this.prog(VPLANO, HALO), revela: this.prog(VPLANO, REVELA), lam: this.prog(VLAM, FLAM), lamS: this.prog(VLAM, FLAMS), mota: this.prog(VMOTA, FMOTA) };
    this.cuad = g.createVertexArray(); g.bindVertexArray(this.cuad); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); this.nada = g.createVertexArray(); this.vLam = g.createVertexArray(); g.bindVertexArray(this.vLam); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-.5, 0, .5, 0, -.5, 1, .5, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
    this.tex = this.textura(1, 1); this.negra = this.textura(1, 1); g.bindTexture(g.TEXTURE_2D, this.negra); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
    // La sombra: un mapa de profundidad que compara solo
    this.som = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.som); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, 1024, 1024); this.param(g.TEXTURE_2D, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL);
    this.somF = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.somF); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.som, 0); g.drawBuffers([g.NONE]);
    this.env = this.textura(128, 64, 0, true); this.envF = this.marco(this.env);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); this.hornea(); for (const l of this.laminas) this.sube(l); this.ok = true;
  },
  param(t, f, w) { const g = this.g; w = w || g.CLAMP_TO_EDGE; g.texParameteri(t, g.TEXTURE_MIN_FILTER, f); g.texParameteri(t, g.TEXTURE_MAG_FILTER, f === g.NEAREST ? f : g.LINEAR); g.texParameteri(t, g.TEXTURE_WRAP_S, w); g.texParameteri(t, g.TEXTURE_WRAP_T, w); },
  /** Textura de color; con luz alta si el equipo la deja pintar. */
  textura(w, h, bytes = 1, niveles) { const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); const alta = !bytes && this.hdr; g.texImage2D(g.TEXTURE_2D, 0, alta ? g.RGBA16F : g.RGBA8, w, h, 0, g.RGBA, alta ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); this.param(g.TEXTURE_2D, niveles ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (niveles) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); return t; },
  marco(t) { const g = this.g, f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return f; },
  /** Pinta una vez las ocho texturas de material. */
  hornea() {
    const g = this.g, P = this.p.mat = this.prog(VPLANO, TEXTURA); this.mat = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D_ARRAY, this.mat); g.texStorage3D(g.TEXTURE_2D_ARRAY, 9, g.RGBA8, 256, 256, 8); this.param(g.TEXTURE_2D_ARRAY, g.LINEAR_MIPMAP_LINEAR, g.REPEAT);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, 256, 256); g.useProgram(P.p); g.disable(g.DEPTH_TEST); g.bindVertexArray(this.cuad); for (let i = 0; i < 8; i++) { g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, this.mat, 0, i); g.uniform1f(P.u.uCapa, i); g.drawArrays(g.TRIANGLES, 0, 3); }
    g.enable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); g.generateMipmap(g.TEXTURE_2D_ARRAY);
  },
  prog(v, f) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = g.getUniformLocation(p, a.name); if (k in UNIDAD) g.uniform1i(u[k], UNIDAD[k]); } return { p, u };
  },
  /** Sube una malla {p,n,c,b?,i}. Se guarda para poder volver a subirla si el equipo pierde el contexto. */
  malla(m, viejo) {
    const g = this.g; if (viejo) this.suelta(viejo); const o = { m, n: m.i.length, piel: !!m.b, bufs: [] }; o.v = g.createVertexArray(); g.bindVertexArray(o.v);
    const sube = (loc, d, n, t = g.FLOAT, nor = false) => { const b = g.createBuffer(); o.bufs.push(b); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, n, t, nor, 0, 0); };
    const ma = new Uint8Array(m.p.length / 3); if (!m.b) for (let i = 0; i < ma.length; i++) ma[i] = materia(m.c[i * 4], m.c[i * 4 + 1], m.c[i * 4 + 2], m.c[i * 4 + 3]);
    sube(0, new Float32Array(m.p), 3); sube(1, new Float32Array(m.n), 3); sube(2, new Uint8Array(m.c.map((x) => Math.round(lim(x) * 255))), 4, g.UNSIGNED_BYTE, true); if (m.b) sube(3, new Float32Array(m.b), 3); sube(4, ma, 1, g.UNSIGNED_BYTE);
    const b = g.createBuffer(); o.bufs.push(b); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), g.STATIC_DRAW); g.bindVertexArray(null); return o;
  },
  /** Una lámina a partir de un lienzo. `pix` la deja en cuadritos nítidos; si no, usa niveles para verse limpia de lejos. */
  lamina(lienzo, pix) { const l = { lam: 1, v: 1, lienzo, pix }; this.laminas.add(l); this.sube(l); return l; },
  sube(l) { const g = this.g; l.t = g.createTexture(); g.activeTexture(g.TEXTURE9); g.bindTexture(g.TEXTURE_2D, l.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, l.lienzo); this.param(g.TEXTURE_2D, l.pix ? g.NEAREST : g.LINEAR_MIPMAP_LINEAR); if (!l.pix) g.generateMipmap(g.TEXTURE_2D); },
  quita(l) { if (l && this.laminas.delete(l)) { this.g.deleteTexture(l.t); l.v = 0; } },
  suelta(o) { const g = this.g; if (!o || !o.v) return; g.deleteVertexArray(o.v); o.bufs.forEach((b) => g.deleteBuffer(b)); o.v = null; },
  /** Los lienzos de trabajo para un tamaño. Se guardan los tres últimos: la escena, la foto y la miniatura. */
  lienzo(w, h) {
    const g = this.g, k = w + 'x' + h; let o = this.lienzos.get(k); if (o) { this.lienzos.delete(k); this.lienzos.set(k, o); return o; }
    while (this.lienzos.size > 2) { const [q, v] = this.lienzos.entries().next().value; v.t.forEach((t) => g.deleteTexture(t)); v.r.forEach((r) => g.deleteRenderbuffer(r)); v.f.forEach((f) => g.deleteFramebuffer(f)); this.lienzos.delete(q); }
    const mitad = [Math.max(1, w >> 1), Math.max(1, h >> 1)], cuarto = [Math.max(1, w >> 2), Math.max(1, h >> 2)]; o = { t: [], r: [], f: [], mitad, cuarto }; const fm = this.hdr ? g.RGBA16F : g.RGBA8, nm = Math.min(4, (g.getInternalformatParameter(g.RENDERBUFFER, fm, g.SAMPLES) || [0])[0] || 0);
    const rb = (f, a, b, n) => { const r = g.createRenderbuffer(); o.r.push(r); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, a, b); return r; }, tx = (a, b, by) => { const t = this.textura(a, b, by); o.t.push(t); const f = this.marco(t); o.f.push(f); return { t, f }; };
    o.msf = g.createFramebuffer(); o.f.push(o.msf); const c = rb(fm, w, h, nm), d = rb(g.DEPTH_COMPONENT24, w, h, nm); g.bindFramebuffer(g.FRAMEBUFFER, o.msf); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, c); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d);
    o.col = tx(w, h, 0); o.prof = g.createTexture(); o.t.push(o.prof); g.bindTexture(g.TEXTURE_2D, o.prof); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, w, h); this.param(g.TEXTURE_2D, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, o.col.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, o.prof, 0);
    o.ref = tx(...mitad, 0); const rd = rb(g.DEPTH_COMPONENT16, ...mitad, 0); g.bindFramebuffer(g.FRAMEBUFFER, o.ref.f); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rd); o.aire = tx(...mitad, 1); o.h1 = tx(...cuarto, 0); o.h2 = tx(...cuarto, 0); o.nub = tx(...cuarto, 1); this.lienzos.set(k, o); return o;
  },
  /** Empieza un cuadro. Lo que se pone queda en cola y se pinta todo junto en `cierra`. luz: ver luzDe; `piso` si hay suelo que reciba sombra. */
  cuadro(cam, w, h, luz, pixel) { this.cam = cam; this.luz = { sol: [1, 1, 1], alba: 0, sitio: [.13, .8], noche: 0, fuerza: 1, ...luz }; this.px = pixel; this.w = w; this.h = h; this.cola = []; this.fon = null; this.mot = null; },
  fondo(f) { this.fon = f; },
  pon(ma, m, o = {}) { if (ma.v) this.cola.push([ma, m, o]); },
  motas(o) { this.mot = o; },
  comun(P) { const g = this.g, u = P.u, l = this.luz; g.useProgram(P.p); g.uniform1f(u.uEst, this.est); g.uniform1f(u.uPx, this.px); g.uniform3fv(u.uTin, this.tin); g.uniform4fv(u.uFx, ACEPTA[this.est]); g.uniform3fv(u.uSol, l.sol); g.uniform3fv(u.uLuz, l.d); g.uniform1f(u.uNoche, l.noche); g.uniform1f(u.uT, this.cam.t); g.uniform1f(u.uHoy, this.cal ? 1 : 0); g.uniform1f(u.uAlba, l.alba); g.uniform2fv(u.uSitio, l.sitio); },
  une(n, t, c) { const g = this.g; g.activeTexture(g.TEXTURE0 + n); g.bindTexture(c || g.TEXTURE_2D, t); },
  tercio() { const g = this.g; g.bindVertexArray(this.cuad); g.drawArrays(g.TRIANGLES, 0, 3); },
  colores(P) { const g = this.g, f = this.fon; g.uniform3fv(P.u.uA, f.a); g.uniform3fv(P.u.uZ, f.z); g.uniform3fv(P.u.uH, f.h); g.uniform3fv(P.u.uF, f.f); g.uniform2f(P.u.uR, this.w, this.h); g.uniform1f(P.u.uX, f.x); },
  /** Una pieza. modo: 0 escena, 1 reflejo, 2 sombra. */
  pieza([ma, m, o], modo, vp) {
    const g = this.g, P = ma.lam ? this.p[modo === 2 ? 'lamS' : 'lam'] : modo === 2 ? ma.piel ? this.p.somP : this.p.som : ma.piel ? this.p.piel : this.p.est, u = P.u, c = this.cam; if (this.ultP !== P) { this.ultP = P; this.comun(P); g.uniformMatrix4fv(u.uVP, false, vp); g.uniform3fv(u.uCam, c.e); g.uniform1f(u.uAmb, this.luz.a); if (modo < 2) { const A = this.agua; g.uniformMatrix4fv(u.uSM, false, this.sm); g.uniform3f(u.uSK, this.conSom ? 1 : 0, 0, this.luz.fuerza); g.uniform4fv(u.uAgua, A); g.uniform2f(u.uMed, modo ? 0 : this.conRef ? 1 / this.w : 0, 1 / this.h); g.uniform1f(u.uCorte, modo ? A[3] : -99); g.uniform1f(u.uMoja, this.luz.moja || 0); g.uniform1f(u.uLejos, this.luz.lejos || 0); g.uniform3fv(u.uNie, this.nie); g.uniform4fv(u.uFoco, this.focos); } }
    g.uniformMatrix4fv(u.uM, false, m); g.uniform1f(u.uWind, (o.viento ?? 1) * this.brisa); g.uniform1f(u.uBri, o.brillo || 0); g.uniform3fv(u.uMult, o.mult || [1, 1, 1]);
    if (ma.lam) { this.une(9, ma.t); g.bindVertexArray(this.vLam); g.disable(g.CULL_FACE); if (!modo) { g.enable(g.SAMPLE_ALPHA_TO_COVERAGE); g.colorMask(true, true, true, false); } g.drawArrays(g.TRIANGLE_STRIP, 0, 4); if (!modo) { g.disable(g.SAMPLE_ALPHA_TO_COVERAGE); g.colorMask(true, true, true, true); } if (modo !== 2) g.enable(g.CULL_FACE); return; }
    if (ma.piel) { g.uniformMatrix4fv(u.uB, false, o.huesos); g.uniform3fv(u.uC1, o.piel.a); g.uniform3fv(u.uC2, o.piel.b); g.uniform3fv(u.uC3, o.piel.c); g.uniform1f(u.uPat, o.piel.p); g.uniform1f(u.uTope, o.piel.tope); }
    g.bindVertexArray(ma.v); const tira = () => g.drawElements(g.TRIANGLES, ma.n, g.UNSIGNED_INT, 0); g.uniform1f(u.uPlano, 0); g.uniform1f(u.uInk, 0); g.uniform1f(u.uOut, 0); if (modo) { tira(); return; }
    if (o.sombra && !this.conSom) { g.uniform1f(u.uPlano, 1); g.uniform1f(u.uOut, 2); g.disable(g.CULL_FACE); tira(); g.enable(g.CULL_FACE); g.uniform1f(u.uPlano, 0); g.uniform1f(u.uOut, 0); }
    if (o.doble) g.disable(g.CULL_FACE); tira(); if (o.doble) g.enable(g.CULL_FACE);
    if (o.ink !== 0) { const k = [1, .55, .7, .8, 1.5, 1.1, .8, 2.1, 1.2, .8][this.est | 0]; g.uniform1f(u.uInk, (o.ink ?? .022) * k); g.uniform1f(u.uOut, 1); g.cullFace(g.FRONT); tira(); g.cullFace(g.BACK); }
  },
  /** Los pasos del cuadro, en orden: sombra, panorama, nubes, reflejo, escena, aire, resplandor y revelado. */
  cierra() {
    const g = this.g, c = this.cam, L = this.luz, w = this.w, h = this.h, B = this.lienzo(w, h), cal = this.cal, f = this.fon, piso = !!L.piso; this.ultP = null; this.n++;
    this.une(1, null); this.une(4, this.negra); this.une(5, null); this.une(6, null); this.une(7, null); this.une(8, null); this.agua = L.agua || [0, 0, 0, .005]; this.focos = new Float32Array(L.focos || 8); this.sm = this.sm || M.uno(); this.conSom = cal > 0 && piso; this.conRef = cal > 1 && piso && !L.lejos;
    const nie = f ? mezC(f.z, f.h, .3) : [.8, .85, .85]; this.nie = nie.map((v) => v ** 2.2);
    if (this.conSom) { // El encuadre de la sombra se mueve de punto en punto para que el borde no tiemble
      const r = L.ancho || 7, e = V.sum(V.esc(L.d, 24), [c.e[0], .8, 0]), v = M.mira(e, [c.e[0], .8, 0]), k = 2 * r / 1024; v[12] = Math.round(v[12] / k) * k; v[13] = Math.round(v[13] / k) * k; const o = new Float32Array([1 / r, 0, 0, 0, 0, 1 / Math.min(r, 9), 0, 0, 0, 0, -2 / 47, 0, 0, 0, -49 / 47, 1]); this.sm = M.por(o, v);
      g.bindFramebuffer(g.FRAMEBUFFER, this.somF); g.viewport(0, 0, 1024, 1024); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(2, 4); g.disable(g.CULL_FACE); for (const p of this.cola) this.pieza(p, 2, this.sm); g.enable(g.CULL_FACE); g.disable(g.POLYGON_OFFSET_FILL); this.ultP = null;
    }
    this.une(1, this.som); this.une(0, this.tex); this.une(2, this.mat, g.TEXTURE_2D_ARRAY); g.clearColor(0, 0, 0, 0);
    if (cal) { const F = f || FONDO_R(0), k = [F.a, F.z, L.d, L.noche].flat().map((x) => Math.round(x * 24)).join(); if (k !== this.envK) { this.envK = k; const P = this.p.env, guarda = this.fon; this.fon = F; this.une(3, null); g.bindFramebuffer(g.FRAMEBUFFER, this.envF); g.viewport(0, 0, 128, 64); g.disable(g.DEPTH_TEST); this.comun(P); this.colores(P); this.tercio(); g.enable(g.DEPTH_TEST); this.une(3, this.env); g.generateMipmap(g.TEXTURE_2D); this.fon = guarda; } }
    this.une(3, this.env); const nubes = cal > 0 && !!f; if (nubes && !(piso && this.n % 2 && B.conNub)) { const P = this.p.nubes; B.conNub = 1; g.bindFramebuffer(g.FRAMEBUFFER, B.nub.f); g.viewport(0, 0, ...B.cuarto); g.disable(g.DEPTH_TEST); this.comun(P); this.colores(P); g.uniform1f(P.u.uT, f.t); this.tercio(); g.enable(g.DEPTH_TEST); }
    if (this.conRef) { const y = this.agua[3], R = M.uno(); R[5] = -1; R[13] = 2 * y; const vp = M.por(c.vp, R); g.bindFramebuffer(g.FRAMEBUFFER, B.ref.f); g.viewport(0, 0, ...B.mitad); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.frontFace(g.CW); this.ultP = null; for (const p of this.cola) this.pieza(p, 1, vp); g.frontFace(g.CCW); this.une(4, B.ref.t); }
    g.bindFramebuffer(g.FRAMEBUFFER, B.msf); g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); this.ultP = null;
    if (f) { const P = this.p.fondo; this.une(5, B.nub.t); this.comun(P); this.colores(P); g.uniform1f(P.u.uNoche, f.noche); g.uniform1f(P.u.uT, f.t); g.uniform1f(P.u.uEsc, f.esc); g.uniform1f(P.u.uLluvia, f.lluvia || 0); g.uniform1f(P.u.uHayNub, nubes ? 1 : 0); g.depthMask(false); this.tercio(); g.depthMask(true); }
    for (const p of this.cola) this.pieza(p, 0, c.vp);
    if (this.mot && cal) { const P = this.p.mota, o = this.mot; this.comun(P); g.uniformMatrix4fv(P.u.uVP, false, c.vp); g.uniform4f(P.u.uCaja, o.x, o.ancho, 1.9, 5); g.uniform1f(P.u.uClase, o.clase); g.uniform1f(P.u.uLluvia, o.lluvia); g.uniform1f(P.u.uEsca, h * 1.33); g.uniform3fv(P.u.uHoja, o.hoja); g.uniform3fv(P.u.uInk, [.085, .075, .15]); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE); g.depthMask(false); g.bindVertexArray(this.nada); g.drawArrays(g.POINTS, 0, cal > 1 ? 90 : 72); g.depthMask(true); g.disable(g.BLEND); }
    this.une(5, null); g.bindFramebuffer(g.READ_FRAMEBUFFER, B.msf); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, B.col.f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT | (cal > 1 ? g.DEPTH_BUFFER_BIT : 0), g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); g.disable(g.DEPTH_TEST);
    const rayo = (P) => { const n = c.n || .5, z = c.f || 160, u = P.u; g.uniform3fv(u.uE, c.e); g.uniform3fv(u.uR0, this.r0); g.uniform3fv(u.uRx, this.rx); g.uniform3fv(u.uRy, this.ry); g.uniform2f(u.uNF, n, z); };
    const conAire = cal > 1 && piso, conHalo = cal > 0 && !!f; if (conAire) { const i = inversa(c.vp), z = c.f || 160, e = (x, y) => V.esc(V.res(M.punto(i, [x, y, 1]), c.e), 1 / z); this.r0 = e(-1, -1); this.rx = V.res(e(1, -1), this.r0); this.ry = V.res(e(-1, 1), this.r0); const P = this.p.aire; g.bindFramebuffer(g.FRAMEBUFFER, B.aire.f); g.viewport(0, 0, ...B.mitad); this.une(6, B.prof); this.comun(P); rayo(P); g.uniformMatrix4fv(P.u.uSM, false, this.sm); g.uniform2f(P.u.uPaso, w / h, 0); this.tercio(); }
    if (conHalo) { const P = this.p.halo; this.comun(P); g.viewport(0, 0, ...B.cuarto); const [a, b] = B.cuarto; for (const [de, a1, x, y, k] of [[B.col.t, B.h1.f, 1 / a, 0, this.hdr ? 1.02 : .93], [B.h1.t, B.h2.f, 0, 1 / b, 0]]) { g.bindFramebuffer(g.FRAMEBUFFER, a1); this.une(5, de); g.uniform2f(P.u.uPaso, x, y); g.uniform1f(P.u.uCorta, k); this.tercio(); } }
    const P = this.p.revela, u = P.u, mov = conAire && L.mueve && this.antes && Math.abs(this.antesX - c.e[0]) > .004; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.clear(g.COLOR_BUFFER_BIT); this.une(5, B.col.t); this.une(6, B.prof); if (conAire) this.une(7, B.aire.t); if (conHalo) this.une(8, B.h2.t); this.comun(P); if (!cal) g.uniform4f(u.uFx, 0, 0, 0, 0); if (conAire) rayo(P);
    g.uniform1f(u.uMov, mov ? 1 : 0); if (mov) g.uniformMatrix4fv(u.uAntes, false, this.antes); g.uniform1f(u.uHayAire, conAire ? 1 : 0); g.uniform1f(u.uHayHalo, conHalo ? 1 : 0); g.uniform1f(u.uSuave, this.suave); g.uniform2f(u.uPaso, 1 / B.mitad[0], 1 / B.mitad[1]); g.uniform3fv(u.uNie, this.nie); this.tercio(); g.enable(g.DEPTH_TEST); if (piso) { this.antes = c.vp; this.antesX = c.e[0]; }
  },
  cara(lienzo) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, lienzo); }
};
