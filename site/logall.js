/* 2 Jan 2027: the Log shows everywhere you've been, not just this city.
   Each city keeps a small copy of its log (name, date, area, a small icon) in this browser,
   and the Log in any city adds the other cities' entries. A city's entries appear once you've opened it on this phone. */
(()=>{
if(typeof SAVE==='undefined'||typeof PL==='undefined')return;
const HERE=/\/york\//.test(location.pathname)?'york':/\/cambridge\//.test(location.pathname)?'cambridge':'london';
const CITIES={london:{name:'London',href:'./'},york:{name:'York',href:'york/'},cambridge:{name:'Cambridge',href:'cambridge/'}};
const ROOT=HERE==='london'?'':'../';
const KEY=c=>'goto_logsnap_'+c;
const THUMB=new Map();let old={};try{old=JSON.parse(localStorage.getItem(KEY(HERE))||'{}').p||{}}catch(e){}
// a small copy of the icon, so other cities can show it without loading this city
function thumb(src){if(THUMB.has(src))return THUMB.get(src);const pr=new Promise(r=>{const im=new Image();im.onload=()=>{try{const S=72,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');const k=S/Math.max(im.width,im.height);g.drawImage(im,(S-im.width*k)/2,(S-im.height*k)/2,im.width*k,im.height*k);let u=c.toDataURL('image/webp',.8);if(!/^data:image\/webp/.test(u))u=c.toDataURL('image/png');r(u)}catch(e){r(null)}};im.onerror=()=>r(null);im.src=src});THUMB.set(src,pr);return pr}
let busy=false,again=false;
async function snap(){if(busy){again=true;return}busy=true;try{
  let T={};try{T=JSON.parse(localStorage.getItem('goto_cb_walked_t')||'{}')}catch(e){}
  const out={};
  for(const n of new Set([...Object.keys(SAVE),...Object.keys(T)])){const i=PIX.get(n);if(i==null)continue;const q=PL[i],z=SAVE[n]||{};
    let t=0,how;if(z.s==='done'){t=z.t||0;how='Been'}else if(T[n]){t=T[n];how='Walked past'}else if(z.fav){t=z.t||0;how='Loved'}else continue;
    const src=PIC[q[5]];if(!src)continue;let im=old[n]&&old[n].src;if(!im)im=await thumb(src);if(!im)continue;
    out[n]={t,how,area:q[3]||'',src:im}}
  old=out;try{localStorage.setItem(KEY(HERE),JSON.stringify({v:1,p:out}))}catch(e){}
}finally{busy=false;if(again){again=false;setTimeout(snap,500)}}}
setTimeout(snap,2500);
try{const _p=persist;persist=function(){const r=_p.apply(this,arguments);clearTimeout(snap.t);snap.t=setTimeout(snap,1500);return r}}catch(e){}

window.__logOther=()=>{const rows=[];for(const c in CITIES){if(c===HERE)continue;let d=null;try{d=JSON.parse(localStorage.getItem(KEY(c))||'null')}catch(e){}if(!d||!d.p)continue;
  for(const n in d.p){const o=d.p[n];rows.push({n,q:null,t:o.t||0,how:o.how,x:{src:o.src,area:o.area,city:c,cityShort:CITIES[c].name,href:ROOT+CITIES[c].href.replace('./','')}})}}return rows};

// tapping another city's place: a small card with the way to that city's map
window.__logOtherOpen=r=>{const x=r.x;let o=document.getElementById('lgo');if(o)o.remove();o=document.createElement('div');o.id='lgo';
  const sh=document.createElement('div');sh.className='lgo-s';const im=document.createElement('img');im.alt='';im.src=x.src;
  const b=document.createElement('b');b.textContent=r.n;const a=document.createElement('small');a.textContent=(x.area?x.area+' · ':'')+x.cityShort;
  const w=document.createElement('small');w.className='lgo-w';w.textContent=(r.how||'Been')+(r.when?' · '+r.when:'');
  const go=document.createElement('button');go.type='button';go.className='lgo-go';go.textContent='Open the '+x.cityShort+' map';go.onclick=()=>{location.href=x.href};
  const cl=document.createElement('button');cl.type='button';cl.className='lgo-x';cl.setAttribute('aria-label','Close');cl.textContent='×';cl.onclick=()=>o.remove();
  sh.append(cl,im,b,a,w,go);o.appendChild(sh);o.onclick=e=>{if(e.target===o)o.remove()};document.body.appendChild(o);try{tick(6)}catch(e){}};

const st=document.createElement('style');st.textContent=`
#pnl .m-logc .m-logcity{position:absolute;left:50%;bottom:-3px;transform:translateX(-50%);font:700 8px/1 Inter,system-ui,sans-serif;letter-spacing:.3px;text-transform:uppercase;color:#6b7280;background:#f4f1ea;padding:2px 4px;border-radius:5px;white-space:nowrap;font-style:normal;pointer-events:none}
#lgo{position:fixed;inset:0;z-index:80;background:rgba(20,25,35,.35);display:flex;align-items:flex-end}
#lgo .lgo-s{position:relative;width:100%;box-sizing:border-box;background:#fbf8f1;border-radius:22px 22px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;animation:lgo .25s ease-out}
@keyframes lgo{from{transform:translateY(40px);opacity:0}}
#lgo img{width:96px;height:96px;object-fit:contain;margin-bottom:6px}
#lgo b{font:400 24px/1.15 'Permanent Marker',sans-serif;color:#1b2535}
#lgo small{font:500 15px/1.3 Inter,system-ui,sans-serif;color:#4b5563}#lgo .lgo-w{color:#9aa0aa;font-size:14px}
#lgo .lgo-go{margin-top:14px;width:100%;border:0;border-radius:14px;background:#1b2535;color:#fff;font:600 16px Inter,system-ui,sans-serif;padding:15px}
#lgo .lgo-x{position:absolute;top:12px;right:14px;border:0;background:none;font:400 28px/1 Inter,system-ui,sans-serif;color:#6b7280;padding:4px 8px}
`;document.head.appendChild(st);
})();
