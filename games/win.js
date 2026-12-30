/* Infinix Academy KSA: the win badge. One solid badge in WebGL, drawn by our own code with no library. Loaded only when a game or the weekly challenge opens. Nothing leaves the phone.
   open(o)  shows the badge full screen. still(o,px)  gives a picture of it. card(o)  gives the picture to send.
   o={kind:"game"|"week", id, gold, color:"#rrggbb", stars:n, title, cardTitle, sub, note, words:{send,go,turn,hold,save,pc}, rtl, calm, tone, font} */
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=d=>d*Math.PI/180;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

/* ---------- outline: a rounded hexagon for a game, five petals for the five questions of the week ---------- */
function outline(kind){const P=[];
  if(kind==="game"){const r=.3;for(let k=0;k<6;k++){const a=rad(90+60*k),cx=Math.cos(a)*(1-r),cy=Math.sin(a)*(1-r);for(let i=0;i<=16;i++){const t=a+rad(-30+60*i/16);P.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r,Math.cos(t),Math.sin(t)])}}}
  else{const N=260,f=t=>.885+.088*Math.cos(5*(t-Math.PI/2)),at=t=>[Math.cos(t)*f(t),Math.sin(t)*f(t)];for(let i=0;i<N;i++){const t=TAU*i/N,p=at(t),a=at(t-.004),b=at(t+.004),l=Math.hypot(b[0]-a[0],b[1]-a[1]);P.push([p[0],p[1],(b[1]-a[1])/l,-(b[0]-a[0])/l])}}
  return P}
/* cross-section from the edge of the enamel, over the rim, round the side, to the back: [how far in, height] */
const CUT=[[.15,.05],[.138,.056],[.122,.1],[.108,.122],[.095,.13],[.05,.13],[.03,.125],[.01,.105],[0,.08],[0,.02],[.012,.01],[.012,-.01],[0,-.02],[0,-.08],[.01,-.105],[.03,-.125],[.05,-.13]];
function mesh(kind){const O=outline(kind),n=O.length,v=[],ix=[];
  const nr=CUT.map((c,i)=>{const s=(a,b)=>{const dx=-(b[0]-a[0]),dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l]},A=i?s(CUT[i-1],c):null,B=i<CUT.length-1?s(c,CUT[i+1]):null,q=A&&B?[A[0]+B[0],A[1]+B[1]]:(A||B),l=Math.hypot(...q)||1;return [q[0]/l,q[1]/l]});
  CUT.forEach((c,i)=>O.forEach(o=>v.push(o[0]-o[2]*c[0],o[1]-o[3]*c[0],c[1],o[2]*nr[i][0],o[3]*nr[i][0],nr[i][1],0)));
  for(let i=0;i<CUT.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;ix.push(a,c,b,b,c,d)}
  const cap=(c,z,k)=>{const s=v.length/7;v.push(0,0,c[1],0,0,z,k);O.forEach(o=>v.push(o[0]-o[2]*c[0],o[1]-o[3]*c[0],c[1],0,0,z,k));for(let j=0;j<n;j++){const a=s+1+j,b=s+1+(j+1)%n;z>0?ix.push(s,a,b):ix.push(s,b,a)}};
  cap(CUT[0],1,1);cap(CUT[CUT.length-1],-1,2);return {v:new Float32Array(v),ix:new Uint16Array(ix)}}

