/* Pyrotechnics: the finale's fireworks, on their own so the look can change without touching the game.
 * Canvas 2D, no dependencies, additive blending. Every burst is a pure function of (burst, age) and draws from its own
 * seeded random stream, so frames never flicker and the same show can be redrawn at any moment.
 * Units: the art is authored on a 390-wide phone; game.js scales the context (FINALE.S) to the real screen.
 *   FINALE.burst(c, b, age)          b = {type:'ring'|'peony'|'cross'|'willow'|'spinner', x, y, s, seed, cols?}
 *   FINALE.rise(c, x0, y0, x1, y1, u, colour)   a rocket going up, u 0..1
 *   FINALE.stage()                   a layer that draws additively and blooms onto the screen: begin / end
 *   FINALE.COL, FINALE.LIFE, FINALE.RISEC, FINALE.PAL
 */
window.FINALE = (() => {
"use strict";
// ===== Pyrotechnics finale fireworks: reusable canvas-2D particle code =====
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hexRgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function rgba(c,a,lift){ // lift 0..1 mixes toward white
  const [r,g,b]=Array.isArray(c)?c:hexRgb(c);lift=lift||0;
  return `rgba(${Math.round(r+(255-r)*lift)},${Math.round(g+(255-g)*lift)},${Math.round(b+(255-b)*lift)},${Math.max(0,Math.min(1,a))})`}
// soft round glow: white-hot core, coloured halo
function glowDot(ctx,x,y,r,color,a){
  a=a==null?1:a;const g=ctx.createRadialGradient(x,y,0,x,y,r*3.2);
  g.addColorStop(0,rgba(color,a,.85));g.addColorStop(.2,rgba(color,a*.8,.15));
  g.addColorStop(.5,rgba(color,a*.2,0));g.addColorStop(1,rgba(color,0,0));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3.2,0,7);ctx.fill();}
// tapered gradient trail through pts (tail first). width grows + brightens toward head.
function trail(ctx,pts,color,w,a){
  const n=pts.length-1;if(n<1)return;ctx.lineCap='round';
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<n;i++){const u=(i+1)/n,k=u*u;
      ctx.strokeStyle=pass?rgba(color,a*(.15+.85*k),.08+.5*k):rgba(color,a*.16*k,0);
      ctx.lineWidth=(pass?w:w*3.4)*(.15+.85*u);
      ctx.beginPath();ctx.moveTo(pts[i][0],pts[i][1]);ctx.lineTo(pts[i+1][0],pts[i+1][1]);ctx.stroke();}}}
// one spark: position at age t under drag k and gravity g
function sparkPos(cx,cy,vx,vy,k,g,t){const d=(1-Math.exp(-k*t))/k;return[cx+vx*d,cy+vy*d+g*(t-d)/k]}
function drawSpark(ctx,p,t,o){ // p={cx,cy,vx,vy,color,w}; o={k,g,life,trailT,L,a}
  const fade=Math.max(0,1-Math.pow(t/o.life,2.2));if(fade<=0)return;
  const pts=[];for(let i=o.L;i>=0;i--){const tt=Math.max(0,t-i*o.trailT/o.L);pts.push(sparkPos(p.cx,p.cy,p.vx,p.vy,o.k,o.g,tt));}
  trail(ctx,pts,p.color,p.w*(.6+.4*fade),o.a*fade);
  const h=pts[pts.length-1];glowDot(ctx,h[0],h[1],p.w*.75*(.6+.5*fade),p.color,o.a*fade);}
