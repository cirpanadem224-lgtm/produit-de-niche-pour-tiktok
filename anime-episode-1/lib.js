// Outils de dessin : tout dépend uniquement du temps t (aucun hasard non fixé)
const W=1080,H=1920,TAU=Math.PI*2,INK='#1b1426';
let c;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=x=>x*x*(3-2*x),outQ=x=>1-Math.pow(1-x,4),inQ=x=>x*x*x;
const back=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,s=0)=>{const i=Math.floor(x),f=x-i;return lerp(hash(i+s*57),hash(i+1+s*57),io(f))*2-1};
const two=t=>Math.floor(t*12+1e-6)/12;
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
function at(x,y,s,r,fn,sy){c.save();c.translate(x,y);c.rotate(r||0);c.scale(s,sy===undefined?s:sy);fn();c.restore()}
function poly(p){const q=new Path2D();p.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));q.closePath();return q}
function shape(p,fill,lw=7){if(lw){c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=INK;c.stroke(p)}c.fillStyle=fill;c.fill(p)}
function group(ps,fill,lw=12){c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=INK;ps.forEach(p=>c.stroke(p));c.fillStyle=fill;ps.forEach(p=>c.fill(p))}
function clipIn(p,fn){c.save();c.clip(p);fn();c.restore()}
function line(pts,w,col){c.beginPath();c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col||INK;pts.forEach((a,i)=>i?(a.length==4?c.quadraticCurveTo(...a):c.lineTo(...a)):c.moveTo(...a));c.stroke()}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function grad(y0,y1,st){const g=c.createLinearGradient(0,y0,0,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g}
function glow(x,y,r,col,a=1){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function lock(x1,y1,x2,y2,tx,ty,b=0){const q=new Path2D();const mx=(x1+x2)/2,my=(y1+y2)/2,dx=tx-mx,dy=ty-my;const nx=-dy*b,ny=dx*b;q.moveTo(x1,y1);q.quadraticCurveTo((x1+tx)/2+nx,(y1+ty)/2+ny,tx,ty);q.quadraticCurveTo((x2+tx)/2+nx,(y2+ty)/2+ny,x2,y2);q.closePath();return q}
function limbPath(a,b,w0,w1){const q=new Path2D(),an=Math.atan2(b[1]-a[1],b[0]-a[0]);q.arc(a[0],a[1],w0,an+Math.PI/2,an-Math.PI/2);q.arc(b[0],b[1],w1,an-Math.PI/2,an+Math.PI/2);q.closePath();return q}
function limb(a,b,d,w,col,sh){const ps=[limbPath(a,b,w[0],w[1]),limbPath(b,d,w[1],w[2])];group(ps,col,11);
 c.save();const u=new Path2D();ps.forEach(p=>u.addPath(p));c.clip(u);c.translate(-w[1]*.75,w[1]*.35);c.fillStyle=sh;ps.forEach(p=>c.fill(p));c.restore()}
const pol=(p,l,a)=>[p[0]+l*Math.sin(a),p[1]+l*Math.cos(a)];

// ---------- personnages ----------
const CH={
 mika:{skin:'#ffd9bd',skinS:'#e9a48c',hair:'#e8703a',hairS:'#b04427',hairH:'#ffb06a',iris:['#7a2f0c','#ffb52e'],top:'#f6ead2',topS:'#cdb49d',leg:'#35406e',legS:'#222a50',boot:'#7a4630',bootS:'#4f2a22',hand:'#ffd9bd',handS:'#e9a48c',ew:32,eh:36},
 ren:{skin:'#f8dccb',skinS:'#cf9f9f',hair:'#c9d1e4',hairS:'#8a93b8',hairH:'#ffffff',iris:['#123a6e','#8fe4ff'],top:'#2b3974',topS:'#1a2250',leg:'#23263f',legS:'#15172b',boot:'#2a2433',bootS:'#15121d',hand:'#2c2938',handS:'#17151f',ew:31,eh:22}};
function eye(ch,x,y,side,e,sc=1){
 const w=ch.ew,h=ch.eh*(e.wide?1.18:1);const op=(e.wink&&side==e.wink)?0:(e.open===undefined?1:e.open);
 c.save();c.translate(x,y);c.scale(side*sc,1);
 if(op<.16){c.beginPath();const d=(e.happy||e.wink)?-22:14;c.moveTo(-w,2);c.quadraticCurveTo(0,2+d*1.4,w,0);c.lineWidth=8;c.lineCap='round';c.strokeStyle=INK;c.stroke();c.restore();return}
 c.save();c.scale(1,op);
 const p=new Path2D();p.moveTo(-w,4);p.quadraticCurveTo(-w*.75,-h*.95,-2,-h);p.quadraticCurveTo(w*.85,-h*.95,w,-h*.15);p.quadraticCurveTo(w*.85,h*.85,2,h);p.quadraticCurveTo(-w*.8,h*.85,-w,4);
 c.fillStyle='#fffdf8';c.fill(p);
 c.save();c.clip(p);c.scale(side,1);
 const lx=(e.look?e.look[0]:0)*13,ly=(e.look?e.look[1]:0)*9,k=e.shock?.5:1;
 const g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,ch.iris[0]);g.addColorStop(.45,ch.iris[0]);g.addColorStop(1,ch.iris[1]);
 c.beginPath();c.ellipse(lx,ly,w*.64*k,Math.max(h*.9,26)*k,0,0,TAU);c.fillStyle=g;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();
 c.beginPath();c.ellipse(lx,ly-1,w*.27*k,h*.42*k,0,0,TAU);c.fillStyle=INK;c.fill();
 c.fillStyle='rgba(60,30,70,.28)';c.fillRect(-w*1.2,-h*1.1,w*2.4,h*.55);
 c.fillStyle='#fff';c.beginPath();c.ellipse(lx+8*k,ly-h*.42,7.5*k,8.5*k,0,0,TAU);c.fill();c.beginPath();c.arc(lx-8*k,ly+h*.42,4*k,0,TAU);c.fill();
 if(e.tear){c.fillStyle='rgba(190,235,255,.9)';c.beginPath();c.ellipse(0,h*.92,w*.9,h*.3,0,0,TAU);c.fill()}
 c.restore();
 const l=new Path2D();l.moveTo(-w-2,7);l.quadraticCurveTo(-w*.75,-h*1.12,-2,-h-3);l.quadraticCurveTo(w*.9,-h*1.05,w+11,-h*.5);l.quadraticCurveTo(w+4,-h*.2,w+1,2);l.quadraticCurveTo(w*.8,-h*.7,0,-h+7);l.quadraticCurveTo(-w*.65,-h*.75,-w-2,7);c.fillStyle=INK;c.fill(l);
 if(ch===CH.mika){line([[w*.9,-h*.5],[w+20,-h*.72]],5,INK);line([[w*.6,-h*.85],[w+8,-h*1.08]],5,INK)}line([[-w*.35,h*.95],[w*.45,h*1.02,w*.88,h*.5]],3.5,INK);
 c.restore();c.restore()}
function mouth(e,x,y){
 c.save();c.translate(x,y);const k=e.talk||0,m=e.mouth||'flat';
 const open=(w,h,teeth)=>{const p=new Path2D();p.moveTo(-w,-2);p.quadraticCurveTo(0,-7,w,-2);p.quadraticCurveTo(w*.8,h,0,h);p.quadraticCurveTo(-w*.8,h,-w,-2);shape(p,'#7c2233',6);clipIn(p,()=>{c.fillStyle='#ef7f7c';c.beginPath();c.ellipse(0,h,w*.65,h*.42,0,0,TAU);c.fill();if(teeth)rect(-w,-9,2*w,13,'#fff')})};
 if(m=='shout'||m=='laugh')open(24,20+k*12,1);
 else if(k>.12)open(11+k*9,6+k*22,k>.6);
 else if(m=='grin'){const p=new Path2D();p.moveTo(-27,-6);p.quadraticCurveTo(0,4,29,-10);p.quadraticCurveTo(18,20,-2,18);p.quadraticCurveTo(-20,16,-27,-6);shape(p,'#fff',5.5)}
 else if(m=='o'){c.beginPath();c.ellipse(0,2,8,11,0,0,TAU);c.fillStyle='#7c2233';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
 else if(m=='smile')line([[-20,-4],[0,13,21,-5]],5.5);
 else if(m=='sad')line([[-15,5],[0,-7,15,5]],5.5);
 else if(m=='wave')line([[-22,0],[-13,-9,-6,0],[2,9,9,0],[16,-8,23,0]],5.5);
 else line([[-13,0],[0,2,14,-1]],5.5);
 c.restore()}
function hairBack(n,t,wd){const ch=CH[n];
 if(n=='mika'){const a=[[-60,-90,-10,-118,-78,-168],[-25,-115,35,-118,2,-186],[20,-115,75,-88,74,-160],[60,-95,100,-45,138,-112],[85,-60,102,5,158,-36],[80,-5,92,50,146,48],[55,35,86,62,112,104],[-60,-95,-100,-45,-136,-104],[-85,-60,-102,5,-152,-28],[-80,-5,-92,50,-142,50],[-55,35,-86,62,-108,106],[-50,60,0,70,-48,126],[0,70,50,60,46,124]];
  const ps=a.map((l,i)=>lock(l[0],l[1],l[2],l[3],l[4]+wd*16+noise(t*2.2,i)*9,l[5]+noise(t*2.2,i+40)*7,.13*(i%2?1:-1)));const q=new Path2D();q.ellipse(0,-15,106,108,0,0,TAU);ps.push(q);group(ps,ch.hairS,13);
  c.save();c.scale(.94,.94);c.translate(6,-9);c.fillStyle=ch.hair;ps.slice(0,6).forEach(p=>c.fill(p));c.restore()}
 else{const q=new Path2D();q.ellipse(0,-14,103,107,0,0,TAU);const ps=[q];ps.push(lock(-90,-30,-40,60,-104+wd*6,112+noise(t*2,3)*8,-.1),lock(90,-30,40,60,104+wd*10,108+noise(t*2,5)*8,.1));group(ps,ch.hairS,13)}}
function ponytail(t,wd,bx=-10,by=60,len=430){const ch=CH.ren,A=[],B=[],n=12;for(let i=0;i<=n;i++){const k=i/n,x=bx+wd*len*.72*k+Math.sin(t*3.4-k*4.2)*36*k,y=by+len*k*(1-.45*Math.min(1,Math.abs(wd)))+Math.cos(t*2.6-k*3)*16*k,w=(18+46*Math.sin(Math.PI*Math.min(1,k*.9+.12)))*(1-k*k*.85);A.push([x-w,y+w*.15]);B.unshift([x+w*.85,y-w*.15])}
 const p=poly([...A,...B]);shape(p,ch.hair,12);clipIn(p,()=>{c.save();c.translate(-16,10);c.globalAlpha=.9;c.beginPath();A.forEach((a,i)=>i?c.lineTo(a[0]+20,a[1]):c.moveTo(a[0]+20,a[1]));for(let i=A.length-1;i>=0;i--)c.lineTo(A[i][0]-60,A[i][1]);c.fillStyle=ch.hairS;c.fill();c.restore();for(const o of[.45,.7])line(A.map((a,i)=>[lerp(a[0],B[n-i][0],o),lerp(a[1],B[n-i][1],o)]),3,ch.hairS)});
 const r=limbPath([bx-16,by+18],[bx+20,by+12],13,13);shape(r,'#b9533a',8)}
function hairFront(n,t,wd,tx){const ch=CH[n],sh=tx*9,nz=(i,a=5)=>noise(t*2.4,i+80)*a+wd*6;
 const p=new Path2D();
 if(n=='mika'){p.moveTo(-100,18);p.quadraticCurveTo(-118,-122,0,-126);p.quadraticCurveTo(118,-122,100,18);
  p.quadraticCurveTo(103,48,88+nz(1),104);p.quadraticCurveTo(84,30,76,-14);p.lineTo(64+sh+nz(2),0);p.quadraticCurveTo(56+sh,-20,46+sh,-42);p.quadraticCurveTo(36+sh,-8,16+sh+nz(3),-4);p.quadraticCurveTo(14+sh,-22,6+sh,-48);p.quadraticCurveTo(-10+sh,-8,-30+sh+nz(4),-8);p.quadraticCurveTo(-30+sh,-26,-36+sh,-42);p.quadraticCurveTo(-46+sh,-4,-68+sh+nz(5),2);p.lineTo(-76,-14);p.quadraticCurveTo(-82,30,-88+nz(6),106);p.quadraticCurveTo(-102,48,-100,18)}
 else{p.moveTo(-98,10);p.quadraticCurveTo(-114,-122,0,-125);p.quadraticCurveTo(114,-122,98,10);
  p.quadraticCurveTo(104,70,86+nz(1,8),128);p.quadraticCurveTo(86,50,76,-8);p.quadraticCurveTo(58+sh,-50,26+sh,-92);p.quadraticCurveTo(26+sh,-30,-2+sh+nz(3),12);p.quadraticCurveTo(4+sh,-22,-4+sh,-46);p.quadraticCurveTo(-26+sh,-8,-52+sh+nz(4),8);p.quadraticCurveTo(-46+sh,-16,-54+sh,-34);p.quadraticCurveTo(-68,0,-76,8);p.quadraticCurveTo(-76,70,-88+nz(6,8),134);p.quadraticCurveTo(-106,70,-98,10)}
 p.closePath();
 c.save();c.translate(0,11);c.globalAlpha=.55;c.fillStyle=ch.skinS;const f=new Path2D();f.ellipse(0,0,80,104,0,0,TAU);c.clip(f);c.fill(p);c.restore();
 shape(p,ch.hair,8);
 clipIn(p,()=>{c.fillStyle=ch.hairS;c.beginPath();c.moveTo(-130,-130);c.lineTo(-88,-130);c.quadraticCurveTo(-98,-40,-74,0);c.lineTo(-90,150);c.lineTo(-140,150);c.fill();
  c.fillStyle=ch.hairH;c.beginPath();const y=-82;c.moveTo(-58+sh,y+10);for(let i=0;i<=8;i++){c.lineTo(-58+sh+i*16,y-10+Math.abs(i-4)*3.4-(i%2?13:0))}for(let i=8;i>=0;i--){c.lineTo(-58+sh+i*16,y+4+Math.abs(i-4)*3+(i%2?15:0))}c.fill();
  if(n=='mika'){c.fillStyle='#fff6e6';c.beginPath();c.moveTo(18+sh,-128);c.quadraticCurveTo(48+sh,-70,46+sh,-42);c.quadraticCurveTo(36+sh,-8,16+sh+nz(3),-4);c.quadraticCurveTo(28+sh,-60,2+sh,-128);c.fill()}
  const L=n=='mika'?[[6,-48,-4,-88],[46,-42,40,-86],[-36,-42,-44,-80]]:[[-4,-46,8,-94],[-54,-34,-30,-88],[76,-8,58,-64]];L.forEach(l=>line([[l[0]+sh,l[1]],[l[2]+sh,l[3]]],4.5,ch.hairS))});
}
// tête : centre 0,0 ; environ 215 de haut
function head(n,e,t,tx=0,ty=0,wd=0,bk=false){const ch=CH[n];
 if(bk){if(n=='mika')hairBack(n,t,wd);const q=new Path2D();q.ellipse(0,-14,100,106,0,0,TAU);shape(q,ch.hair,n=='mika'?0:12);clipIn(q,()=>{for(let i=-3;i<=3;i++)line([[i*6,-120],[i*42,-50,i*30,90]],6,ch.hairS);c.fillStyle=ch.hairH;c.fillRect(-60,-88,110,9)});return}
 const f=new Path2D(),x=tx*13;f.moveTo(-81,-30);f.quadraticCurveTo(-83+x*.3,32,-52+x*.6,72);f.quadraticCurveTo(-22+x,105,x,107);f.quadraticCurveTo(22+x,105,52+x*.6,72);f.quadraticCurveTo(83+x*.3,32,81,-30);f.quadraticCurveTo(70,-108,0,-108);f.quadraticCurveTo(-70,-108,-81,-30);f.closePath();
 // oreilles
 [-1,1].forEach(s=>{if(s*tx<.55){const q=new Path2D();q.ellipse(s*82-tx*10,14,13,24,s*.18,0,TAU);shape(q,ch.skin,7);line([[s*84-tx*10,2],[s*77-tx*10,12,s*82-tx*10,24]],3.5,ch.skinS)}});
 shape(f,e.blue?'#b9c3e6':ch.skin,8);
 clipIn(f,()=>{c.fillStyle=ch.skinS;c.globalAlpha=.75;c.beginPath();c.moveTo(-95,-60);c.quadraticCurveTo(-62,30,-34+x,76);c.quadraticCurveTo(-10+x,98,10+x,112);c.lineTo(-110,120);c.fill();c.globalAlpha=1;
  if(e.blue)rect(-100,-110,200,100,'rgba(60,70,130,.55)');
  if(e.blush){c.globalAlpha=e.blush*.65;[-1,1].forEach(s=>{c.fillStyle='#ff7c6b';c.beginPath();c.ellipse(s*47+tx*15,46,21,11,0,0,TAU);c.fill();for(let i=-1;i<2;i++)line([[s*47+tx*15+i*10-3,51],[s*47+tx*15+i*10+3,41]],3,'#d4493f')});c.globalAlpha=1}});
 const ex=tx*17,ey=14+ty*9,sl=tx>0?[1,1-tx*.28]:[1+tx*.28,1];
 const far=s=>s<0?sl[0]:sl[1];
 [-1,1].forEach(s=>{const X=s*(38)+ex;eye(ch,X,ey,s,e,far(s));
});
 if(n=='mika')line([[-62+ex,-46],[-54+ex,-28]],4,'#c4684f');
 line([[tx*27+2,42],[tx*27+6+tx*3,50],[tx*27,53]],4,'#9c5148');
 mouth(e,tx*17,76+ty*5);
 if(e.sweat)at(74,-28+e.sweat*20,1,0,()=>{const q=new Path2D();q.moveTo(0,-26);q.quadraticCurveTo(20,8,0,14);q.quadraticCurveTo(-20,8,0,-26);shape(q,'#bfeaff',5)});
 if(e.tear)[-1,1].forEach(s=>{const k=(t*.55+(s>0?.35:0))%1;c.fillStyle='rgba(190,235,255,.95)';c.beginPath();c.ellipse(s*50+ex,46+k*42,6,10,0,0,TAU);c.fill()});
 hairFront(n,t,wd,tx);
 c.globalAlpha=.85;[-1,1].forEach(s=>{const X=s*38+ex;
  const b=e.brow||0,by=-ch.eh-20-(e.browY||0)*12+ey;c.save();c.translate(X,by);c.scale(s*far(s),1);
  c.beginPath();c.moveTo(-28,b*13+2);c.quadraticCurveTo(4,-9-b*2,33,-b*11+5);c.quadraticCurveTo(4,2-b*2,-28,b*13+10);c.fillStyle=n=='mika'?'#8a3319':'#59628c';c.fill();c.lineWidth=2;c.strokeStyle=INK;c.stroke();c.restore()});c.globalAlpha=1;
}
function comb(L=520){c.save();const s=poly([[0,-15],[L,-26],[L+34,0],[L,10],[0,10]]);for(let i=0;i<24;i++){const x=60+i*(L-60)/24;shape(poly([[x,6],[x+10,6],[x+7,88+Math.sin(i*.25)*26],[x+2,88+Math.sin(i*.25)*26]]),i%2?'#dfe8f5':'#a9b6d0',6)}shape(s,'#eaf1fb',9);clipIn(s,()=>rect(0,-4,L+40,20,'#93a2c4'));shape(limbPath([-120,-2],[4,-2],16,18),'#4b2a3a',9);for(let i=0;i<5;i++)line([[-112+i*24,-16],[-98+i*24,13]],5,'#c98b52');c.restore()}
function brush(t=0,g=0){ // brosse crème : manche vers le bas
 if(g)glow(0,-40,230,'#fff6dc',g);
 shape(limbPath([0,20],[0,130],21,25),'#f7ead0',9);line([[-9,40],[-9,122]],7,'#d9bd9d');
 const hd=new Path2D();hd.ellipse(0,-52,62,80,0,0,TAU);shape(hd,'#f7ead0',9);const b=new Path2D();b.ellipse(0,-52,44,60,0,0,TAU);shape(b,'#d9694a',5);
 for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++)if((i*i)/6+(j*j)/12<1)line([[i*15,-52+j*15],[i*17,-60+j*15]],5,'#fff8ec');
 const q=new Path2D();q.ellipse(0,46,9,9,0,0,TAU);shape(q,'#d9694a',5)}
function hand(ch,p,a,open){at(p[0],p[1],1,-a,()=>{if(open){[-.55,-.2,.14,.48].forEach((r,i)=>{const e=[Math.sin(r)*(50+(i%3)*4),16+Math.cos(r)*40];shape(limbPath([r*26,14],e,8,7),ch.hand,8)});shape(limbPath([-16,4],[-38,18],8,7),ch.hand,8);const q=new Path2D();q.ellipse(0,10,23,24,0,0,TAU);c.fillStyle=ch.hand;c.fill(q)}else{const q=new Path2D();q.ellipse(0,12,25,24,0,0,TAU);shape(q,ch.hand,10);for(let i=-1;i<2;i++)line([[i*11,18],[i*11,32]],3.5,ch.handS);line([[-17,10],[8,12]],4,ch.handS)}})}
// pose : lean, a1/a2 bras [épaule, coude] (1 = côté gauche écran), l1/l2 jambes ; angles depuis la verticale basse, + = droite
const STAND={lean:0,a1:[-.25,-.1],a2:[.25,.1],l1:[-.13,-.08],l2:[.13,.1]};
function lp(a,b,k){const o={};for(const q in STAND){const A=a[q]??STAND[q],B=b[q]??STAND[q];o[q]=Array.isArray(A)?A.map((v,i)=>lerp(v,B[i],k)):lerp(A,B,k)}return o}
function fig(n,o){const ch=CH[n],P={...STAND,...o.pose},t=o.t,e=o.e||{},wd=o.wind||0,bk=o.back;
 c.save();
 const N=[Math.sin(P.lean)*240,-Math.cos(P.lean)*240],hr=(o.headRot||0)+P.lean*.45,hc=[N[0]+Math.sin(hr)*128,N[1]-Math.cos(hr)*128];
 if(o.bust){c.translate(o.x,o.y);c.rotate(o.rot||0);c.scale((o.flip||1)*o.s,o.s);c.translate(-hc[0],-hc[1])}
 else{c.translate(o.x,o.y);c.rotate(o.rot||0);c.scale((o.flip||1)*o.s,o.s)}
 const px=Math.cos(P.lean),py=Math.sin(P.lean),sw=n=='mika'?54:66,S1=[N[0]-px*sw,N[1]-py*sw+34],S2=[N[0]+px*sw,N[1]+py*sw+34],aw=n=='mika'?[28,24,21]:[35,29,25];
 const leg=(h,l)=>{const k=pol(h,195,l[0]),f=pol(k,190,l[1]);limb(h,k,f,[46,36,27],ch.leg,ch.legS);const b0=pol(k,110,l[1]);limb(b0,pol(k,150,l[1]),f,[34,33,31],ch.boot,ch.bootS);const d=o.footFwd===undefined?(l===P.l1?-1:1):o.footFwd;at(f[0],f[1],1,-l[1]*.7,()=>{const q=new Path2D();q.moveTo(-28,-16);q.lineTo(28,-16);q.quadraticCurveTo(d>0?76:34,4,d>0?74:34,30);q.lineTo(d>0?-34:-74,30);q.quadraticCurveTo(d>0?-32:-76,4,-28,-16);shape(q,ch.boot,10);rect(d>0?-34:-74,24,108,9,ch.bootS)})};
 const arm=(s,a,ho,it)=>{const el=pol(s,128,a[0]),w=pol(el,118,a[1]);if(it&&it.under)at(w[0],w[1],1,0,it.draw);limb(s,el,w,aw,ch.top,ch.topS);at(w[0],w[1],1,-a[1],()=>{shape(poly([[-28,-16],[28,-16],[28,2],[-28,2]]),n=='mika'?'#c65a3c':'#c9d1e4',8)});if(it&&!it.under)at(w[0],w[1],1,0,it.draw);hand(ch,pol(w,8,a[1]),a[1],ho)};
 const coat=(front)=>{const wv=i=>Math.sin(t*4+i*1.3)*14+wd*(front?60:100);const q=new Path2D();if(!front){q.moveTo(-70,-40);q.lineTo(70,-40);q.quadraticCurveTo(110+wv(1)*.5,120,150+wv(1),292);q.lineTo(60+wv(2),262);q.lineTo(-20+wv(3),300);q.lineTo(-130+wv(4),270);q.quadraticCurveTo(-96,120,-70,-40);shape(q,ch.topS,11)}
  else[-1,1].forEach(s=>{const r=new Path2D();r.moveTo(s*72,-60);r.quadraticCurveTo(s*96+wv(s)*.4,80,s*124+wv(s),232);r.lineTo(s*50+wv(s+2)*.9,262);r.quadraticCurveTo(s*26,120,s*6,-50);r.closePath();shape(r,ch.top,11);clipIn(r,()=>{c.fillStyle=ch.topS;c.beginPath();c.moveTo(s*6-30,-60);c.lineTo(s*20-10,-60);c.quadraticCurveTo(s*40-10,120,s*60+wv(s)-10,280);c.lineTo(-160,280);c.lineTo(s<0?-160:0,120);c.fill();line([[s*16,-40],[s*40,110,s*62+wv(s+2)*.9,250]],6,'#c9d1e4')})})};
 if(n=='ren'&&!bk){ponytail(t,wd*-.2+(o.pony??-.55),hc[0]-10,hc[1]+55)}
 if(n=='ren')coat(false);
 if(o.combBack)at(N[0]+40,N[1]-60,1,2.15,()=>comb());
 if(!bk)at(hc[0],hc[1],1,hr,()=>n=='mika'||n=='ren'?hairBack(n,t,wd):0);
 if(o.a1Back)arm(S1,P.a1,o.h1,o.i1);if(o.a2Back)arm(S2,P.a2,o.h2,o.i2);
 if(!o.noLegs){leg([-34,8],P.l1);leg([34,8],P.l2)}
 // cou
 const nk=limbPath([N[0],N[1]+30],[lerp(N[0],hc[0],.62),lerp(N[1],hc[1],.62)],27,24);shape(nk,ch.skin,9);clipIn(nk,()=>{c.fillStyle=ch.skinS;c.fillRect(N[0]-60,N[1]-60,120,58)});
 // torse
 const T=new Path2D();T.moveTo(S1[0]-26,S1[1]-4);T.quadraticCurveTo(S1[0]+10,S1[1]-36,N[0]-26,N[1]-2);T.lineTo(N[0]+26,N[1]-2);T.quadraticCurveTo(S2[0]-10,S2[1]-36,S2[0]+26,S2[1]-4);T.quadraticCurveTo(lerp(S2[0],64,.6)-(n=='mika'?14:0),-110,66,10);T.lineTo(-66,10);T.quadraticCurveTo(lerp(S1[0],-64,.6)+(n=='mika'?14:0),-110,S1[0]-26,S1[1]-4);T.closePath();
 if(n=='mika'){shape(T,bk?ch.top:'#3a3450',11);
  if(bk)clipIn(T,()=>{rect(-160,-50,320,80,'#3a3450');rect(-160,-62,320,14,'#c65a3c')});else{
  clipIn(T,()=>{[-1,1].forEach(s=>{const S=s<0?S1:S2,q=new Path2D();q.moveTo(N[0]+s*20,N[1]-20);q.quadraticCurveTo(N[0]+s*36,N[1]+60,s*34+N[0]*.35,-62);q.lineTo(s*170,-62);q.lineTo(S[0]+s*80,S[1]-60);q.closePath();shape(q,ch.top,8);clipIn(q,()=>{c.fillStyle=ch.topS;if(s<0){c.beginPath();c.moveTo(-170,-60);c.lineTo(-62+N[0]*.4,-60);c.quadraticCurveTo(S1[0]+16,-150,S1[0]-4,S1[1]);c.lineTo(-170,S1[1]);c.fill()}rect(-180,-78,360,18,'#c65a3c');line([[N[0]+s*20,N[1]-20],[N[0]+s*36,N[1]+60,s*34+N[0]*.35,-62]],13,'#c65a3c')})})});
  [-1,1].forEach(s=>{const q=poly([[N[0]+s*12,N[1]+4],[N[0]+s*34,N[1]-20],[N[0]+s*62,N[1]+12],[N[0]+s*38,N[1]+58]]);shape(q,'#c65a3c',8)})}
  const B=poly([[-70,-12],[70,-12],[72,20],[-72,20]]);shape(B,'#8a5536',9);if(!bk)shape(poly([[-17,-15],[17,-15],[17,23],[-17,23]]),'#f0c46a',7);shape(poly([[-76,6],[-38,6],[-40,56],[-74,56]]),'#a5683f',8);shape(poly([[42,6],[76,6],[74,50],[44,50]]),'#a5683f',8)}
 else{shape(T,ch.top,11);if(!bk)clipIn(T,()=>{c.fillStyle=ch.topS;c.beginPath();c.moveTo(-170,20);c.lineTo(-34,20);c.quadraticCurveTo(-30+N[0]*.5,-120,S1[0]+14,S1[1]-40);c.lineTo(-170,S1[1]-40);c.fill();line([[N[0],N[1]+20],[0,10]],5,INK);for(let i=0;i<4;i++){const k=.22+i*.22;[-1,1].forEach(s=>{const q=new Path2D();q.arc(N[0]*(1-k)+s*19,N[1]*(1-k),7.5,0,TAU);shape(q,'#e5ecf8',4)})}});
  coat(true);shape(poly([[-71,-22],[71,-22],[73,8],[-73,8]]),'#1a1f3f',9);shape(poly([[-15,-25],[15,-25],[15,11],[-15,11]]),'#dfe7f5',6);
  [-1,1].forEach(s=>{const q=poly([[N[0]+s*5,N[1]+34],[N[0]+s*24,N[1]-44],[N[0]+s*60,N[1]-18],[N[0]+s*48,N[1]+40]]);shape(q,bk?ch.topS:'#3c4d93',9)})}
 at(hc[0],hc[1],1,hr,()=>head(n,e,t,o.tx||0,o.ty||0,wd,bk));
 if(n=='ren'&&bk)ponytail(t,wd*-.2+(o.pony??-.3),hc[0],hc[1]+55);
 if(!o.a1Back)arm(S1,P.a1,o.h1,o.i1);if(!o.a2Back)arm(S2,P.a2,o.h2,o.i2);
 c.restore()}
// ---------- monstre ----------
function fur(r,N,t,seed,amp,sw,ry=1){const q=new Path2D();for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,rr=r*(1+noise(i*.6+t*.8,seed)*.06),tip=r*(1+amp*(.5+.5*hash(i+seed*9))+noise(t*3+i,seed+2)*.05),m=(a+b)/2+sw;const p=[Math.cos(a)*rr,Math.sin(a)*rr*ry],v=[Math.cos(b)*rr,Math.sin(b)*rr*ry];if(!i)q.moveTo(...p);q.quadraticCurveTo(Math.cos(a+sw*.3)*lerp(rr,tip,.6),Math.sin(a+sw*.3)*lerp(rr,tip,.6)*ry,Math.cos(m)*tip,Math.sin(m)*tip*ry);q.quadraticCurveTo(Math.cos(b+sw*.15)*lerp(rr,tip,.35),Math.sin(b+sw*.15)*lerp(rr,tip,.35)*ry,...v)}q.closePath();return q}
function beast(x,y,r,t,o={}){const g=o.gold||0,T=two(t),C=(a,b)=>mix(a,b,g);
 at(x,y,r/300,0,()=>{
 if(!o.noEar)[-1,1].forEach(s=>{const q=lock(s*70,-235,s*235,-150,s*(232+noise(T*2,s)*12),-430,s*.06);shape(q,C('#4a4a66','#e0a040'),12);at(s*18,46,.84,0,()=>{c.fillStyle=C('#8c6f88','#ffe1a0');c.fill(lock(s*110,-215,s*205,-160,s*215,-360,0))})});
 const col=[C('#3b3a56','#d9953a'),C('#5b5a78','#efb653'),C('#7b7996','#ffd583'),C('#9c99b2','#ffecb8')];
 [[300,44,.2],[250,38,.17],[196,30,.16],[140,22,.2]].forEach((l,k)=>{c.save();c.translate(noise(T,k)*8,k*12);c.rotate(Math.sin(T*.7+k)*.06);shape(fur(l[0],l[1],T+k,k+1,l[2],.13*(k%2?-1:1),.97),col[k],k?6:13);c.restore()});
 for(let i=0;i<30;i++){const a=hash(i+3)*TAU+T*.12,d=80+hash(i+50)*190;at(Math.cos(a)*d,Math.sin(a)*d+10,1,a+1.7+noise(T,i)*.2,()=>line([[-34,0],[0,-20,38,4]],6,i%2?C('#45435f','#c98430'):C('#b7b4ca','#fff3cf')))}
 const op=o.open??1;
 if(op>.02)[-1,1].forEach(s=>{at(s*92,-28,1,0,()=>{glow(0,0,150,'#ffd94a',.55*op);c.save();c.scale(s,op);const q=new Path2D();const sd=o.sad||0;q.moveTo(-50,lerp(28,-18,sd));q.quadraticCurveTo(-10,lerp(-40,-58,sd),58,lerp(-46,-4,sd));q.quadraticCurveTo(56,50,4,52);q.quadraticCurveTo(-46,50,-50,lerp(28,-18,sd));shape(q,'#ffd63d',10);clipIn(q,()=>{c.fillStyle='#fff6c4';c.beginPath();c.ellipse(4,14,34,32,0,0,TAU);c.fill();c.fillStyle='#3a1c2c';c.beginPath();c.ellipse(4+(o.look||0)*14*s,10,lerp(9,24,sd),32,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(12,-4,8,0,TAU);c.fill()});c.restore();
  if(o.tear&&s>0){const k=o.tear;const Y=52+k*150;const q=new Path2D();q.moveTo(0,Y-44);q.quadraticCurveTo(32,Y+14,0,Y+24);q.quadraticCurveTo(-32,Y+14,0,Y-44);glow(0,Y,90,'#9fe6ff',.8);shape(q,'#c9f2ff',7)}})});
 })}
function strands(t,n,cx,cy,r,col,k=1,sp=1){const T=two(t);for(let i=0;i<n;i++){const a=hash(i+7)*TAU+T*sp*(1+hash(i)*1.4),d=r*(.75+hash(i+90)*.9);at(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8,k*(.5+hash(i+33)),a+1.6,()=>line([[-60,8],[0,-26,64,6]],7,Array.isArray(col)?col[i%col.length]:col))}}
function fallFur(t,n,col,sp=130){for(let i=0;i<n;i++){const y=((hash(i)*2200+t*sp*(.6+hash(i+9)))%2200)-140,x=hash(i+21)*1200-60+Math.sin(t*1.1+i)*50;at(x,y,.5+hash(i+5)*.8,Math.sin(t*.9+i*2)*.8,()=>line([[-40,0],[0,-24,44,4]],8,col[i%col.length]))}}
// ---------- chat ----------
function cat(x,y,s,t,o={}){const T=two(t),mt=o.matted||0,G=o.pal||['#8f8da8','#c6c4d8','#64627e'];
 at(x,y,s,0,()=>{
 const tw=Math.sin(T*2)*22;c.save();c.beginPath();c.moveTo(84,-22);c.bezierCurveTo(210,-10,214+tw,-120,160+tw,-178);c.lineCap='round';c.lineWidth=62;c.strokeStyle=INK;c.stroke();c.lineWidth=48;c.strokeStyle=G[0];c.stroke();c.restore();
 at(0,-92,1,0,()=>{shape(fur(100,mt?15:24,mt?1:T*.5,5,mt?.34:.2,.1,1.02),G[0],11);at(0,26,1,0,()=>shape(fur(56,15,T*.5,8,.24,.1,1.15),G[1],0))});
 [-36,36].forEach(a=>{const q=new Path2D();q.ellipse(a,-4,30,19,0,0,TAU);shape(q,G[1],9);[-9,8].forEach(b=>line([[a+b,0],[a+b,10]],3.5))});
 const hy=-236+(o.bob||0);at((o.hx||0),hy,1,o.tilt||0,()=>{
 [-1,1].forEach(s=>{const q=lock(s*30,-72,s*100,-28,s*92,-148+(o.ear||0)*40,s*.05);shape(q,G[0],10);c.fillStyle='#f0a19a';c.fill(lock(s*48,-64,s*88,-40,s*86,-118+(o.ear||0)*40,0))});
 shape(fur(97,mt?17:26,mt?2:T*.5,11,mt?.24:.13,.1,.86),G[0],11);
 at(0,32,1,0,()=>{c.fillStyle=G[1];c.beginPath();c.ellipse(-20,0,29,23,0,0,TAU);c.ellipse(20,0,29,23,0,0,TAU);c.fill()});
 [-22,0,22].forEach(a=>line([[a*.8,-74],[a,-46]],8,G[2]));
 const op=o.open??1;[-1,1].forEach(s=>{if(op<.15)line([[s*44-22,-2],[s*44,o.happy?-22:12,s*44+22,-2]],7);else{at(s*44,-4,1,0,()=>{c.scale(1,op);const q=new Path2D();q.ellipse(0,0,27,29,0,0,TAU);shape(q,'#ffdc4e',8);c.fillStyle='#2b1628';c.beginPath();c.ellipse((o.look||0)*6,0,o.cut?19:15,24,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(8,-10,8,0,TAU);c.arc(-7,9,4,0,TAU);c.fill()})}});
 c.fillStyle='#e0727a';c.beginPath();c.moveTo(-9,18);c.lineTo(9,18);c.lineTo(0,28);c.fill();
 if(o.sneeze){const q=new Path2D();q.ellipse(0,46,15,13*o.sneeze,0,0,TAU);shape(q,'#8c2a3c',6)}else line([[-16,36],[-8,42,0,30],[8,42,16,36]],5);
 [-1,1].forEach(s=>[0,1].forEach(i=>line([[s*58,26+i*12],[s*116,16+i*20]],3,'#fff')))});
 if(o.collar!==0){line([[-54,-172],[0,-146,54,-172]],15,INK);line([[-54,-172],[0,-146,54,-172]],9,'#d9694a');const q=new Path2D();q.arc(0,-144,11,0,TAU);shape(q,'#f5cf5e',6)}
 if(mt)[[-60,-60],[52,-110],[20,-40],[-30,-120]].forEach((p,i)=>at(p[0],p[1],1,i,()=>line([[-14,0],[0,-18,14,0],[0,16,-8,-4]],6,G[2])))})}
// ---------- décors ----------
function street(o){const t=o.t,d=o.dawn||0,cam={x:0,y:1.7,z:0,f:1150,hy:980,...o.cam};const M=(a,b)=>mix(a,b,d);
 rect(-400,-400,W+800,H+800,grad(0,cam.hy+60,[[0,M('#0d1433','#6f8fc4')],[.5,M('#232a5c','#f0b594')],[.85,M('#5a4273','#ffd9a0')],[1,M('#a35f62','#fff0c8')]]));
 if(d<.5){for(let i=0;i<70;i++){const x=hash(i)*W,y=hash(i+200)*700;c.fillStyle=`rgba(255,244,220,${.35+.5*Math.abs(Math.sin(t*1.3+i))})`;c.fillRect(x,y,4,4)}if(!o.noMoon){glow(700,330,330,'#ffe9b0',.4);c.fillStyle='#fff1c9';c.beginPath();c.arc(700,330,104,0,TAU);c.fill();c.fillStyle='#f0d5a0';[[-30,-20,22],[30,30,30],[20,-46,14]].forEach(m=>{c.beginPath();c.arc(700+m[0],330+m[1],m[2],0,TAU);c.fill()})}}
 else{glow(540,cam.hy-60,620,'#fff3c0',.95);c.fillStyle='#fffbe6';c.beginPath();c.arc(540,cam.hy-90,105,0,TAU);c.fill()}
 for(let i=0;i<5;i++){const x=((hash(i+4)*1500+t*(8+i*3))%1700)-300,y=380+i*92;c.fillStyle=d<.5?'rgba(120,110,170,.28)':'rgba(255,255,255,.5)';c.beginPath();c.ellipse(x,y,250,24,0,0,TAU);c.ellipse(x+90,y-22,140,26,0,0,TAU);c.fill()}
 const pr=(x,y,z)=>{const k=cam.f/Math.max(.6,z-cam.z);return[540+(x-cam.x)*k,cam.hy-(y-cam.y)*k]};
 // clocher
 const tw=M('#2b2857','#b98a8c');const A=(pts,f)=>{const p=poly(pts.map(q=>pr(q[0],q[1],75)));c.fillStyle=f;c.fill(p)};A([[-3.6,0],[-3.6,15],[0,25],[3.6,15],[3.6,0]],tw);A([[-.8,10],[-.8,13],[.8,13],[.8,10]],M('#ffcf7a','#f7dcae'));
 // sol
 const h0=pr(0,0,75)[1];rect(-400,h0,W+800,H-h0+500,grad(h0,H,[[0,M('#6a4f72','#f4cfa4')],[.35,M('#3d3b66','#c99c8c')],[1,M('#1f2147','#8d6c78')]]));
 for(let k=0;k<46;k++){const z=Math.floor(cam.z)+1+k*(k>18?1.6:.7);const zz=Math.round(z/.7)*.7;const a=pr(-4.5,0,zz),b=pr(4.5,0,zz);if(a[1]>H+300)continue;c.strokeStyle=d<.5?'rgba(15,14,42,.5)':'rgba(110,70,80,.4)';const lw=clamp(10/(zz-cam.z)*2,.7,7);c.lineWidth=lw;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();if(k<26)for(let j=-9;j<9;j++){const xx=j*.5+(Math.round(zz/.7)%2)*.25,p=pr(xx,0,zz),q=pr(xx,0,zz+.7);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()}}
 const pal=[['#4a4a80','#f3dcb6'],['#5c4672','#eab793'],['#3f5280','#d9d7c4'],['#6a4a68','#f0c7a4'],['#474377','#e7d2b4']];
 const q3=(x1,y1,z1,x2,y2,z2,f,lw)=>{const near=cam.z+.7;if(Math.max(z1,z2)<near)return;z1=Math.max(z1,near);z2=Math.max(z2,near);const p=poly([pr(x1,y1,z1),pr(x2,y1,z2),pr(x2,y2,z2),pr(x1,y2,z1)]);if(lw){c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=INK;c.stroke(p)}c.fillStyle=f;c.fill(p)};
 for(let i=14;i>=0;i--)for(const s of[-1,1]){const z=i*5+1,id=i*2+(s>0?1:0),h=6.4+hash(id+3)*3.6,x=s*4.5,fz=clamp((z-cam.z)/70),fogc=M('#57467a','#ffe3b6');if(z+5<cam.z)continue;const lw=clamp(40/Math.max(2,z-cam.z),1.5,8);
  const wl=mix(mix(pal[id%5][0],pal[id%5][1],d),fogc,fz*.85),K=f=>mix(f,fogc,fz*.85);
  // toit
  {const zn=Math.max(z-.3,cam.z+.7),zf=z+5.1;if(zf>cam.z+.8){const p=poly([pr(x-s*.45,h,zn),pr(x-s*.45,h,zf),pr(x+s*3,h+3,zf),pr(x+s*3,h+3,zn)]);shape(p,K(M(s<0?'#8a4353':'#70395a','#c7674a')),lw)}}
  q3(x,0,z,x,h,z+5,s<0?wl:mix(wl,'#17173a',.25*(1-d*.6)),lw);
  q3(x,0,z,x,.7,z+5,K(M('#2e2c55','#b48878')),0);
  if(id%3==0)for(let j=0;j<3;j++)q3(x,2.9+j*2,z,x,3.1+j*2,z+5,K(M('#33264a','#8a5340')),0);
  for(let r=0;r<Math.floor((h-1)/2.3);r++)for(let w=0;w<2;w++){const wz=z+.9+w*2.2,wy=(r?1:0)+(r?r*2.25:1)+.1;if(!r&&w==(id%2)){q3(x-s*.02,0,wz,x-s*.02,2.3,wz+1.15,K(M('#5e3040','#a8503a')),lw*.6);continue}
   const on=hash(id*7+r*3+w)>.52&&d<.5,lit=on&&!(o.dark&&hash(id+r+w)<o.dark);q3(x-s*.02,wy,wz,x-s*.02,wy+1.35,wz+1,lit?K('#ffc766'):K(M('#1e2148','#8fb0c4')),lw*.6);
   q3(x-s*.02,wy+.64,wz,x-s*.02,wy+.71,wz+1,INK,0);q3(x-s*.02,wy,wz+.47,x-s*.02,wy+1.35,wz+.53,INK,0);
   [[-.5,0],[1,1.5]].forEach(a=>q3(x-s*.05,wy-.05,wz+a[0],x-s*.05,wy+1.4,wz+a[1],K(M('#3a6178','#5f9a94')),lw*.5))}}
 for(let i=7;i>=0;i--)for(const s of[-1,1]){const z=i*9+6+(s>0?4.5:0),dz=z-cam.z;if(dz<1.2)continue;const b=pr(s*3.7,0,z),T=pr(s*3.7,4.1,z),k=cam.f/dz;line([b,T],k*.1+3);line([b,T],k*.055,M('#3a3a5c','#4a4a5e'));const on=(o.lamp?o.lamp(i*2+(s>0?1:0)):1)*(1-d);at(T[0],T[1],k,0,()=>{const p=poly([[-.2,-.05],[.2,-.05],[.29,-.62],[-.29,-.62]]);c.lineWidth=.08;c.strokeStyle=INK;c.stroke(p);c.fillStyle=on>.3?'#fff0b4':'#55547a';c.fill(p);c.fillStyle=INK;c.fill(poly([[-.36,-.62],[.36,-.62],[0,-.95]]))});if(on>0){c.save();c.globalCompositeOperation='lighter';glow(T[0],T[1]-k*.3,k*1.9,'#ffb04a',.55*on);c.restore();c.save();c.translate(b[0],b[1]);c.scale(1,.25);glow(0,0,k*1.7,'#ffc766',.5*on);c.restore()}}
 if(o.fog)rect(-400,-400,W+800,H+800,grad(cam.hy-500,H,[[0,'rgba(150,140,190,0)'],[.35,`rgba(170,158,205,${.75*o.fog})`],[1,`rgba(150,140,190,${.35*o.fog})`]]))}
function roofs(t,o={}){const d=o.dawn||0,M=(a,b)=>mix(a,b,d),px=o.px||0,py=o.py||0;
 rect(-400,-400,W+800,H+800,grad(0,1500,[[0,M('#0d1433','#7f9ccc')],[.55,M('#2b2f66','#f3b894')],[1,M('#7a5078','#ffe2ac')]]));
 if(d<.5){for(let i=0;i<90;i++){c.fillStyle=`rgba(255,244,220,${.3+.5*Math.abs(Math.sin(t+i))})`;c.fillRect(hash(i)*W,hash(i+300)*1000,4,4)}}
 const mr=o.moon||0;if(mr){glow(540,o.my||760,mr*2.1,'#ffe3a0',.6);c.fillStyle='#fff3cf';c.beginPath();c.arc(540,o.my||760,mr,0,TAU);c.fill();c.fillStyle='#f3dcae';[[-.3,-.25,.2],[.32,.28,.26],[.2,-.5,.12],[-.45,.35,.14]].forEach(m=>{c.beginPath();c.arc(540+m[0]*mr,(o.my||760)+m[1]*mr,m[2]*mr,0,TAU);c.fill()})}
 for(let i=0;i<5;i++){const x=((hash(i+4)*1500+t*(10+i*4)-px*.1)%1700+1700)%1700-300,y=500+i*120+py*.1;c.fillStyle=d<.5?'rgba(130,118,180,.3)':'rgba(255,255,255,.55)';c.beginPath();c.ellipse(x,y,270,26,0,0,TAU);c.ellipse(x+90,y-26,150,30,0,0,TAU);c.fill()}
 if(o.mid)o.mid();
 const L=[[.25,1240,['#4b3f78','#d69a92'],150],[.5,1420,['#3a3468','#c27a70'],210],[1,1650,['#59304d','#b35a45'],300]];
 L.slice(0,o.layers||3).forEach((l,k)=>{for(let i=-2;i<14;i++){const w=l[3]*1.5,x=i*w-((px*l[0])%(w*2)),id=i+k*20,y=l[1]+py*l[0]+hash(id)*l[3]*.5,col=M(...l[2]);shape(poly([[x,y+w*.02],[x+w*.5,y-l[3]*.55],[x+w,y+w*.02],[x+w*.93,y+w*.05],[x+w*.93,H+900],[x+w*.07,H+900],[x+w*.07,y+w*.05]]),col,k*3+3);
  c.fillStyle=mix(col,M('#151338','#7a3d4a'),.55);c.fillRect(x+w*.09,y+w*.07,w*.82,H+900);const q=poly([[x+w*.68,y-l[3]*.5],[x+w*.82,y-l[3]*.5],[x+w*.82,y-l[3]*.1],[x+w*.68,y-l[3]*.25]]);shape(q,mix(col,'#ffffff',.08),k*2+2);
  if(hash(id+70)>.4){rect(x+w*.3,y+l[3]*.3,w*.14,l[3]*.24,d<.5?'#ffc766':'#9fc0cf')}if(hash(id+71)>.5)rect(x+w*.58,y+l[3]*.3,w*.14,l[3]*.24,d<.5?'#ffc766':'#9fc0cf')}})}
// ---------- effets ----------
function rays(x,y,t,col,n=70,r0=420,a=1){const T=Math.floor(t*12);c.save();c.globalAlpha=a;c.fillStyle=col;for(let i=0;i<n;i++){const an=(i+hash(i+T*13)*.8)/n*TAU,w=.006+hash(i*3+T)*.02,r=r0*(1+hash(i+T*7)*.5);c.beginPath();c.moveTo(x+Math.cos(an)*r,y+Math.sin(an)*r*1.25);c.lineTo(x+Math.cos(an-w)*2400,y+Math.sin(an-w)*2400);c.lineTo(x+Math.cos(an+w)*2400,y+Math.sin(an+w)*2400);c.fill()}c.restore()}
function hspeed(t,cols,n=60,ang=0){c.save();c.translate(540,960);c.rotate(ang);for(let i=0;i<n;i++){const y=hash(i)*2600-1300,L=300+hash(i+9)*900,x=((hash(i+4)*4000-t*(3800+hash(i)*3000))%4000+4000)%4000-2000;c.fillStyle=cols[i%cols.length];const h=4+hash(i+17)*22;c.beginPath();c.moveTo(x,y);c.lineTo(x+L,y-h/2);c.lineTo(x+L*1.1,y);c.lineTo(x+L,y+h/2);c.fill()}c.restore()}
function mist(t,x,y,r,a,n=14,col='#ffffff'){for(let i=0;i<n;i++){const an=hash(i)*TAU+t*(.3+hash(i+5)*.5),d=r*hash(i+30);glow(x+Math.cos(an)*d,y+Math.sin(an)*d*.7,r*(.4+hash(i+8)*.45),col,a*.5)}}
function ribbon(t,x,y,r,h,turns,a,front){ // spirale de brume
 const n=90;for(let i=0;i<n;i++){const k=i/n,an=k*turns*TAU-t*4,z=Math.sin(an);if((z>0)!=front)continue;const X=x+Math.cos(an)*r*(.45+k*.8),Y=y-k*h+z*r*.22;c.fillStyle=`rgba(255,253,244,${a*(.45+.5*Math.sin(Math.PI*k))})`;c.beginPath();c.arc(X,Y,20+26*Math.sin(Math.PI*k),0,TAU);c.fill()}}
function debris(t,x,y,n=18,col='#8d86a8',p=1){for(let i=0;i<n;i++){const a=-Math.PI*hash(i+2),v=(500+hash(i)*900)*p,X=x+Math.cos(a)*v*t,Y=y+Math.sin(a)*v*t+1500*t*t;at(X,Y,(1-t*.5)*(10+hash(i+6)*20),t*9+i,()=>shape(poly([[-1,-.7],[.9,-.9],[1,.8],[-.6,1]]),col,.35))}}
function dust(k,x,y,s=1){if(k<=0||k>=1)return;for(let i=0;i<12;i++){const d=(i%2?1:-1)*(60+i*36)*outQ(k)*s;c.globalAlpha=(1-k)*.9;c.fillStyle=i%3?'#b9aecb':'#e9dfe9';c.beginPath();c.arc(x+d*1.5,y-hash(i)*70*s*k-8,(26+hash(i+3)*44)*s*(.5+k),0,TAU);c.fill()}c.globalAlpha=1}
function shake(t,a){c.translate(noise(t*24,1)*a,noise(t*24,2)*a)}
function camera(x,y,z,r=0){c.translate(540,960);c.rotate(r);c.scale(z,z);c.translate(-x,-y)}
function txt(s,x,y,size,o={}){c.save();c.translate(x,y);c.rotate(o.r||0);c.scale(o.s||1,o.s||1);c.font=`${o.font=='n'?'900':'400'} ${size}px ${o.font=='n'?'Nunito':'Bangers'}`;c.textAlign=o.al||'center';c.textBaseline='middle';c.lineJoin='round';c.miterLimit=2;if(o.lw!==0){c.lineWidth=o.lw||size*.22;c.strokeStyle=o.sc||INK;c.strokeText(s,0,0)}c.fillStyle=o.col||'#fff';c.fillText(s,0,0);c.restore()}
function wrap(s,size,max){c.font=`900 ${size}px Nunito`;const o=[];let l='';s.split(' ').forEach(w=>{if(l&&c.measureText(l+' '+w).width>max){o.push(l);l=w}else l=l?l+' '+w:w});o.push(l);return o}
