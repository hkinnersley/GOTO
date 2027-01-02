/* 2 Jan 2027: photos on your map.
   1. A place you've photographed wears a little Polaroid of your photo on the corner of its icon.
   2. Moments: photograph anything (a street, a view, a mural) and it's pinned on your map where you took it,
      as a tilted Polaroid. Only you see your Moments; they're also in Me > Gallery. */
(function boot(){
if(typeof drawIcon!=='function'||typeof draw!=='function'||typeof proj!=='function'||typeof PL==='undefined'){boot.n=(boot.n||0)+1;if(boot.n<150)setTimeout(boot,200);return}
const HERE=/\/york\//.test(location.pathname)?'york':/\/cambridge\//.test(location.pathname)?'cambridge':'london';
const MK='goto_moments_v1_'+HERE;
const tk=p=>{try{tick(p)}catch(e){}};
const rq=()=>{try{req()}catch(e){}};
const say=t=>{let el=document.getElementById('agtoast');if(!el){el=document.createElement('div');el.id='agtoast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2400)};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let MOM=[];try{MOM=JSON.parse(localStorage.getItem(MK)||'[]')||[]}catch(e){MOM=[]}
const saveM=()=>{try{localStorage.setItem(MK,JSON.stringify(MOM));return true}catch(e){return false}};
window.gotoMoments=()=>MOM;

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

// ---- 2. Moments on the map ----
let RECTS=[];
const _draw=draw;draw=function(){const r=_draw.apply(this,arguments);RECTS=[];try{let mode=null;try{mode=MODE}catch(e){}if(mode||!MOM.length||!cv||cv.id!=='c')return r;
  cx.save();cx.setTransform(DPR,0,0,DPR,0,0);let z=14;try{z=Math.log2(sc()*97446)}catch(e){}
  const w=Math.max(20,Math.min(40,8+(z-11)*7));
  for(const m of MOM){const p=proj(m.x,m.y);if(!p||p[0]<-60||p[0]>W+60||p[1]<-60||p[1]>H+60)continue;if(p[2]!=null&&p[2]<.2)continue;const th=thumb(m.src,false);if(!th)continue;
    const [PW,PH]=polaroid(cx,th,p[0],p[1]-w*.75,w,tilt(m.id),1);
    // a little pin where it was taken
    cx.beginPath();cx.arc(p[0],p[1],3,0,7);cx.fillStyle='#c8102e';cx.fill();cx.lineWidth=1.5;cx.strokeStyle='#fff';cx.stroke();
    RECTS.push({m,x0:p[0]-PW/2-4,x1:p[0]+PW/2+4,y0:p[1]-w*.75-PH/2-4,y1:p[1]+4})}
  cx.restore()}catch(e){}return r};
// tapping a Moment opens it (the map doesn't see that tap)
{const cvs=(()=>{try{return cv}catch(e){return document.getElementById('c')}})();const own=new Map();
  const hit=e=>{const r=cvs.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(let i=RECTS.length-1;i>=0;i--){const q=RECTS[i];if(x>=q.x0&&x<=q.x1&&y>=q.y0&&y<=q.y1)return q.m}return null};
  cvs.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;const m=hit(e);if(!m)return;own.set(e.pointerId,{m,x:e.clientX,y:e.clientY,t:performance.now()});e.stopImmediatePropagation();e.preventDefault()},true);
  const end=e=>{const o=own.get(e.pointerId);if(!o)return;own.delete(e.pointerId);e.stopImmediatePropagation();if(e.type==='pointerup'&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<14){tk(6);view(o.m)}};
  cvs.addEventListener('pointermove',e=>{if(own.has(e.pointerId))e.stopImmediatePropagation()},true);
  cvs.addEventListener('pointerup',end,true);cvs.addEventListener('pointercancel',end,true)}

// the Moment up close: photo, when, your note, and delete
function view(m){let o=document.getElementById('momv');if(o)o.remove();o=document.createElement('div');o.id='momv';
  const d=new Date(m.t||Date.now());
  o.innerHTML=`<div class="mv-s"><button type="button" class="mv-x" aria-label="Close">×</button><div class="mv-p"><img alt="" src="${m.src}"></div>
    <div class="mv-d">${esc(d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'}))}${m.area?' · '+esc(m.area):''}</div>
    <textarea class="mv-n" rows="2" placeholder="Add a note…" maxlength="280">${esc(m.note||'')}</textarea>
    <div class="mv-b"><button type="button" class="mv-go">Show on the map</button><button type="button" class="mv-del">Delete</button></div></div>`;
  document.body.appendChild(o);const n=o.querySelector('.mv-n'),del=o.querySelector('.mv-del');
  const shut=()=>{const v=n.value.trim();if(v!==(m.note||'')){m.note=v;saveM()}o.remove()};
  o.onclick=e=>{if(e.target===o)shut()};o.querySelector('.mv-x').onclick=shut;
  o.querySelector('.mv-go').onclick=()=>{shut();try{closePanel()}catch(e){}try{document.getElementById('tExplore').click()}catch(e){}setTimeout(()=>{try{tween([m.x,m.y],rAtZoom(16),1,700)}catch(e){}},80)};
  del.onclick=()=>{if(!del.dataset.sure){del.dataset.sure=1;del.textContent='Tap again to delete';setTimeout(()=>{if(del.isConnected){delete del.dataset.sure;del.textContent='Delete'}},3000);return}
    MOM=MOM.filter(x=>x!==m);saveM();o.remove();rq();refreshGal();say('Moment deleted')}}

// taking one: from the + menu
function where(){try{if(typeof ME!=='undefined'&&ME&&ME.length>1&&isFinite(ME[0])&&Math.abs(ME[0])<1e8)return [ME[0],ME[1]]}catch(e){}try{return [F[0],F[1]]}catch(e){return [0,0]}}
function areaAt(x,y){try{const h=homeOf(x,y);if(h&&h.n)return h.n.replace(/ & /g,' + ')}catch(e){}return ''}
const shrink=file=>new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const W=600,H=750,r=4/5;let sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0;
  if(sw/sh>r){const w=sh*r;sx=(sw-w)/2;sw=w}else{const h=sw/r;sy=(sh-h)/2.4;sh=h}const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,sw,sh,0,0,W,H);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.78))};im.onerror=rej;im.src=u});