function shellBurst(ctx,cx,cy,sparks,o,t){for(const s of sparks)drawSpark(ctx,{cx,cy,...s},t,o)}
// ---- burst builders: return spark arrays {vx,vy,color,w} ----
function ringSparks(R,n,color,w,k,rot,squash){const a=[];for(let i=0;i<n;i++){const th=rot+i/n*Math.PI*2;a.push({vx:Math.cos(th)*R*k,vy:Math.sin(th)*R*k*(squash||1),color,w})}return a}
function peonySparks(rnd,R,n,colors,w,k){const a=[];for(let i=0;i<n;i++){const th=rnd()*6.283,sp=R*k*(.82+.18*rnd());a.push({vx:Math.cos(th)*sp,vy:Math.sin(th)*sp,color:colors[i%colors.length],w})}return a}
function sphereSparks(rnd,R,n,color,w,k){ // even-ish sphere projection: denser rim, layered
  const a=[];for(let i=0;i<n;i++){const th=i*2.39996,rr=Math.sqrt((i+.5)/n)*R*k;const j=.97+.06*rnd();a.push({vx:Math.cos(th)*rr*j,vy:Math.sin(th)*rr*j,color,w})}return a}
function spinnerSparks(R,arms,per,color,w,k,twist){const a=[];for(let m=0;m<arms;m++)for(let i=1;i<=per;i++){const f=i/per,th=m/arms*6.283+Math.PI/4+f*twist;a.push({vx:Math.cos(th)*R*k*f,vy:Math.sin(th)*R*k*f,color,w:w*(.7+.5*f)})}return a}
function crossArms(R,per,color,w,k){const a=[];for(let m=0;m<4;m++)for(let i=1;i<=per;i++){const f=i/per,th=m*Math.PI/2+.0;a.push({vx:Math.cos(th)*R*k*f,vy:Math.sin(th)*R*k*f,color,w:w*(.6+.5*f),arm:m,f})}return a}
function crackle(ctx,rnd,cx,cy,R,n,color,t){ // twinkling glitter specks
  for(let i=0;i<n;i++){const th=rnd()*6.283,r=R*Math.sqrt(rnd());const x=cx+Math.cos(th)*r,y=cy+Math.sin(th)*r;
    const s=.6+rnd()*1.3;glowDot(ctx,x,y,s,color,.55+.45*rnd());
    if(rnd()<.25){ctx.strokeStyle=rgba('#fff2c0',.7,0);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-s*4,y);ctx.lineTo(x+s*4,y);ctx.moveTo(x,y-s*4);ctx.lineTo(x,y+s*4);ctx.stroke();}}}
function rocketTrail(ctx,x0,y0,x1,y1,color,w){ // rising comet: long tapered tail + hot head
  const pts=[];const n=26;for(let i=0;i<=n;i++){const u=i/n;pts.push([x0+(x1-x0)*u+Math.sin(u*9)*1.4*u,y0+(y1-y0)*u]);}
  trail(ctx,pts,color,w,.9);const h=pts[n];glowDot(ctx,h[0],h[1],w*1.2,color,1);}