/* ---------- emblems, one per game: white shapes on a 512 square that stand up from the enamel ---------- */
const Z=512;
const star=(x,cx,cy,r,q=.46,n=5)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,k=i%2?r*q:r;x.lineTo(cx+Math.cos(a)*k,cy+Math.sin(a)*k)}x.closePath()};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const line=(x,w,...p)=>{x.lineWidth=w;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
const cut=(x,f)=>{x.save();x.globalCompositeOperation="destination-out";f();x.restore()};
const ART={
 /* a sun over the dunes */
 hot70(x){x.beginPath();x.arc(256,196,50,0,TAU);x.fill();for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;line(x,15,[256+Math.cos(a)*72,196+Math.sin(a)*72],[256+Math.cos(a)*102,196+Math.sin(a)*102])}
  const hill=(...q)=>{x.beginPath();x.moveTo(q[0],332);for(let i=1;i<q.length;i+=6)x.bezierCurveTo(...q.slice(i,i+6));x.closePath();cut(x,()=>{x.lineWidth=24;x.stroke();x.fill()});x.fill()};hill(214,286,322,302,236,338,252,366,264,384,322,420,332);hill(96,160,322,176,222,222,234,262,246,284,322,346,332)},
 /* a phone so thin that the walls close in on it */
 noteedge(x){rr(x,242,104,28,272,13);x.fill();x.lineWidth=20;for(const d of[-1,1]){x.beginPath();[[256+d*42,240],[256+d*128,178],[256+d*128,302]].forEach(q=>x.lineTo(...q));x.closePath();x.stroke();x.fill()}},
 /* the lights on the back, with a heart drawn on them */
 note60pro(x){const H=["0110110","1111111","1111111","0111110","0011100","0001000"];H.forEach((r,j)=>[...r].forEach((c,i)=>{x.beginPath();x.arc(256+(i-3)*42,142+j*42,c==="1"?18:5,0,TAU);x.fill()}))},
 /* the blades of a lens */
 note60ultra(x){x.lineWidth=20;x.beginPath();x.arc(256,240,122,0,TAU);x.stroke();x.save();x.beginPath();x.arc(256,240,98,0,TAU);x.clip();x.beginPath();x.arc(256,240,98,0,TAU);x.fill();cut(x,()=>{x.beginPath();for(let i=0;i<6;i++){const a=rad(60*i);x.lineTo(256+Math.cos(a)*40,240+Math.sin(a)*40)}x.fill();for(let i=0;i<6;i++){const a=rad(60*i),b=a+rad(62);line(x,9,[256+Math.cos(a)*40,240+Math.sin(a)*40],[256+Math.cos(a)*40+Math.cos(b)*130,240+Math.sin(a)*40+Math.sin(b)*130])}});x.restore()},
 /* right and wrong */
 smart20(x){rr(x,214,112,176,236,26);x.fill();cut(x,()=>line(x,30,[258,236],[292,272],[348,190]));x.save();x.translate(178,252);x.rotate(rad(-13));cut(x,()=>{rr(x,-88,-118,176,236,30);x.fill()});rr(x,-74,-104,148,208,24);x.fill();cut(x,()=>{line(x,26,[-32,-32],[32,32]);line(x,26,[32,-32],[-32,32])});x.restore()},
 /* two phones talking with no network */
 smart20hd(x){for(const s of[-1,1]){rr(x,256+s*112-36,148,72,186,18);x.fill();cut(x,()=>{rr(x,256+s*112-24,166,48,140,8);x.fill()});rr(x,256+s*112-24,166,48,140,8);x.save();x.globalAlpha=.35;x.fill();x.restore();for(const q of[0,1]){x.lineWidth=14;x.beginPath();x.arc(256+s*62,241,22+q*28,s<0?-.85:Math.PI-.85,s<0?.85:Math.PI+.85);x.stroke()}}},
 /* a loud speaker in the rain */
 smart20e(x){x.beginPath();x.moveTo(122,210);x.lineTo(172,210);x.lineTo(246,146);x.lineTo(246,340);x.lineTo(172,276);x.lineTo(122,276);x.closePath();x.lineWidth=14;x.stroke();x.fill();[46,88,130].forEach(r=>{x.lineWidth=20;x.beginPath();x.arc(258,243,r,-.72,.72);x.stroke()})},
 /* the chip */
 gt50pro(x){rr(x,172,156,168,168,26);x.fill();for(let i=0;i<4;i++){const q=192+i*42.6;for(const [a,b] of[[[q,156],[q,120]],[[q,324],[q,360]]])line(x,16,a,b);const w=176+i*42.6;line(x,16,[172,w],[136,w]);line(x,16,[340,w],[376,w])}
  cut(x,()=>{x.beginPath();[[272,176],[210,252],[250,252],[238,306],[302,226],[262,226]].forEach(p=>x.lineTo(...p));x.closePath();x.fill()})},
 /* the cup */
 week(x){x.beginPath();x.moveTo(190,150);x.lineTo(322,150);x.bezierCurveTo(322,232,304,270,256,276);x.bezierCurveTo(208,270,190,232,190,150);x.fill();x.lineWidth=15;for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*64,166);x.bezierCurveTo(256+s*122,160,256+s*112,232,256+s*46,240);x.stroke()}rr(x,246,268,20,42,4);x.fill();rr(x,206,306,100,26,9);x.fill();cut(x,()=>{star(x,256,206,31);x.fill()})}
};
function relief(o){const c=document.createElement("canvas");c.width=c.height=Z;const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle=x.strokeStyle="#fff";x.lineCap=x.lineJoin="round";
  if(o.kind==="game"){x.save();x.translate(256,226);x.scale(1.14,1.14);x.translate(-256,-240);ART[o.id](x);x.restore();for(let i=0;i<3;i++){const X=256+(i-1)*56,Y=406+(i===1?12:0);star(x,X,Y,25);if(i<o.stars)x.fill();else{x.lineWidth=5;x.stroke()}}}
  else{x.save();x.translate(256,256);x.scale(1.12,1.12);x.translate(-256,-240);ART.week(x);x.restore();for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5,X=256+Math.cos(a)*190,Y=256+Math.sin(a)*190;star(x,X,Y,31);if(i<o.stars)x.fill();else{x.lineWidth=5;x.stroke()}}}
  const d=x.getImageData(0,0,Z,Z),A=new Float32Array(Z*Z);for(let i=0;i<A.length;i++)A[i]=d.data[i*4+3];
  const blur=(s,r)=>{let a=s,b=new Float32Array(Z*Z);for(let k=0;k<3;k++)for(const v of[0,1]){const st=v?Z:1,ln=v?1:Z;for(let j=0;j<Z;j++){let sum=0;const at=i=>a[j*ln+clamp(i,0,Z-1)*st];for(let i=-r;i<=r;i++)sum+=at(i);for(let i=0;i<Z;i++){b[j*ln+i*st]=sum/(2*r+1);sum+=at(i+r+1)-at(i-r)}}const t=a===s?new Float32Array(Z*Z):a;a=b;b=t}return a};
  const h=blur(A,3),g=blur(A,9);for(let i=0;i<A.length;i++){d.data[i*4]=A[i];d.data[i*4+1]=h[i];d.data[i*4+2]=g[i];d.data[i*4+3]=255}return {img:d,cv:c,x}}