const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');inp.hidden=true;document.body.appendChild(inp);
inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;let src;try{src=await shrink(f)}catch(e){say('Couldn’t read that photo');return}
  const [x,y]=where();const m={id:'m'+Date.now().toString(36),x,y,t:Date.now(),src,note:'',area:areaAt(x,y)};MOM.push(m);
  if(!saveM()){MOM.pop();say('Your phone’s storage for goto is full');return}
  tk([10,30,14]);try{tween([x,y],rAtZoom(16),1,700)}catch(e){}rq();refreshGal();setTimeout(()=>view(m),750)};
function addOption(){const box=document.querySelector('#addch .box');if(!box||box.querySelector('[data-a="moment"]'))return;const here=box.querySelector('[data-a="here"]');
  const b=document.createElement('button');b.type='button';b.className='op';b.dataset.a='moment';
  b.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1b2535" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="1"/><rect x="7.5" y="6" width="9" height="9"/><path d="M8 13l2.5-2.5 2 2 1.5-1.5 2 2"/></svg></span><span>Save a moment<small>A street, a view, anything: pinned where you are</small></span>';
  b.onclick=e=>{e.stopPropagation();const ch=document.getElementById('addch');if(ch)ch.hidden=true;tk(6);inp.click()};
  if(here)here.after(b);else box.appendChild(b)}
addOption();new MutationObserver(addOption).observe(document.body,{childList:true,subtree:true});