function haze(ctx,x,y,r,color,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a,0));g.addColorStop(.5,rgba(color,a*.4,0));g.addColorStop(1,rgba(color,0,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}

// ===== Animated bursts: drawBurst(c,burst,age) draws the exact state `age` seconds after the burst =====
const PAL={red:'#ff3348',teal:'#28e6d0',gold:'#ffc23a',purple:'#a87bff',pink:'#ff7fc0',white:'#fff4d2',rose:'#ff9aa8',blue:'#6fb4ff'};
const BURST_LIFE={ring:1.7,peony:2.0,cross:1.9,willow:2.7,spinner:1.8};
function crackleT(c,seed,cx,cy,R,n,color,age,start,life){ // glitter that drifts down and twinkles
  if(age<start)return;const r=mulberry32(seed),u=age-start;
  for(let i=0;i<n;i++){const th=r()*6.283,rr=R*Math.sqrt(r()),ph=r()*40,sz=.6+r()*1.2,fade=Math.max(0,1-Math.pow(age/life,2));
    const x=cx+Math.cos(th)*rr,y=cy+Math.sin(th)*rr+u*u*9+u*6;const tw=Math.pow(Math.max(0,Math.sin(age*13+ph)),2);const a=tw*fade;if(a<.05)continue;
    glowDot(c,x,y,sz,color,a);c.strokeStyle=rgba('#fff2c0',a*.7,0);c.lineWidth=.7;c.beginPath();c.moveTo(x-sz*3.5,y);c.lineTo(x+sz*3.5,y);c.moveTo(x,y-sz*3.5);c.lineTo(x,y+sz*3.5);c.stroke();}}
function drawBurst(c,b,age){
  if(age<0)return;const life=BURST_LIFE[b.type]*(b.life||1);if(age>life)return;const {x:cx,y:cy,s}=b,r=mulberry32(b.seed||1);
  const cols=b.cols||[];
  if(age<.28){const u=1-age/.28;glowDot(c,cx,cy,(5+12*s)*(1-u*.4),PAL.white,.5*u);}
  if(b.type==='ring'){const o={k:2.6,g:10,life,trailT:.3,L:16,a:.95};
    shellBurst(c,cx,cy,ringSparks(104*s,56,cols[0]||PAL.red,2.2*s+.3,2.6,r()),o,age);
    shellBurst(c,cx,cy,ringSparks(56*s,30,cols[1]||PAL.gold,1.7*s+.2,2.6,.05),{...o,trailT:.22},age);
    crackleT(c,b.seed+1,cx,cy,100*s,12,PAL.rose,age,.7,life);}
  else if(b.type==='peony'){const o={k:2.6,g:26,life,trailT:.3,L:16,a:.92};
    const oc=cols[0]||PAL.pink;
    shellBurst(c,cx,cy,peonySparks(r,158*s,Math.round(60+50*s),[oc,oc,cols[2]||PAL.rose],1.9*s+.3,2.6),o,age);
    shellBurst(c,cx,cy,sphereSparks(r,98*s,Math.round(24+24*s),cols[1]||PAL.gold,1.7*s+.2,2.6),{...o,trailT:.25},age);
    shellBurst(c,cx,cy,ringSparks(52*s,14,PAL.white,1.3*s+.2,2.6,.2),{...o,trailT:.2},age);
    crackleT(c,b.seed+1,cx,cy,140*s,Math.round(14+26*s),PAL.white,age,.6,life);}
  else if(b.type==='willow'){const o={k:1.5,g:150,life,trailT:1.0,L:40,a:.7};
    shellBurst(c,cx,cy,peonySparks(r,84*s,Math.round(40+30*s),[cols[0]||PAL.gold,'#ffc24a'],1.5*s+.2,1.5),o,age);
    crackleT(c,b.seed+1,cx,cy+50*s,70*s,Math.round(16+24*s),cols[0]||PAL.gold,age,.9,life);}
  else if(b.type==='spinner'){const o={k:2.2,g:4,life,trailT:.3,L:18,a:.95};
    shellBurst(c,cx,cy,spinnerSparks(82*s,4,7,cols[0]||PAL.purple,1.9*s+.2,2.2,2.6),o,age);
    shellBurst(c,cx,cy,spinnerSparks(50*s,4,5,cols[1]||PAL.blue,1.5*s+.2,2.2,-2.2),{...o,trailT:.22},age);
    crackleT(c,b.seed+1,cx,cy,80*s,10,PAL.white,age,.6,life);}
  else if(b.type==='cross'){const R=98*s,k=2.3,ts=.55;
    // ALL randomness is drawn up front, in a fixed order, independent of age (no per-frame re-rolls)
    const arms=[];for(let m=0;m<4;m++){const n=m===0?13:9,base=m*Math.PI/2+(r()-.5)*.55,sp=[];
      for(let i=0;i<n;i++)sp.push({dth:(r()-.5)*.34,ds:.92+.16*r()});
      const mini=[];for(let j=0;j<4;j++)mini.push({a:j*Math.PI/2+r()*.8,v:76+r()*26});
      arms.push({m,n,base,sp,mini,side:m%2===0});}
    for(const A of arms){const o={k,g:A.side?210:80,life,trailT:.3,L:14,a:.95};
      for(let i=1;i<=A.n;i++){const f=i/A.n,q=A.sp[i-1],th=A.base+q.dth*(1-f*.3),sp=R*k*f*q.ds;
        drawSpark(c,{cx,cy,vx:Math.cos(th)*sp,vy:Math.sin(th)*sp,color:PAL.teal,w:(1.4+1.0*f)*(.6+.4*s)},age,o);}
      const sp=R*k*.98,p=sparkPos(cx,cy,Math.cos(A.base)*sp,Math.sin(A.base)*sp,k,o.g,ts);
      if(age>ts){for(let j=0;j<4;j++){const q=A.mini[j],v=q.v*(.6+.4*s);
        drawSpark(c,{cx:p[0],cy:p[1],vx:Math.cos(q.a)*v,vy:Math.sin(q.a)*v-8,color:j%2?PAL.white:PAL.teal,w:1.6},age-ts,{k:2.6,g:150,life:1.1,trailT:.22,L:10,a:.95});}
        const fl=Math.max(0,1-(age-ts)/.3);if(fl>0)glowDot(c,p[0],p[1],5*s,PAL.white,.7*fl);}}
    crackleT(c,b.seed+1,cx,cy+20,90*s,14,PAL.teal,age,.9,life);}
}
// rising rocket: u in 0..1 is progress from (x0,y0) up to (x1,y1)
function riseTrail(c,x0,y0,x1,y1,u,color){if(u<=0||u>=1)return;const e=1-Math.pow(1-u,1.6),pts=[];const t0=Math.max(0,e-.42);
  for(let i=0;i<=20;i++){const v=t0+(e-t0)*i/20;pts.push([x0+(x1-x0)*v+Math.sin(v*9)*1.4*v,y0+(y1-y0)*v]);}
  trail(c,pts,color,2.0,.9);const h=pts[20];glowDot(c,h[0],h[1],2.4,color,1);}

// ---- the screen layer: draw everything additively, then lay it on the screen sharp plus two cheap glows.
// The glows are the layer shrunk and stretched back (no ctx.filter, which older phones lack).
function stage() {
  const L = document.createElement("canvas"), s1 = document.createElement("canvas"), s2 = document.createElement("canvas");
  const lc = L.getContext("2d"), c1 = s1.getContext("2d"), c2 = s2.getContext("2d");
  let W = 0, H = 0, D = 1;
  return {
    // W,H in CSS px; d = layer pixels per CSS px. Returns the context, already in CSS px, additive.
    begin(w, h, d) {
      if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; L.width = Math.round(w * d); L.height = Math.round(h * d);
        s1.width = Math.max(8, Math.round(L.width / 4)); s1.height = Math.max(8, Math.round(L.height / 4));
        s2.width = Math.max(8, Math.round(L.width / 12)); s2.height = Math.max(8, Math.round(L.height / 12)); }
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = "source-over"; lc.clearRect(0, 0, L.width, L.height);
      lc.setTransform(d, 0, 0, d, 0, 0); lc.globalCompositeOperation = "lighter"; return lc;
    },
    // paint onto the target (already scaled to CSS px). glow: 2 = both glows, 1 = near glow only, 0 = sharp only
    end(t, glow) {
      t.save(); t.globalCompositeOperation = "lighter"; t.imageSmoothingEnabled = true; t.imageSmoothingQuality = "low";
      t.globalAlpha = 1; t.drawImage(L, 0, 0, W, H);
      if (glow > 0) { c1.clearRect(0, 0, s1.width, s1.height); c1.drawImage(L, 0, 0, s1.width, s1.height); t.globalAlpha = 0.55; t.drawImage(s1, 0, 0, W, H); }
      if (glow > 1) { c2.clearRect(0, 0, s2.width, s2.height); c2.drawImage(s1, 0, 0, s2.width, s2.height); t.globalAlpha = 0.75; t.drawImage(s2, 0, 0, W, H); }
      t.restore();
    },
  };
}
const RISEC = { ring: PAL.red, peony: PAL.pink, cross: PAL.teal, willow: PAL.gold, spinner: PAL.purple };
return { burst: drawBurst, rise: riseTrail, stage, glowDot, PAL, LIFE: BURST_LIFE, RISEC, COL: [PAL.red, PAL.teal, PAL.gold, PAL.purple], TYPES: ["ring", "cross", "willow", "spinner"] };
})();