/* ---------- drawing ---------- */
const VS=`attribute vec3 p;attribute vec3 n;attribute float k;uniform mat3 R;uniform vec2 S;varying vec3 vN,vP;varying vec2 vU;varying float vK;
void main(){vec3 q=R*p;vN=R*n;vP=q;vU=p.xy;vK=k;float w=5.2-q.z;gl_Position=vec4(q.xy*S.x*5.2,(-q.z*.2)*w,w);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN,vP;varying vec2 vU;varying float vK;uniform mat3 R;uniform sampler2D T;uniform vec3 C,A0,A1,A2;uniform float W,F;
float box(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
float env(vec3 r){float y=r.y*.5+.5;float l=mix(.05,.42,smoothstep(.12,.95,y));l+=.95*box(r,vec3(-.55,.75,.62),.80,.93);l+=.7*box(r,vec3(.85,.25,.5),.90,.97);l+=.35*box(r,vec3(.1,-.85,.5),.86,.96);l+=.5*smoothstep(.09,.0,abs(r.x+r.y*.35-.12))*smoothstep(-.2,.3,r.z);l*=1.-.45*smoothstep(.22,.02,abs(y-.47));return l;}
vec3 metal(float l){return l<.45?mix(A0,A1,smoothstep(0.,.45,l)):mix(A1,A2,smoothstep(.45,1.15,l));}
void main(){vec3 N=normalize(vN),V=normalize(vec3(0.,0.,5.2)-vP);float sw=exp(-pow((vP.x+vP.y*.55-W)*5.,2.))*.9;vec3 col;
 if(vK>.5&&vK<1.5){vec2 u=vec2(vU.x,-vU.y)*.5/.92+.5;vec4 t=texture2D(T,u);float e=1./512.;float dx=texture2D(T,u+vec2(e,0.)).g-texture2D(T,u-vec2(e,0.)).g,dy=texture2D(T,u+vec2(0.,e)).g-texture2D(T,u-vec2(0.,e)).g;
  float r=length(vU),a=atan(vU.y,vU.x);vec2 er=vU/max(r,.001),et=vec2(-er.y,er.x);
  float g=sin(a*72.)*.16*smoothstep(.05,.3,r)+0.;float g2=sin(r*62.+sin(a*12.)*1.5)*.10;
  vec3 Ne=normalize(R*normalize(vec3(et*g+er*g2,1.)));vec3 Nm=normalize(R*normalize(vec3(-dx*5.2,dy*5.2,1.)));
  float le=env(reflect(-V,Ne)),lm=env(reflect(-V,Nm)),lc=env(reflect(-V,N));
  vec3 en=C*(.40+1.10*le)*(1.-.42*smoothstep(.45,.95,r));en=mix(en,vec3(dot(en,vec3(.3,.6,.1))),-.18);en*=1.-.55*t.b*(1.-t.r);en+=vec3(1.)*(.10*lc*lc+.35*pow(1.-max(dot(N,V),0.),4.));en+=C*sw*.7;
  vec3 me=metal(lm*.95+.27+.2*(vU.y-vU.x*.5)+sw);col=mix(en,me,smoothstep(.35,.65,t.r));}
 else{vec3 n2=N;if(vK>1.5){float r=length(vU);n2=normalize(N+R*vec3(vU/max(r,.01)*sin(r*70.)*.10,0.));}col=metal(env(reflect(-V,n2))+sw);}
 col+=F*vec3(1.,.93,.75);gl_FragColor=vec4(min(col,1.),1.);}`;
