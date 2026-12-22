// Draws the branded report on a 900×1600 canvas, and packs PDF and ZIP files.
const IMG={},BLUE='#2477ee',UNB='Unbounded, Nunito, sans-serif',NUN='Nunito, sans-serif',HAND='Caveat, cursive';
const loadImg=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(IMG[s]=i);i.onerror=()=>j(new Error('img '+s));i.src=s});
let assetsP;
const assets=()=>assetsP??=Promise.all([...['bg-month.jpg','bg-term1.jpg','bg-term2.jpg','hand.png'].map(loadImg),
  ...['600 18px Unbounded','400 17px Nunito','700 17px Nunito','800 27px Nunito','700 30px Caveat'].map(f=>document.fonts.load(f,'AaЯяәİ').catch(()=>0))]).catch(e=>{assetsP=null;throw e});
function wrap(c,t,w,skip){ // w may be a function of the line number
  const out=[];for(const par of String(t||'').split(/\n+/)){let l='';for(const word of par.split(/\s+/)){if(!word)continue;const n=l?l+' '+word:word;
    if(l&&c.measureText(n).width>(typeof w=='function'?w(out.length):w)){out.push(l);l=word}else l=n}if(l)out.push(l)}return out}
function card(c,x,y,w,h,r=18){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='#fff';c.fill();c.strokeStyle='#d6e0f6';c.lineWidth=1;c.stroke()}
function star(c,x,y,r,on){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.closePath();c.fillStyle=on?'#ffc02e':'#ffe9b5';c.fill()}
const stars=(c,n,y,xs)=>xs.forEach((x,i)=>star(c,x,y,13,i<n));
function put(c,t,x,y,font,color='#000'){c.font=font;c.fillStyle=color;c.fillText(t,x,y)}
function fit(c,t,x,y,max,size,mk,color){let s=size;do c.font=mk(s);while(c.measureText(t).width>max&&--s>9);c.fillStyle=color||'#000';c.fillText(t,x,y)}
function hand(c,t,x,y,s,ang,max){c.save();c.translate(x,y);c.rotate(ang);fit(c,t,0,0,max,s,z=>`700 ${z}px ${HAND}`);c.restore()}
function newCanvas(k,bg){const cv=document.createElement('canvas');cv.width=900*k;cv.height=1600*k;const c=cv.getContext('2d');c.scale(k,k);c.imageSmoothingQuality='high';c.drawImage(IMG[bg],0,0,900,1600);
  put(c,'GMNSM',407,1490,`800 27px ${NUN}`,BLUE);put(c,'GMNSM.COM',360,1527,`800 27px ${NUN}`,BLUE);return[cv,c]}
function bubble(c,t,x,y,ang,max,rows){c.save();c.translate(x,y);c.rotate(ang);let s=27,L;do{c.font=`700 ${s}px ${HAND}`;L=wrap(c,t,max)}while(L.length>rows&&--s>12);c.fillStyle='#000';const lh=Math.min(25,s+1);L.forEach((l,i)=>c.fillText(l,0,i*lh+(rows-L.length)*lh/2));c.restore()}
// d: {lang,name,sub,title,bubble,stars[4],heads[3],text{p,n,c},coach,role}
async function drawMonth(d,k=1){await assets();const[cv,c]=newCanvas(k,'bg-month.jpg');
  hand(c,d.title,102,341,42,-.155,330);bubble(c,d.bubble,184,408,-.12,262,3);
  card(c,84,503,415,78);fit(c,d.name,112,d.sub?539:550,365,24,z=>`700 ${z}px ${NUN}`,'#222');fit(c,d.sub,112,564,365,16,z=>`400 ${z}px ${NUN}`,'#666');
  let y=611;for(let i=0;i<4;i++){card(c,84,y,728,62);const q=CRIT[i];fit(c,q[d.lang],118,y+28,470,17,z=>`600 ${z}px ${UNB}`);fit(c,q['d'+d.lang],118,y+49,560,14.5,z=>`400 ${z}px ${NUN}`,'#777');stars(c,d.stars[i],y+31,[676,709,742,775]);y+=69}
  const top=y+1,end=1431,X=118,W=660,HX=663,HY=1218;let s=20,lay;
  for(;s>=11;s-=.5){const lh=s*1.33;c.font=`400 ${s}px ${NUN}`;const P=wrap(c,d.text.p,W),N=wrap(c,d.text.n,W);
    const h=L=>42+L.length*lh+13,y1=top,y2=y1+h(P)+8,y3=y2+h(N)+8;
    const C=wrap(c,d.text.c,i=>{const ly=y3+42+(i+1)*lh;return ly>HY-6?HX-X-14:W});
    lay={P,N,C,lh,y1,y2,y3,s};if(y3+42+C.length*lh+66<=end)break}
  const sec=(t,L,y,h)=>{card(c,84,y,728,h);fit(c,t,X,y+30,W,17,z=>`600 ${z}px ${UNB}`,BLUE);c.font=`400 ${lay.s}px ${NUN}`;c.fillStyle='#222';L.forEach((l,i)=>c.fillText(l,X,y+38+(i+1)*lay.lh-lay.lh*.18))};
  sec(d.heads[0],lay.P,lay.y1,lay.y2-lay.y1-8);sec(d.heads[1],lay.N,lay.y2,lay.y3-lay.y2-8);sec(d.heads[2],lay.C,lay.y3,end-lay.y3);
  c.drawImage(IMG['hand.png'],HX,HY,221,150);
  put(c,d.coach,X,1392,`700 30px ${HAND}`,BLUE);fit(c,d.role,X,1415,520,14.5,z=>`400 ${z}px ${NUN}`,'#666');
  return cv}
