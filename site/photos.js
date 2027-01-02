/* 2 Jan 2027: photos on your map.
   1. A place you've photographed wears a little Polaroid of your photo on the corner of its icon.
   (Moments, photos of anything pinned on the map, were tried and removed on 2 Jan 2027.) */
(function boot(){
if(typeof drawIcon!=='function'||typeof draw!=='function'||typeof proj!=='function'||typeof PL==='undefined'){boot.n=(boot.n||0)+1;if(boot.n<150)setTimeout(boot,200);return}
const HERE=/\/york\//.test(location.pathname)?'york':/\/cambridge\//.test(location.pathname)?'cambridge':'london';
const tk=p=>{try{tick(p)}catch(e){}};
const rq=()=>{try{req()}catch(e){}};
const say=t=>{let el=document.getElementById('agtoast');if(!el){el=document.createElement('div');el.id='agtoast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2400)};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// pictures are drawn from a small cache of decoded images
const IC=new Map();const imgOf=src=>{let im=IC.get(src);if(im)return im;im=new Image();im.onload=rq;im.src=src;IC.set(src,im);return im};
// a thumbnail crop (square for the icon corner, 4:5 for Moments), made once per photo
const TH=new Map();function thumb(src,sq){const k=(sq?'s':'p')+src.length+src.slice(-40);let c=TH.get(k);if(c)return c.ok?c:null;const im=imgOf(src);if(!im.complete||!im.naturalWidth)return null;
  const S=sq?96:120,W=S,H=sq?S:Math.round(S*1.25);c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const r=W/H;let sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0;
  if(sw/sh>r){const w=sh*r;sx=(sw-w)/2;sw=w}else{const h=sw/r;sy=(sh-h)/2;sh=h}g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,sw,sh,0,0,W,H);c.ok=1;TH.set(k,c);return c}
// a Polaroid: white frame, deeper at the bottom, soft shadow, a slight tilt
function polaroid(g,pic,cx,cy,w,rot,lift){const h=w*pic.height/pic.width,b=Math.max(2,w*.08),bb=b*2.4,W=w+b*2,H=h+b+bb;
  g.save();g.translate(cx,cy);g.rotate(rot);g.shadowColor='rgba(20,25,35,.32)';g.shadowBlur=6*(lift||1);g.shadowOffsetY=2*(lift||1);g.fillStyle='#fffdf8';g.fillRect(-W/2,-H/2,W,H);g.shadowColor='transparent';
  g.drawImage(pic,-W/2+b,-H/2+b,w,h);g.strokeStyle='rgba(27,37,53,.12)';g.lineWidth=.6;g.strokeRect(-W/2,-H/2,W,H);g.restore();return [W,H]}
const tilt=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return ((h%1000)/1000-.5)*.24};

// ---- 1. your photo on the corner of the place's icon ----
const photosOf=n=>{try{return (window.placePhotos&&placePhotos(n))||[]}catch(e){return []}};
const _di=drawIcon;drawIcon=function(it,im){let L=null;try{if(it&&it.k==='p'&&it.a&&it.sz>=22){L=photosOf(it.a[2]);if(!L.length)L=null}}catch(e){L=null}
  if(!L)return _di.apply(this,arguments);
  // watch where the icon is really drawn (later layers can move it), then pin the photo to that spot
  const dI=cx.drawImage;let last=null;cx.drawImage=function(...a){if(a.length===5||a.length===9){const n=a.length===5?1:5;last={x:a[n],y:a[n+1],w:a[n+2],h:a[n+3],T:cx.getTransform(),al:cx.globalAlpha}}return dI.apply(cx,a)};
  let r;try{r=_di.apply(this,arguments)}finally{cx.drawImage=dI}
  try{const th=thumb(L[0],true);if(th&&last&&last.w>=18){cx.save();cx.setTransform(last.T);cx.globalAlpha=last.al;polaroid(cx,th,last.x+last.w*.84,last.y+last.h*.16,last.w*.34,.16+tilt(it.a[2])*.3);cx.restore()}}catch(e){}return r};

// tidy away any Moments saved while they existed
try{for(const k of Object.keys(localStorage))if(k.startsWith('goto_moments_v1'))localStorage.removeItem(k)}catch(e){}
})();