const MT={gold:["#4a2405","#dc982b","#fff3c4"],silver:["#20262f","#99a3b1","#ffffff"]};
const rot=(ax,ay,az=0)=>{const a=Math.cos(ax),b=Math.sin(ax),c=Math.cos(ay),d=Math.sin(ay),e=Math.cos(az),f=Math.sin(az);
  /* Rz * Rx * Ry, by columns */
  const m=[[c,b*d,-a*d],[0,a,b],[d,-b*c,a*c]];return new Float32Array(m.flatMap(([x,y,z])=>[e*x-f*y,f*x+e*y,z]))};
function gl3(cv,o){let g=null;try{const q={alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"low-power"};g=cv.getContext("webgl",q)||cv.getContext("experimental-webgl",q)}catch(e){}
  if(!g)return null;const sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h)||"shader");return h};
  try{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error("link");g.useProgram(p);
    const m=mesh(o.kind);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,m.v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.ix,g.STATIC_DRAW);
    [["p",3,0],["n",3,12],["k",1,24]].forEach(([n,s,f])=>{const l=g.getAttribLocation(p,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,28,f)});
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,relief(o).img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
    const U=n=>g.getUniformLocation(p,n),uR=U("R"),uS=U("S"),uW=U("W"),uF=U("F");g.uniform3fv(U("C"),rgb(o.color));MT[o.gold?"gold":"silver"].forEach((c,i)=>g.uniform3fv(U("A"+i),rgb(c)));
    g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.clearColor(0,0,0,0);
    return {draw(ax,ay,{s=1,z=0,sweep=-9,flash=0}={}){g.viewport(0,0,cv.width,cv.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix3fv(uR,false,rot(ax,ay,z));g.uniform2f(uS,.86*s,0);g.uniform1f(uW,sweep);g.uniform1f(uF,flash);g.drawElements(g.TRIANGLES,m.ix.length,g.UNSIGNED_SHORT,0)},
      /* the drawing as plain pixels, or null when the graphics card gave nothing back */
      read(){const w=cv.width,h=cv.height,a=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,a);if(g.isContextLost())return null;const m=new ImageData(w,h),d=m.data;let lit=0;
        for(let y=0;y<h;y++)for(let i=(h-1-y)*w*4,j=y*w*4,e=i+w*4;i<e;i+=4,j+=4){const q=a[i+3];if(!q)continue;const k=255/q;d[j]=a[i]*k;d[j+1]=a[i+1]*k;d[j+2]=a[i+2]*k;d[j+3]=q;if(q>200&&Math.max(a[i],a[i+1],a[i+2])>40)lit++}
        return lit>w*h*.2?m:null},
      end(){const e=g.getExtension("WEBGL_lose_context");if(e)e.loseContext()},lost:()=>g.isContextLost()}}
  catch(e){console.warn("badge without 3D:",e);return null}}
/* the same badge, flat, for a device with no WebGL or whose graphics card gave nothing back */
function flat(o,px){const c=document.createElement("canvas");c.width=c.height=px;const x=c.getContext("2d",{willReadFrequently:true}),k=px/2*.86,O=outline(o.kind),M=MT[o.gold?"gold":"silver"],path=d=>{x.beginPath();O.forEach(q=>x.lineTo(px/2+(q[0]-q[2]*d)*k,px/2-(q[1]-q[3]*d)*k));x.closePath()},G=()=>{const l=x.createLinearGradient(px*.2,px*.1,px*.8,px*.9);[[0,M[2]],[.35,M[1]],[.6,M[2]],[1,M[0]]].forEach(s=>l.addColorStop(...s));return l};
  path(0);x.fillStyle=G();x.fill();path(.15);x.fillStyle=o.color;x.fill();const {cv}=relief(o),e=document.createElement("canvas");e.width=e.height=Z;const y=e.getContext("2d");y.drawImage(cv,0,0);y.globalCompositeOperation="source-in";const l=y.createLinearGradient(0,60,0,460);l.addColorStop(0,M[2]);l.addColorStop(1,M[1]);y.fillStyle=l;y.fillRect(0,0,Z,Z);const w=2*k*.92;x.drawImage(e,(px-w)/2,(px-w)/2,w,w);return c}
