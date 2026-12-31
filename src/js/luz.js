// La luz: el sol y la luna por hora, los materiales y los pasos de imagen. Todo sale de fórmulas; aquí no hay fotos.
/** De dónde viene la luz a una hora. Junto al horizonte cruza más aire y se vuelve naranja (dispersión de Rayleigh). */
function luzDe(hora, noche) {
  const luna = noche > .5, t = luna ? ((hora + 6) % 24) / 12 : (hora - 6) / 12.5, u = lim(t, .04, .96), x = -Math.cos(Math.PI * u), y = Math.sin(Math.PI * u), m = 1 / (y + .12), alba = luna ? 0 : 1 - Math.exp(-Math.max(0, m - 1.05) * .32);
  return { d: V.uni([x * .85, .5 + y * .45, .62]), sol: luna ? [.8, .9, 1.12] : [.008, .045, .13].map((b) => Math.exp(-b * Math.max(0, m - .9))), alba, sitio: [x * .3, .64 + y * .16], fuerza: suave(.04, .3, Math.abs(noche - .5)) };
}
/** Qué material es cada color de la paleta: 0 pintura, 1 madera, 2 piedra, 3 metal, 4 hoja, 5 agua, 6 tela, 7 loza, 8 luz propia. */
const MATERIA = {}; Object.entries({
  1: ['#B98355', '#8F5E3C', '#D9A873', '#6E4A35', '#8A5A3A', '#A87B45', '#C79A5B', '#8A6236', '#C98B4E'], 2: ['#9AA0AB', '#5B3A2A', '#E9D9B8'], 3: ['#8C93A5'], 4: ['#3C9E6B', '#5DBB63', '#2C7A5C', '#57B86A', '#3C8E4F'],
  5: ['#64C6E8', '#D8F5FF', '#8FDCF5', '#8FDCF5'], 6: ['#F3A7C3', '#F6EBD2', '#E9C27A'], 7: ['#CFEFF5', '#BFE9F0', '#E9A23B', '#C97B3A', '#8E3B46'], 8: ['#FFE07A', '#FFE9A0', '#A8F0C6']
}).forEach(([k, l]) => l.forEach((h) => { MATERIA[parseInt(h.slice(1), 16)] = +k; }));
const materia = (r, g, b, a) => a < .5 ? 4 : MATERIA[Math.round(r * 255) << 16 | Math.round(g * 255) << 8 | Math.round(b * 255)] || 0;
// Cuánto acepta cada estilo: relieve, brillo, aire (rayos, niebla, resplandor) y etalonaje. Así cada dibujo sigue siendo el suyo.
const ACEPTA = [[.8, .7, 1, 1], [.5, .22, .8, .6], [.7, .12, .35, .3], [.5, .12, .3, .2], [.5, .35, .5, .25], [.6, 1, 1, .9], [.8, .2, .7, .7], [.6, 1, 1, 1], [.4, .5, .6, .7], [.8, .25, .7, .5]];
/** Inversa de una matriz de 4 por 4. */
function inversa(m) {
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[4 + r], m[8 + r], m[12 + r], +(r === 0), +(r === 1), +(r === 2), +(r === 3)]);
  for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c] || 1e-9; for (let k = 0; k < 8; k++) a[c][k] /= d; for (let r = 0; r < 4; r++) if (r !== c) { const f = a[r][c]; for (let k = 0; k < 8; k++) a[r][k] -= f * a[c][k]; } }
  const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c]; return o;
}
const CAB = '#version 300 es\nprecision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;\n';
const HASH = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.3+ru(p*4.3+3.)*.15;}
`;
const VPLANO = '#version 300 es\nlayout(location=0) in vec2 aP; out vec2 q; void main(){q=aP;gl_Position=vec4(aP,.9999,1.);}';
/** Sombra direccional suave (nueve muestras) por el calado de las hojas del Árbol, que se mece. */
const SOMBRA = `uniform sampler2DShadow uSom; uniform mat4 uSM; uniform vec3 uSK; uniform vec3 uLuz; uniform float uT;
float calado(vec3 p){vec2 q=p.xz-uLuz.xz/uLuz.y*(p.y-5.);float n=ru(q*1.25+vec2(sin(uT*.31),cos(uT*.23))*.12)*.65+ru(q*3.1+sin(uT*.5)*.1)*.35;return smoothstep(.27,.44,n);}
float tapa(vec3 p,float r){vec4 s=uSM*vec4(p,1.);vec3 c=s.xyz*.5+.5;if(any(lessThan(c,vec3(.002)))||any(greaterThan(c,vec3(.998))))return 1.;if(r<.5)return texture(uSom,c);float a=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)a+=texture(uSom,vec3(c.xy+vec2(i,j)*r/1024.,c.z));return a/9.;}
`;
/** Texturas de material hechas con ruido: relieve en rg (mapa de normales), rugosidad en b y huecos en a (oclusión). */
const TEXTURA = CAB + `in vec2 q; out vec4 o; uniform float uCapa;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rp(vec2 p,vec2 n){p*=n;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(a,b) h2(mod(i+vec2(a,b),n)+n*.37)
return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
float alto(vec2 u){int e=int(uCapa+.5);
  if(e==0)return rp(u,vec2(24.))*.3+rp(u,vec2(6.))*.25+.4;
  if(e==1){float w=rp(u,vec2(2.,5.))*.09;float g=rp(u+vec2(0.,w),vec2(3.,40.))*.5+rp(u,vec2(8.,120.))*.25;return g+.25*abs(sin((u.y+w)*50.27))+.1;}
  if(e==2)return rp(u,vec2(7.))*.45+rp(u,vec2(17.))*.3+rp(u,vec2(48.))*.25;
  if(e==3)return rp(u,vec2(3.,96.))*.35+.5;
  if(e==4){float v=abs(fract(u.x*4.)-.5)*2.;float n=abs(fract(u.y*12.+v*1.5)-.5)*2.;return smoothstep(0.,.25,v)*.5+smoothstep(0.,.3,n)*.25+.25;}
  if(e==5)return rp(u,vec2(9.))*.5+rp(u+.31,vec2(15.))*.5;
  if(e==6){vec2 g=u*36.;float s=mod(floor(g.x)+floor(g.y),2.);vec2 f=abs(fract(g)-.5);return .85-(s<.5?f.x:f.y)*1.1+rp(u,vec2(40.))*.15;}
  return rp(u,vec2(5.))*.2+.6;}
void main(){vec2 u=q*.5+.5;float e=1./256.,h=alto(u);int m=int(uCapa+.5);
  float k=m==1?1.1:m==2?1.7:m==6?1.2:m==4?1.2:m==5?1.6:.7; vec2 d=vec2(h-alto(u+vec2(e,0.)),h-alto(u+vec2(0.,e)))*k*6.;
  float r=m==0?.48:m==1?.5:m==2?.86:m==3?.26:m==4?.52:m==5?.07:m==6?.95:.18;
  o=vec4(clamp(d*.5+.5,0.,1.),clamp(r+(h-.5)*(m==5?0.:.35),.05,1.),clamp(.3+h*1.1,0.,1.));}`;
/** El panorama de alto rango que alumbra: cielo, montes y sol, para reflejos y luz de ambiente. */
const PANORAMA = CAB + `in vec2 q; out vec4 o; uniform vec3 uA,uZ,uH,uF,uSol,uLuz; uniform float uNoche,uAlba;` + HASH + `
void main(){float a=q.x*3.14159,b=q.y*1.5708;vec3 d=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));
  vec3 c=mix(uZ,uA,smoothstep(0.,.75,d.y));c=mix(c,c*uSol*1.1,uAlba*smoothstep(.6,0.,d.y));c=mix(c,vec3(1.),smoothstep(.55,.75,fb(vec2(a*2.,d.y*5.)))*smoothstep(0.,.3,d.y)*.7*(1.-uNoche*.8));
  float m=fb(vec2(cos(a)*2.+4.,sin(a)*2.+4.))*.5-.12;c=mix(c,mix(uZ,uH,.7),smoothstep(m+.02,m-.02,d.y));c=mix(c,uF*.6,smoothstep(-.05,-.5,d.y));
  float s=max(dot(d,uLuz),0.);c=pow(c,vec3(2.2))+uSol*(pow(s,90.)*mix(9.,1.6,uNoche)+pow(s,9.)*.35);o=vec4(c,1.);}`;
/** Nubes con volumen: se recorren por dentro y cada punto pregunta cuánta nube hay hacia el sol. */
const NUBES = CAB + `in vec2 q; out vec4 o; uniform vec2 uR,uSitio; uniform float uX,uT;` + HASH + `
float r3(vec3 p){float z=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);return mix(ru(p.xy+z*17.3),ru(p.xy+(z+1.)*17.3),f);}
float den(vec3 p){return r3(p)*.62+r3(p*2.3+5.)*.27+ru(p.xy*5.1+p.z*3.)*.11-.635-abs(p.z)*.16;}
void main(){vec2 p=q*.5+.5;float as=uR.x/uR.y;vec2 s=vec2((p.x-.5)*as,p.y);float fr=smoothstep(.42,.58,p.y)*(1.-smoothstep(.84,1.,p.y));if(fr<=0.){o=vec4(0.);return;}
  vec3 b=vec3(s.x*2.+uX*.03+uT*.012,s.y*4.6,uT*.02),l=normalize(vec3((uSitio.x*min(as,1.6)-s.x)*1.2,(uSitio.y-s.y)*2.+.5,.45));float a=0.,luz=0.,tz=h21(gl_FragCoord.xy)*.05;
  for(int i=0;i<9;i++){vec3 w=b+vec3(0.,0.,float(i)*.16-.72+tz);w.z+=0.;float d=(den(vec3(w.xy,w.z))+.02)*fr;if(d>0.){float so=max(den(w+l*.16),0.)+max(den(w+l*.36),0.);float k=(1.-a)*min(d*5.5,1.);luz+=k*exp(-so*4.2);a+=k;if(a>.97)break;}}
  o=vec4(a>0.?luz/a:0.,a,0.,1.);}`;
/** Oclusión de ambiente, rayos de luz y niebla: un solo paso a media resolución. */
const AIRE = CAB + `in vec2 q; out vec4 o; uniform sampler2D uProf; uniform vec3 uE,uR0,uRx,uRy; uniform vec2 uNF,uPaso; uniform float uNoche;` + SOMBRA.replace('uniform float uT;', 'uniform float uT;' + HASH) + `
float hondo(vec2 u){float d=texture(uProf,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-d*(uNF.y-uNF.x));}
vec3 sitio(vec2 u,float z){return uE+(uR0+u.x*uRx+u.y*uRy)*z;}
void main(){vec2 u=q*.5+.5;float z=hondo(u);vec3 P=sitio(u,z);float gr=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),oc=0.;
  if(z<uNF.y*.9){vec3 N=normalize(cross(dFdx(P),dFdy(P)));float r=.42/z;for(int i=0;i<8;i++){float f=(float(i)+.5)/8.,a=(float(i)+gr)*2.4;vec2 v=u+vec2(cos(a),sin(a)*uPaso.x)*r*f;vec3 D=sitio(v,hondo(v))-P;float l=length(D);oc+=max(dot(D,N)/(l+.001)-.18,0.)*smoothstep(.75,.12,l);}oc=clamp(oc*.3,0.,1.);}
  float fin=min(z,uE.z+5.),ini=max(uE.z-3.5,.5),ra=0.,ni=0.;if(fin>ini){float dz=(fin-ini)/9.;for(int i=0;i<9;i++){vec3 w=sitio(u,ini+(float(i)+gr)*dz);float h=exp(-max(w.y+1.1,0.)*1.5)*(.45+ru(w.xz*.8+vec2(uT*.12,w.y+uT*.05))*.9);ra+=tapa(w,0.)*calado(w)*dz;ni+=h*dz;}ra/=8.5;}
  o=vec4(ra,1.-exp(-ni*.13),0.,1.-oc);}`;
/** Lo que brilla se separa y se extiende (dos pasadas cruzadas). */
const HALO = CAB + `in vec2 q; out vec4 o; uniform sampler2D uImg; uniform vec2 uPaso; uniform float uCorta;
void main(){vec2 u=q*.5+.5;vec3 c=vec3(0.);float w[5]=float[5](.227,.194,.121,.054,.016);for(int i=-4;i<5;i++){vec3 t=texture(uImg,u+uPaso*float(i)*1.35).rgb;if(uCorta>0.)t=min(max(t-uCorta,0.),vec3(4.));c+=t*w[abs(i)];}o=vec4(c,1.);}`;
/** Revelado: desenfoque de la cámara, aire, resplandor, curva ACES y etalonaje. */
const REVELA = CAB + `in vec2 q; out vec4 o; uniform sampler2D uImg,uAireT,uHaloT,uProf; uniform vec3 uE,uR0,uRx,uRy,uSol,uTin,uNie; uniform vec2 uNF,uPaso; uniform mat4 uAntes; uniform vec4 uFx; uniform float uMov,uHayAire,uHayHalo,uNoche,uSuave;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=q*.5+.5;vec4 t=texture(uImg,u);
  if(uMov>.5){float d=texture(uProf,u).r*2.-1.,z=2.*uNF.x*uNF.y/(uNF.y+uNF.x-d*(uNF.y-uNF.x));if(z<uNF.y*.9){vec4 a=uAntes*vec4(uE+(uR0+u.x*uRx+u.y*uRy)*z,1.);vec2 v=clamp((u-(a.xy/a.w*.5+.5))*.55,-.035,.035);for(int i=1;i<7;i++)t+=texture(uImg,u-v*(float(i)/6.-.5));t/=7.;}}
  float al=t.a;vec3 c=t.rgb/max(al,.004);
  if(uHayAire>.5){vec4 a=(texture(uAireT,u)*2.+texture(uAireT,u+uPaso*vec2(1.5,.5))+texture(uAireT,u+uPaso*vec2(-.5,1.5))+texture(uAireT,u+uPaso*vec2(-1.5,-.5))+texture(uAireT,u+uPaso*vec2(.5,-1.5)))/6.;
    c*=mix(vec3(1.),mix(vec3(.3,.22,.45),vec3(1.),a.a),.85*(.4+.6*uFx.z));c=mix(c,uNie,a.g*.4*uFx.z*uSuave);c+=uSol*max(a.r-.3,0.)*mix(.065,.05,uNoche)*(texture(uProf,u).r>.9999?.45:1.)*uFx.z*uSuave;}
  if(uHayHalo>.5)c+=texture(uHaloT,u).rgb*.75*uFx.z*uSuave;
  vec3 r=aces(c*.74)/aces(vec3(1.3));r=mix(min(c,1.),r,uFx.w);
  float g=dot(r,vec3(.21,.72,.07));vec3 sp=mix(mix(vec3(1.),uTin*1.4+.45,.5),uSol*vec3(1.03,1.,.95),smoothstep(.0,.5,g));r=mix(r,mix(vec3(g),r,1.13)*sp,uFx.w*.6);
  r=pow(clamp(r,0.,1.),vec3(1./2.2));vec2 k=q*vec2(.8,.72);r*=1.-dot(k,k)*.13*uFx.w*step(.5,uHayHalo);r+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;
  o=vec4(r*al,al);}`;
/** Partículas sin memoria: cada una sabe dónde va con su número y la hora. 0 polen, 1 hoja, 2 luciérnaga, 3 nieve, 4 lluvia. */
const VMOTA = `#version 300 es
precision highp float; uniform mat4 uVP; uniform vec4 uCaja; uniform float uT,uNoche,uClase,uLluvia,uEsca; out vec4 vD; flat out float vK;
float h(float n){return fract(sin(n*91.7)*4375.5);}
void main(){float i=float(gl_VertexID),a=h(i+1.),b=h(i+2.3),c=h(i+3.7),k=uLluvia>.5&&i<46.?4.:uClase==3.&&i<60.?3.:uNoche>.5&&i>=60.?2.:mod(i,5.)<.5?1.:0.;
  float v=k==4.?5.+c*2.:k==3.?.32+c*.2:k==1.?.38+c*.2:k==2.?.03:.05,y=fract(b-uT*v/uCaja.w)*uCaja.w-.8,g=uT*(k==2.?.5:.8)+a*40.;
  vec3 p=vec3(uCaja.x+(a-.5)*uCaja.y+(k==4.?0.:sin(g)*.35),y+(k==2.?sin(g*1.3)*.25:0.),mix(-2.8,uCaja.z,c));gl_Position=uVP*vec4(p,1.);
  float s=k==4.?.5:k==1.?.15:k==3.?.09:k==2.?.2:.05;gl_PointSize=max(1.5,s*(.7+b*.6)*uEsca/gl_Position.w);vK=k;float f=smoothstep(0.,.12,(y+.8)/uCaja.w)*smoothstep(1.,.88,(y+.8)/uCaja.w);vD=vec4(a,b,g,f*(k==2.?pow(.5+.5*sin(uT*1.6+a*50.),2.)*uNoche:1.));}`;
const FMOTA = CAB + `in vec4 vD; flat in float vK; out vec4 o; uniform vec3 uHoja,uSol,uInk;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a=0.;vec3 c=vec3(1.);
  if(vK==4.){a=step(abs(p.x+p.y*.08),.045)*.55;c=vec3(.75,.88,1.);}
  else if(vK==1.){float t=vD.z*1.4+vD.x*6.;p=mat2(cos(t),sin(t),-sin(t),cos(t))*p;p.y/=.35+.5*abs(sin(vD.z));float d=abs(p.y)*1.5+p.x*p.x*.95;a=step(d,.9);c=mix(pow(mix(uHoja,vec3(1.),vD.y*.3),vec3(2.2)),pow(uInk,vec3(2.2)),step(.58,d)+step(abs(p.y),.07)*.6);}
  else if(vK==2.){a=smoothstep(1.,0.,r);a*=a;c=vec3(2.6,2.1,.5);}
  else if(vK==3.){a=step(r,.85)*.95;c=vec3(.95,.97,1.);}
  else{a=smoothstep(1.,.2,r)*.5;c=uSol*1.15;}
  a*=vD.w;if(a<.01)discard;o=vec4(c*a,a);}`;
