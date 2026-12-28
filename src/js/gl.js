// El pintor: WebGL 2, sombra por escalones, tinta por casco invertido y diez maneras de dibujar.
const VERT = (piel) => `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC;
${piel ? 'layout(location=3) in vec3 aB; uniform mat4 uB[7];' : ''}
uniform mat4 uVP,uM; uniform float uInk,uT,uWind,uPlano; uniform vec3 uCam;
out vec3 vN,vP,vL; out vec4 vC;
void main(){
  vL=aP; vC=aC; mat4 m=uM;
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
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.3+ru(p*4.3+3.)*.15;}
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
const FRAG = (piel) => `#version 300 es
precision highp float;
in vec3 vN,vP,vL; in vec4 vC; out vec4 o; uniform vec3 uCam,uLuz,uMult; uniform float uOut,uAmb,uT,uBri;
${RUIDO}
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
void main(){
  if(uOut>1.5&&abs(uEst-5.)<.5){ o=vec4(.02,.03,.07,1.); return; } if(uOut>.5){ o=vec4(tinta(),1.); return; }
  vec3 n=normalize(vN); float l=dot(n,uLuz)*.5+.5; vec3 c=vC.rgb*uMult; float a=0.;
  ${piel ? `c=dibujo(vL); if(vC.a<.5)c*=vec3(.6,.5,.5); if(vL.z>0.){ vec4 t=texture(uCara,vec2(vL.x/1.8+.5,1.-vL.y/2.1)); float k=smoothstep(.0,.12,vL.z); c=mix(c,t.rgb/max(t.a,.001),t.a*k); a=t.a*k; }` : ''}
  float tr=1.-smoothstep(.3,.66,l*uAmb+(1.-uAmb)*.5);
  tr=mix(tr,0.,max(uBri,a*.75));
  float b=pow(1.-max(dot(n,normalize(uCam-vP)),0.),3.)*step(.45,l);
  c=pinta(c,tr,gl_FragCoord.xy); if(uEst<.5||uEst>5.5)c+=b*.22;
  o=vec4(c,1.);
}`;
const FONDO = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec3 uA,uZ,uH,uF; uniform vec2 uR; uniform float uX,uNoche,uT,uEsc,uLluvia;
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
  vec3 c=mix(uZ,uA,smoothstep(.25,1.,p.y+(fb(s*3.)-.5)*.12)); float tr=0.;
  vec2 lu=s-vec2(.13*min(as,1.6),.80); float d=length(lu);
  float ast=mix(d,max(d,.155-length(lu-vec2(.045,.03))),uNoche); vec3 cl=mix(vec3(1.,.84,.3),vec3(.98,.95,.82),uNoche);
  c=mix(c,cl,smoothstep(.092,.089,ast)); c=mix(c,cl,(1.-uNoche)*.3*step(fract(atan(lu.y,lu.x)*2.546+uT*.03),.5)*smoothstep(.34,.1,d));
  if(uNoche>.3){vec2 g=s*26.+vec2(uX*.02,0.);vec2 i=floor(g);float r=h21(i);c+=step(.9,r)*smoothstep(.16,.04,length(fract(g)-.5))*(.6+.4*sin(uT*2.+r*60.))*uNoche;}
  float nu=fb(vec2(s.x*2.2+uX*.03+uT*.012,s.y*5.)); float kn=smoothstep(.56,.6,nu)*smoothstep(.42,.6,p.y)*(1.-smoothstep(.8,.98,p.y)); c=mix(c,mix(vec3(1.),uZ,uNoche*.75),kn*.8);
  // El Árbol Infinito, lejos: un tronco que se abre en dos y en dos otra vez
  float tx=s.x+uX*.018-.55; float w=.05+pow(max(.62-p.y,0.),2.)*.35;
  float ar=smoothstep(w+.004,w,abs(tx))*step(p.y,.8); for(int i=0;i<2;i++){float f=float(i),y0=.46+f*.09,yy=p.y-y0,b=abs(abs(tx+f*.03)-pow(max(yy,0.),.7)*(.62-f*.2)); ar=max(ar,smoothstep(.024,.02,b)*step(0.,yy)*step(yy,.3));}
  float co=fb(vec2(tx*7.,p.y*9.)); ar=max(ar,smoothstep(.01,-.01,length(vec2(tx*.82,(p.y-.88)*1.35))-.3-(co-.5)*.42));
  c=mix(c,mix(uH,uZ,.62),ar*.85);
  for(int i=0;i<3;i++){float f=float(i);float x=s.x*(1.+f*.2)+uX*(.03+f*.03)+f*9.;float h=.46-f*.085+perfil(x,f*3.+1.);float m=smoothstep(h+.003,h,p.y);vec3 hc=mix(mix(uZ,uH,.35+f*.28),uF,f*.12);float bo=smoothstep(h-.012,h-.008,p.y);c=mix(c,hc,m);tr=mix(tr,.25+.4*smoothstep(h,h-.2,p.y),m);c=mix(c,tinta(),m*bo*(.35+f*.25));}
  if(uLluvia>.01){float r=step(.985,h21(vec2(floor(s.x*90.+s.y*14.),floor(s.y*5.+uT*7.))));c=mix(c,vec3(.85,.93,1.),r*uLluvia*.7);}
  o=vec4(pinta(c,tr*(1.-kn),gl_FragCoord.xy),1.);
}`;
const GL = {
  ok: false, est: 0, tin: [.2, .5, .4],
  abre(lienzo) {
    const g = this.g = lienzo.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' }); this.c = lienzo; if (!g) return false;
    this.arma(); lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); lienzo.addEventListener('webglcontextrestored', () => { this.arma(); this.vuelve && this.vuelve(); });
    return true;
  },
  arma() {
    const g = this.g; this.p = { est: this.prog(VERT(0), FRAG(0)), piel: this.prog(VERT(1), FRAG(1)), fondo: this.prog('#version 300 es\nlayout(location=0) in vec2 aP; out vec2 q; void main(){q=aP;gl_Position=vec4(aP,.9999,1.);}', FONDO) };
    this.cuad = g.createVertexArray(); g.bindVertexArray(this.cuad); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.tex); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); this.ok = true;
  },
  prog(v, f) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = g.getUniformLocation(p, a.name); } return { p, u };
  },
  /** Sube una malla {p,n,c,b?,i}. Se guarda para poder volver a subirla si el equipo pierde el contexto. */
  malla(m, viejo) {
    const g = this.g; if (viejo) this.suelta(viejo); const o = { m, n: m.i.length, piel: !!m.b, bufs: [] }; o.v = g.createVertexArray(); g.bindVertexArray(o.v);
    const sube = (loc, d, n, t = g.FLOAT, nor = false) => { const b = g.createBuffer(); o.bufs.push(b); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, n, t, nor, 0, 0); };
    sube(0, new Float32Array(m.p), 3); sube(1, new Float32Array(m.n), 3); sube(2, new Uint8Array(m.c.map((x) => Math.round(lim(x) * 255))), 4, g.UNSIGNED_BYTE, true); if (m.b) sube(3, new Float32Array(m.b), 3);
    const b = g.createBuffer(); o.bufs.push(b); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), g.STATIC_DRAW); g.bindVertexArray(null); return o;
  },
  suelta(o) { const g = this.g; if (!o || !o.v) return; g.deleteVertexArray(o.v); o.bufs.forEach((b) => g.deleteBuffer(b)); o.v = null; },
  cuadro(cam, w, h, luz, pixel) { const g = this.g; this.cam = cam; this.luz = luz; this.px = pixel; g.viewport(0, 0, w, h); this.w = w; this.h = h; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); },
  comun(P) { const g = this.g; g.uniform1f(P.u.uEst, this.est); g.uniform1f(P.u.uPx, this.px); g.uniform3fv(P.u.uTin, this.tin); },
  fondo(f) { const g = this.g, P = this.p.fondo; g.useProgram(P.p); this.comun(P); g.uniform3fv(P.u.uA, f.a); g.uniform3fv(P.u.uZ, f.z); g.uniform3fv(P.u.uH, f.h); g.uniform3fv(P.u.uF, f.f); g.uniform2f(P.u.uR, this.w, this.h); g.uniform1f(P.u.uX, f.x); g.uniform1f(P.u.uNoche, f.noche); g.uniform1f(P.u.uT, f.t); g.uniform1f(P.u.uEsc, f.esc); g.uniform1f(P.u.uLluvia, f.lluvia || 0); g.depthMask(false); g.bindVertexArray(this.cuad); g.drawArrays(g.TRIANGLES, 0, 3); g.depthMask(true); },
  /** Dibuja una malla: relleno y, si pide tinta, el contorno. o: {ink, viento, brillo, mult, sombra, huesos, piel} */
  pon(ma, m, o = {}) {
    const g = this.g, P = ma.piel ? this.p.piel : this.p.est, u = P.u, c = this.cam; if (!ma.v) return; g.useProgram(P.p); this.comun(P); g.uniformMatrix4fv(u.uVP, false, c.vp); g.uniformMatrix4fv(u.uM, false, m); g.uniform3fv(u.uCam, c.e); g.uniform3fv(u.uLuz, this.luz.d); g.uniform1f(u.uAmb, this.luz.a); g.uniform1f(u.uT, c.t); g.uniform1f(u.uWind, o.viento ?? 1); g.uniform1f(u.uBri, o.brillo || 0); g.uniform3fv(u.uMult, o.mult || [1, 1, 1]);
    if (ma.piel) { g.uniformMatrix4fv(u.uB, false, o.huesos); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.uniform1i(u.uCara, 0); g.uniform3fv(u.uC1, o.piel.a); g.uniform3fv(u.uC2, o.piel.b); g.uniform3fv(u.uC3, o.piel.c); g.uniform1f(u.uPat, o.piel.p); g.uniform1f(u.uTope, o.piel.tope); }
    g.bindVertexArray(ma.v); const tira = () => g.drawElements(g.TRIANGLES, ma.n, g.UNSIGNED_INT, 0);
    if (o.sombra) { g.uniform1f(u.uPlano, 1); g.uniform1f(u.uInk, 0); g.uniform1f(u.uOut, 2); g.disable(g.CULL_FACE); tira(); g.enable(g.CULL_FACE); }
    g.uniform1f(u.uPlano, 0); g.uniform1f(u.uInk, 0); g.uniform1f(u.uOut, 0); g.cullFace(g.BACK); if (o.doble) g.disable(g.CULL_FACE); tira(); if (o.doble) g.enable(g.CULL_FACE);
    if (o.ink !== 0) { const k = [1, .55, .7, .8, 1.5, 1.1, .8, 2.1, 1.2, .8][this.est | 0]; g.uniform1f(u.uInk, (o.ink ?? .022) * k); g.uniform1f(u.uOut, 1); g.cullFace(g.FRONT); tira(); g.cullFace(g.BACK); }
  },
  cara(lienzo) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, lienzo); }
};