/* never an empty picture: the pixels are read and checked before the drawing is let go, then a second try, then the flat badge */
export function still(o,px=256,ax=.13,ay=-.3){for(let i=0;i<2;i++){const c=document.createElement("canvas");c.width=c.height=px;const r=gl3(c,o);if(!r)break;let m=null;try{r.draw(ax,ay,{sweep:-.75});m=r.read()}catch(e){console.warn("badge copy:",e)}r.end();
  if(m){const out=document.createElement("canvas");out.width=out.height=px;out.getContext("2d",{willReadFrequently:true}).putImageData(m,0,0);return out}}
  return flat(o,px)}

/* ---------- the picture to send: no promoter's name on it, only the game or the week, the score and Amr Nasr's signature ---------- */
const mixc=(h,k)=>"rgb("+rgb(h).map(v=>Math.round(v*255*k)).join(",")+")";
export async function card(o){const W=1080,H=1440,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true}),f=o.font||"sans-serif",M=MT[o.gold?"gold":"silver"];
  const ic=new Image(),sg=new Image();if(!o.plain){ic.src="icons/icon-192.png?v=1";sg.src="img/amr-nasr-sign.webp"}await Promise.race([Promise.all([ic,sg].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1500))]);
  x.fillStyle="#0b0d12";x.fillRect(0,0,W,H);let g=x.createRadialGradient(W/2,500,60,W/2,500,860);g.addColorStop(0,mixc(o.color,.62));g.addColorStop(.55,mixc(o.color,.2));g.addColorStop(1,"rgba(11,13,18,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.translate(W/2,500);x.fillStyle="rgba(255,255,255,.045)";for(let i=0;i<18;i++){x.rotate(TAU/18);x.beginPath();x.moveTo(0,0);x.lineTo(-70,-1100);x.lineTo(70,-1100);x.closePath();x.fill()}x.restore();
  g=x.createRadialGradient(W/2,890,10,W/2,890,330);g.addColorStop(0,"rgba(0,0,0,.6)");g.addColorStop(1,"rgba(0,0,0,0)");x.save();x.translate(0,890*.86);x.scale(1,.14);x.translate(0,0);x.fillStyle=g;x.fillRect(0,400,W,1000);x.restore();
  x.drawImage(still(o,900),W/2-440,60,880,880);
  x.textAlign="center";x.textBaseline="alphabetic";x.direction=o.rtl?"rtl":"ltr";
  const put=(t,y,s,w,col)=>{do{x.font=`${w} ${s}px ${f}`;s-=2}while(x.measureText(t).width>W-120&&s>26);x.fillStyle=col;x.fillText(t,W/2,y)};
  put(o.cardTitle||o.title,1040,74,800,"#fff");put(o.sub,1120,44,600,M[2]);if(o.note)put(o.note,1180,36,500,"rgba(255,255,255,.78)");
  /* the signature, like the one at the foot of a certificate */
  if(sg.naturalWidth){x.globalAlpha=.94;o.note?x.drawImage(sg,W/2-145,1218,290,112):x.drawImage(sg,W/2-160,1186,320,124);x.globalAlpha=1}
  x.direction="ltr";x.font=`600 34px ${f}`;const t="Infinix Academy KSA  ·  infinixtrain.lol",w=x.measureText(t).width,q=ic.naturalWidth?66:0;if(q)x.drawImage(ic,W/2-(w+q)/2,1354,48,48);x.fillStyle="rgba(255,255,255,.86)";x.textAlign="left";x.fillText(t,W/2-(w+q)/2+q,1390);
  try{return await new Promise(r=>c.toBlob(r,"image/jpeg",.92))}catch(e){if(o.plain)throw e;return card({...o,plain:true})}}