// ---- Me > Gallery: your Moments first, then place photos ----
function refreshGal(){document.querySelectorAll('#pnl .mom-g').forEach(e=>e.remove());injectGal()}
function injectGal(){const p=document.getElementById('pnl');if(!p)return;const panes=[...p.querySelectorAll('.mepane')];
  const gal=panes.find(x=>x.querySelector('.m-gal')||/Photos you take/.test(x.textContent));if(!gal||gal.querySelector('.mom-g')||!MOM.length)return;
  const w=document.createElement('div');w.className='mom-g';
  w.innerHTML=`<h3 class="mom-h">Moments</h3><div class="m-gal mom-grid">${MOM.slice().reverse().map(m=>`<button type="button" data-mid="${esc(m.id)}" aria-label="Moment"><img alt="" src="${m.src}"></button>`).join('')}</div>${gal.querySelector('.m-gal')?'<h3 class="mom-h">At places</h3>':''}`;
  w.onclick=e=>{const b=e.target.closest('[data-mid]');if(!b)return;e.stopPropagation();const m=MOM.find(x=>x.id===b.dataset.mid);if(m){tk(4);view(m)}};
  const emp=gal.querySelector('.m-empty');if(emp&&!gal.querySelector('.m-gal'))emp.textContent='Photos you take at places show up here too, and on each place’s card.';
  gal.insertBefore(w,gal.firstChild)}
new MutationObserver(()=>{clearTimeout(injectGal.t);injectGal.t=setTimeout(injectGal,60)}).observe(document.body,{childList:true,subtree:true});

const st=document.createElement('style');st.textContent=`
#momv{position:fixed;inset:0;z-index:80;background:rgba(20,25,35,.45);display:flex;align-items:center;justify-content:center;padding:18px}
#momv .mv-s{position:relative;width:100%;max-width:380px;background:#fffdf8;border-radius:6px;padding:14px 14px 16px;box-shadow:0 12px 40px rgba(0,0,0,.3);transform:rotate(-1.2deg);animation:mvin .28s cubic-bezier(.2,.9,.3,1.2)}
@keyframes mvin{from{transform:rotate(-6deg) scale(.85);opacity:0}}
#momv .mv-p{aspect-ratio:4/5;background:#eee;overflow:hidden}#momv .mv-p img{width:100%;height:100%;object-fit:cover;display:block}
#momv .mv-d{margin:12px 2px 6px;font:500 13px Inter,system-ui,sans-serif;color:#6b7280}
#momv .mv-n{width:100%;box-sizing:border-box;border:0;background:transparent;resize:none;font:400 19px/1.3 'Permanent Marker',cursive!important;color:#1b2535;padding:2px;outline:none}
#momv .mv-n::placeholder{color:#b5b0a5}
#momv .mv-b{display:flex;gap:8px;margin-top:8px}
#momv .mv-b button{flex:1;border:0;border-radius:12px;padding:12px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
#momv .mv-go{background:#1b2535;color:#fff}#momv .mv-del{background:#f1eee7;color:#c8102e}
#momv .mv-x{position:absolute;top:-14px;right:-10px;width:36px;height:36px;border-radius:50%;border:0;background:#1b2535;color:#fff;font:400 22px/1 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}
#pnl .mom-h{margin:4px 2px 8px!important;font:400 17px/1.2 'Permanent Marker',cursive!important;text-transform:none!important;letter-spacing:0!important;color:#1b2535}
#pnl .mom-g{margin-bottom:14px}
#pnl .mom-grid button{transform:rotate(-1.5deg);background:#fffdf8!important;padding:5px 5px 14px!important;border-radius:2px!important;box-shadow:0 2px 6px rgba(20,25,35,.18)!important}
#pnl .mom-grid button:nth-child(even){transform:rotate(1.8deg)}
#pnl .mom-grid img{aspect-ratio:4/5;height:auto!important}
`;document.head.appendChild(st);
})();