// d: {lang,name,title,bubble,stars[7],text[7],mentor,mhead,coach,role}
async function drawTerm(d,k=1){await assets();const out=[],SX=[700,733,767,800];
  const box=(c,i,ly,by,bh)=>{const q=CRIT[i];fit(c,q[d.lang],112,ly,560,18,z=>`600 ${z}px ${UNB}`);q['d'+d.lang].split('\n').forEach((l,j)=>fit(c,l,112,ly+(j?39:22),j||!q['d'+d.lang].includes('\n')?690:560,14.5,z=>`400 ${z}px ${NUN}`,'#777'));stars(c,d.stars[i],ly-9,SX);para(c,d.text[i],by,bh)};
  const para=(c,t,by,bh,res=0)=>{let s=20,L;for(;s>=11;s-=.5){c.font=`400 ${s}px ${NUN}`;L=wrap(c,t,672);if(L.length*s*1.33+30<=bh-res)break}c.fillStyle='#222';L.forEach((l,i)=>c.fillText(l,115,by+12+(i+1)*s*1.33))};
  let[cv,c]=newCanvas(k,'bg-term1.jpg');out.push(cv);hand(c,d.title,102,341,40,-.155,225);bubble(c,d.bubble,219,378,-.13,238,4);
  fit(c,d.name,115,524,375,24,z=>`700 ${z}px ${NUN}`,'#222');
  box(c,0,614,649,182);box(c,1,889,924,182);box(c,2,1163,1198,182);
  [cv,c]=newCanvas(k,'bg-term2.jpg');out.push(cv);
  box(c,3,228,263,157);box(c,4,464,499,157);box(c,5,702,737,157);box(c,6,939,991,157);
  fit(c,d.mhead,112,1196,560,18,z=>`600 ${z}px ${UNB}`,BLUE);para(c,d.mentor,1215,165,34);
  c.textAlign='right';put(c,d.coach+' ',790,1348,`700 26px ${HAND}`,BLUE);put(c,d.role,790,1367,`400 13px ${NUN}`,'#666');c.textAlign='left';return out}
const toBlob=(cv,t='image/jpeg',q=.9)=>new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(new Error('blob')),t,q));
async function pdf(cvs){const enc=new TextEncoder,parts=[];let len=0;const off=[],add=x=>{const b=typeof x=='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,...a)=>{off[n]=len;add(n+' 0 obj\n');a.forEach(add);add('\nendobj\n')};
  add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${cvs.length}/Kids[${cvs.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  for(let i=0;i<cvs.length;i++){const n=3+i*3,j=new Uint8Array(await(await toBlob(cvs[i])).arrayBuffer()),s='q 810 0 0 1440 0 0 cm /I Do Q';
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 810 1440]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);obj(n+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);
    obj(n+2,`<</Type/XObject/Subtype/Image/Width ${cvs[i].width}/Height ${cvs[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`,j,'\nendstream')}
  const x=len,N=off.length;add(`xref\n0 ${N}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
async function zip(files){const e=new TextEncoder,A=[],C=[];let o=0;for(const f of files){const d=new Uint8Array(await f.blob.arrayBuffer()),n=e.encode(f.name);let r=~0;for(const b of d)r=CRC[(r^b)&255]^(r>>>8);r=~r>>>0;
    const h=(sig,cen)=>{const v=new DataView(new ArrayBuffer(cen?46:30));let p=0;const u2=x=>{v.setUint16(p,x,true);p+=2},u4=x=>{v.setUint32(p,x,true);p+=4};u4(sig);if(cen)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(0x5c21);u4(r);u4(d.length);u4(d.length);u2(n.length);u2(0);if(cen){u2(0);u2(0);u2(0);u4(0);u4(o)}return new Uint8Array(v.buffer)};
    A.push(h(0x04034b50),n,d);C.push(h(0x02014b50,1),n);o+=30+n.length+d.length}
  const cl=C.reduce((s,b)=>s+b.length,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,cl,true);v.setUint32(16,o,true);return new Blob([...A,...C,new Uint8Array(v.buffer)],{type:'application/zip'})}