/* ---------- full screen ---------- */
const CSS=`.wb{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:max(16px,env(safe-area-inset-top)) 20px max(18px,env(safe-area-inset-bottom));color:#fff;background:#08090d;overflow:hidden auto;overscroll-behavior:contain;opacity:0;transition:opacity .22s;font-family:var(--font);text-align:center;-webkit-user-select:none;user-select:none}
.wb.on{opacity:1}.wb::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 58% at 50% 36%,color-mix(in srgb,var(--wc) 62%,#08090d),#08090d 78%);pointer-events:none}
.wb [hidden]{display:none!important}.wb>*{position:relative}.wb-b{width:min(100%,52vh,440px);aspect-ratio:1;flex:0 1 auto;min-height:0;cursor:grab;touch-action:none;display:block}.wb-b:active{cursor:grabbing}
.wb-fx{position:absolute!important;inset:0;width:100%;height:100%;pointer-events:none}
.wb-t{width:100%;max-width:440px}.wb-t h2{font-size:clamp(25px,7.4vw,34px);line-height:1.2;margin:0;outline:none;text-wrap:balance}.wb-t p{margin:8px 0 0;font-size:17px;color:#e6e6ea}.wb-t .wb-s{font-weight:600;color:var(--wm)}.wb-t .wb-n{font-size:15px;color:#c9cad2}
.wb-a{width:100%;max-width:400px;display:grid;gap:10px;margin-top:22px}.wb-a button,.wb-a a{min-height:52px;border-radius:999px;border:0;font:700 17px var(--font);display:grid;place-items:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;text-decoration:none}
.wb-g{background:#d9dde6 linear-gradient(170deg,#fff,#d5dae4);color:#0b0d12;box-shadow:3px 6px 14px rgba(0,0,0,.5),inset 0 1px 0 #fff,inset 0 -2px 3px rgba(60,75,105,.22)}.wb-k{color:#f5f5f7;border:1px solid rgba(255,255,255,.22)!important;background:rgba(20,22,28,.72)}
.wb-a :active{transform:scale(.975)}.wb :is(button,canvas):focus-visible{outline:3px solid #ffd166;outline-offset:3px}.wb-b:focus-visible{outline-offset:-6px;border-radius:32px}
.wb-t,.wb-a{opacity:0;transform:translateY(14px);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}.wb.in :is(.wb-t,.wb-a){opacity:1;transform:none}.wb.in .wb-a{transition-delay:.09s}
.wb-p{display:none;flex-direction:column;align-items:center;gap:14px;width:100%;max-width:440px;min-height:0}.wb.pic :is(.wb-b,.wb-t,.wb-m){display:none}.wb.pic .wb-p{display:flex}.wb-p img{display:block;max-width:100%;max-height:62vh;height:auto;width:auto;border-radius:20px;box-shadow:0 14px 44px rgba(0,0,0,.55);-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}.wb-p p{margin:0;font-size:17px;line-height:1.5}
@media (max-height:620px){.wb{justify-content:flex-start}.wb-b{width:min(70vw,44vh)}.wb-a{margin-top:14px}}
@media (orientation:landscape) and (max-height:520px){.wb-b{width:40vh}.wb-a{grid-template-columns:1fr 1fr}}
@media (prefers-reduced-motion:reduce){.wb,.wb-t,.wb-a{transition:none}}`;
let live=null;
export const close=()=>{if(live)live()};
export function open(o){close();
  if(!document.getElementById("wbcss")){const s=document.createElement("style");s.id="wbcss";s.textContent=CSS;document.head.append(s)}
  const w=o.words,M=MT[o.gold?"gold":"silver"],el=document.createElement("div");el.className="wb";el.dir=o.rtl?"rtl":"ltr";el.style.setProperty("--wc",o.color);el.style.setProperty("--wm",M[2]);el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","wbh");
  el.innerHTML=`<canvas class="wb-fx" aria-hidden="true"></canvas><canvas class="wb-b" tabindex="0" role="img"></canvas><div class="wb-t"><h2 id="wbh" tabindex="-1"></h2><p class="wb-s"></p><p class="wb-n"></p></div><div class="wb-p"><img alt=""><p></p></div><div class="wb-a"><button type="button" class="wb-g wb-m"></button><button type="button" class="wb-g wb-d" hidden></button><button type="button" class="wb-k"></button></div>`;
  const q=s=>el.querySelector(s),pc=matchMedia("(hover:hover) and (pointer:fine)").matches,fx=q(".wb-fx");q("h2").textContent=o.title;q(".wb-s").textContent=o.sub;q(".wb-n").textContent=o.note||(o.calm?"":w.turn);q(".wb-m").textContent=w.send;q(".wb-k").textContent=w.go;q(".wb-d").textContent=w.save;q(".wb-p p").textContent=pc&&w.pc||w.hold;let cv=q(".wb-b");cv.setAttribute("aria-label",o.title+". "+(o.calm?"":w.turn));
  const from=document.activeElement,back=[...document.body.children].filter(e=>e!==el&&!e.inert&&!/^(SCRIPT|STYLE)$/.test(e.tagName));document.body.append(el);back.forEach(e=>e.inert=true);
  const D=Math.min(2,devicePixelRatio||1),px=Math.round(Math.min(cv.clientWidth||320,440)*D);cv.width=cv.height=px;let r=gl3(cv,o);
  const plain=()=>{const n=cv.cloneNode();n.width=n.height=px;n.getContext("2d").drawImage(flat(o,px),0,0);cv.replaceWith(n);cv=n;n.style.cursor="auto";n.removeAttribute("tabindex");n.setAttribute("aria-label",o.title);if(!o.note)q(".wb-n").textContent=""};
  if(!r)plain();else cv.addEventListener("webglcontextlost",()=>{if(!dead&&r){r=null;drag=null;plain()}});
  let raf=0,dead=false,t0=0,last=0,ax=0,ay=0,vx=0,vy=0,drag=null,rest=0,hit=false;const P=[],X=fx.getContext("2d");let fw=0,fh=0,ox=0,oy=0,R=0;
  const HOME=[.12,-.26],LAND=.95;
  function burst(){fw=fx.clientWidth;fh=fx.clientHeight;const k=Math.min(1.5,D);fx.width=fw*k;fx.height=fh*k;X.scale(k,k);const b=cv.getBoundingClientRect();ox=b.left+b.width/2;oy=b.top+b.height/2;R=b.width*.4;const c=o.gold?["#fff3c4","#f3c04b","#dc982b","#ffdf8a"]:["#ffffff","#cfd6e0","#99a3b1","#eef2f7"];
    for(let i=0;i<64;i++){const a=Math.random()*TAU,s=R*(2.1+Math.random()*3.6);P.push({x:ox+Math.cos(a)*R*.8,y:oy+Math.sin(a)*R*.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-R*.8,f:Math.random()*6,w:3+Math.random()*9,s:2+Math.random()*4.5,l:.9+Math.random()*1.1,m:0,c:c[i%4],k:i%3})}
    P.forEach(p=>p.m=p.l)}
  function flakes(dt,ring){X.clearRect(0,0,fw,fh);if(ring<1){X.globalAlpha=(1-ring)*.75;X.strokeStyle=M[2];X.lineWidth=2+(1-ring)*7;X.beginPath();X.arc(ox,oy,R*(1+ring*1.25),0,TAU);X.stroke()}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}const d=Math.exp(-2.6*dt);p.vx*=d;p.vy=p.vy*d+R*1.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.f+=p.w*dt;X.globalAlpha=Math.min(1,p.l/.45);X.fillStyle=p.c;const h=Math.abs(Math.cos(p.f));
      if(p.k){X.save();X.translate(p.x,p.y);X.rotate(p.f*.4);X.fillRect(-p.s,-p.s*.6*h,p.s*2,p.s*1.2*h+.4);X.restore()}else{X.beginPath();X.arc(p.x,p.y,p.s*.42,0,TAU);X.fill()}}
    X.globalAlpha=1}
  const chime=()=>{if(!o.tone)return;[[0,523],[.09,659],[.18,784],[.3,1047]].forEach(([d,f])=>setTimeout(()=>!dead&&o.tone(f,.28,"triangle",.1),d*1000))};
  const out=t=>1-Math.pow(1-t,3),bk=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
  function frame(ts){if(dead)return;raf=0;if(!t0)t0=last=ts;const dt=Math.min(.04,(ts-last)/1000);last=ts;const t=(ts-t0)/1000;let s=1,sw=-9,fl=0,more=false;
    if(t<LAND){const u=t/LAND;s=.2+.8*bk(clamp(u,0,1));ay=HOME[1]+(1-out(u))*-TAU*2;ax=HOME[0]+(1-out(u))*.7;more=true}
    else{if(!hit){hit=true;burst();chime();el.classList.add("in")}
      const a=t-LAND;fl=Math.max(0,.55*(1-a/.3));sw=a<1.3?-1.7+a/1.3*3.4:-9;if(P.length||a<.6){flakes(dt,Math.min(1,a/.55));more=true}
      if(!drag){const idle=Math.max(0,1-Math.max(0,rest-5)/2),gx=HOME[0]+Math.sin(t*1.1)*.05*idle,gy=HOME[1]+Math.sin((t-LAND)*.9)*.3*idle;vx+=((gx-ax)*26-vx*6)*dt;vy+=((gy-ay)*26-vy*6)*dt;ax+=vx*dt;ay+=vy*dt;rest+=dt;if(rest<7||Math.abs(vx)+Math.abs(vy)>.004)more=true}else more=true;if(a<1.4)more=true}
    if(r)r.draw(ax,ay,{s,sweep:sw,flash:fl});if(more)raf=requestAnimationFrame(frame)}
  const kick=()=>{if(!raf&&!dead&&r&&!o.calm){last=performance.now();raf=requestAnimationFrame(frame)}};
  if(o.calm||!r){if(r)r.draw(HOME[0],HOME[1],{sweep:-.75});el.classList.add("in");if(!o.calm){burst();P.length=0}chime()}else{r.draw(0,0,{s:.01});raf=requestAnimationFrame(frame)}
  if(r&&!o.calm){cv.addEventListener("pointerdown",e=>{if(!hit)return;drag={x:e.clientX,y:e.clientY,ax,ay,px:e.clientX,t:performance.now()};vx=vy=0;try{cv.setPointerCapture(e.pointerId)}catch(z){}kick()});
    cv.addEventListener("pointermove",e=>{if(!drag)return;const n=performance.now(),k=3.1/(cv.clientWidth||300);vy=clamp((e.clientX-drag.px)*k/Math.max(.008,(n-drag.t)/1000),-14,14);drag.px=e.clientX;drag.t=n;ay=drag.ay+(e.clientX-drag.x)*k;ax=clamp(drag.ax+(e.clientY-drag.y)*k,-1.1,1.1)});
    const up=()=>{if(!drag)return;drag=null;rest=0;ay=((ay+Math.PI)%TAU+TAU)%TAU-Math.PI;kick()};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
    cv.addEventListener("keydown",e=>{const d={ArrowLeft:[0,-3],ArrowRight:[0,3],ArrowUp:[-3,0],ArrowDown:[3,0]}[e.key];if(!d||!hit)return;e.preventDefault();vx+=d[0];vy+=d[1];rest=0;kick()})}
  /* the picture is made early, because an iPhone opens the share sheet only straight from the tap */
  let file=null,url="";const made=new Promise(z=>setTimeout(z,o.calm?60:1500)).then(()=>dead?null:card(o)).then(b=>{if(b&&!dead){file=new File([b],"infinix-badge.jpg",{type:"image/jpeg"});url=URL.createObjectURL(b);q(".wb-p img").src=url;q(".wb-p img").alt=o.title+". "+o.sub}}).catch(e=>console.warn("badge picture:",e));
  const pic=()=>{el.classList.add("pic");el.scrollTop=0;const d=q(".wb-d");if(pc||o.save||window.IA_SAVE)d.hidden=false;(pc?d:q(".wb-k")).focus({preventScroll:true})};
  q(".wb-m").addEventListener("click",()=>{if(file){let can=false;if(!pc)try{can=!!navigator.canShare&&navigator.canShare({files:[file]})}catch(e){}if(can){navigator.share({files:[file]}).catch(e=>{if(e&&e.name!=="AbortError")pic()});return}pic()}else made.then(()=>file&&!dead&&pic())});
  q(".wb-d").addEventListener("click",()=>{const s=o.save||window.IA_SAVE;if(!file)return;if(s)return s(file);const a=document.createElement("a");a.href=url;a.download=file.name;el.append(a);a.click();a.remove()});
  const key=e=>{if(e.key==="Escape"){e.preventDefault();end()}else if(e.key==="Tab"){const f=[...el.querySelectorAll("button,canvas[tabindex]")].filter(b=>!b.hidden&&b.offsetParent),i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}};
  function end(){if(dead)return;dead=true;live=null;cancelAnimationFrame(raf);removeEventListener("keydown",key,true);removeEventListener("hashchange",end);back.forEach(e=>e.inert=false);el.classList.remove("on");if(r)setTimeout(r.end,300);if(url)setTimeout(()=>URL.revokeObjectURL(url),4000);setTimeout(()=>el.remove(),o.calm?0:220);if(from&&from.isConnected)from.focus({preventScroll:true});if(o.done)o.done()}
  live=end;q(".wb-k").addEventListener("click",end);addEventListener("keydown",key,true);addEventListener("hashchange",end);
  requestAnimationFrame(()=>el.classList.add("on"));q("h2").focus({preventScroll:true})}
