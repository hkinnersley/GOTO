/* 2 Jan 2027: friend and creator profiles look like your own Me tab.
   Header, the same four tiles (Landmarks, Hidden, Places + level, World), then Map, Log and Gallery.
   Map opens their map as before; the back arrow there brings you back here. */
(function boot(){
if(typeof PL==='undefined'||typeof window.enterFriend!=='function'||typeof window.enterCreator!=='function'){boot.n=(boot.n||0)+1;if(boot.n<150)setTimeout(boot,200);return}
const HERE=/\/york\//.test(location.pathname)?'york':/\/cambridge\//.test(location.pathname)?'cambridge':'london';
const CNAME={london:'London',york:'York',cambridge:'Cambridge',ny:'New York',paris:'Paris'};
const CITYNAME=window.CITY_NAME||CNAME[HERE];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tk=p=>{try{tick(p)}catch(e){}};
const LEVELS=[[0,'Newcomer'],[5,'Explorer'],[15,'Regular'],[30,'Local'],[60,'Insider'],[100,'Legend'],[175,'Icon'],[275,'Hall of Famer'],[400,'Immortal'],[600,'Oracle'],[900,'Myth'],[1500,'God']];
const HUNT_=()=>window.HUNT||new Map();
const isLm=i=>{try{return window.__CB&&__CB.isLandmark(i)}catch(e){return false}};
let TOT=null;const totals=()=>{if(TOT)return TOT;let lm=0,hd=0;const H=HUNT_();for(let i=0;i<PL.length;i++){const q=PL[i];if(!q)continue;if(H.has(q[2]))hd++;else if(isLm(i))lm++}return TOT={lm,hd}};
const HH=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)/4294967296};
const origEF=window.enterFriend,origEC=window.enterCreator;

// ---------- who: everything the profile needs about a friend ('fr:Tom') or a creator ('tod') ----------
function person(key){
  if(key.startsWith('fr:')){const f=key.slice(3);const P=(typeof PEOPLE!=='undefined'?PEOPLE:[]).find(x=>x[0]===f)||[f,'','#1b2535'];
    const idx=[...new Set([...(window.placesOf?placesOf(f):[])])].filter(i=>PL[i]&&!/^ny_av_/.test(PL[i][5]));
    const fav=new Set((window.favsOf?favsOf(f):[]).filter(i=>PL[i]));
    const when=new Map(),photos=[];const now=Date.now();
    try{for(const e of FEED){if(e.who!==f||e.i==null)continue;if(e.kind==='been'||e.kind==='fav'){const t=now-(e.t||0)*60000;if(!when.has(e.i)||when.get(e.i)<t)when.set(e.i,t)}if(e.photo)photos.push([e.i,e.photo])}}catch(e){}
    // places without a dated post get a steady pretend date in the last two years (demo friends)
    for(const i of idx)if(!when.has(i))when.set(i,now-Math.floor(HH(f+'|'+PL[i][2])*730)*864e5-864e5);
    const reg=((window.REG2||{}).fr||{})[f]||{cities:{}};
    let pic=null;try{const k=(window.FRAV||{})[f];if(k&&PIC[k])pic=PIC[k]}catch(e){}
    return {key,kind:'fr',name:f,short:f,sub:(P[1]?P[1]+' · ':'')+CITYNAME,col:P[2]||'#1b2535',pic,idx,fav,when,photos,reg,
      openMap:view=>origEF(f,view)}}
  const C=(typeof CRCFG!=='undefined'?CRCFG:{})[key];if(!C)return null;
  const ids=new Set([...(C.lists||[]),...(C.views||[]).flatMap(v=>v[2]||[])]);const favIds=new Set(((C.views||[]).find(v=>v[0]==='fav')||[0,0,[]])[2]);
  const idx=new Set(),fav=new Set();
  for(const L of (CHD.lists||[])){if(!ids.has(L.id))continue;for(const it of L.items){const i=PIX.get(it[0]);if(i==null||/^ny_av_/.test(PL[i][5]))continue;idx.add(i);if(favIds.has(L.id))fav.add(i)}}
  const D=(window.CRDATES||{})[key]||{},when=new Map();const now=Date.now();
  for(const i of idx){const d=D[PL[i][2]];when.set(i,d?Date.parse(d):now-Math.floor(HH(key+'|'+PL[i][2])*900)*864e5-864e5)}
  const reg=(window.CRREG||{})[key]||((window.REG2||{}).cr||{})[key]||{cities:{}};
  let pic=null;try{if(C.pic&&PIC[C.pic])pic=PIC[C.pic]}catch(e){}
  let pct=null;try{const m=(window.crMatchAll?crMatchAll():[]).find(x=>x.k===key);if(m&&m.pct!=null)pct=m.pct}catch(e){}
  return {key,kind:'cr',name:C.who,short:C.short||C.who,sub:C.blurb||('@'+(C.h||'')),col:C.col||'#1b2535',pic,idx:[...idx],fav,when,photos:[],reg,pct,C,
    openMap:view=>origEC(key,view)}}

// ---------- the world: their places outside this city ----------
const GEO={london:[-0.12,51.51,'GB','Europe'],york:[-1.08,53.96,'GB','Europe'],cambridge:[0.12,52.2,'GB','Europe'],ny:[-74,40.71,'US','North America'],paris:[2.35,48.86,'FR','Europe'],
  'Miami':[-80.19,25.76,'US','North America'],'San Sebastián':[-1.98,43.32,'ES','Europe'],'Mexico City':[-99.13,19.43,'MX','North America'],'Austin':[-97.74,30.27,'US','North America'],
  'Dublin':[-6.26,53.35,'IE','Europe'],'Los Angeles':[-118.24,34.05,'US','North America'],'Tokyo':[139.69,35.69,'JP','Asia'],'Copenhagen':[12.57,55.68,'DK','Europe'],
  'Barcelona':[2.17,41.39,'ES','Europe'],'Lisbon':[-9.14,38.72,'PT','Europe'],'Rome':[12.5,41.9,'IT','Europe'],'Berlin':[13.4,52.52,'DE','Europe']};
const PIN='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 4c-8 0-14 6-14 14 0 10 14 26 14 26s14-16 14-26c0-8-6-14-14-14z" fill="#c8102e" stroke="#1b2535" stroke-width="2.5"/><circle cx="24" cy="18" r="5.5" fill="#fff"/></svg>');
function world(P){const cs=Object.assign({},(P.reg&&P.reg.cities)||{}),oth=(P.reg&&P.reg.other)||{};const counts={london:0,york:0,cambridge:0},extra=[];let out=0;
  counts[HERE]=P.idx.length;
  for(const c in cs){if(c===HERE)continue;const n=cs[c].n||0;if(!n)continue;out+=n;if(['london','york','cambridge'].includes(c)){counts[c]=n;continue}
    const g=GEO[c];if(g){const icon=((window.WORLD||{}).ic||{})[c]||PIN;extra.push({id:'x_'+c,name:CNAME[c]||c,lon:g[0],lat:g[1],cc:g[2],ct:g[3],icon,ext:1});counts['x_'+c]=n}}
  for(const nm in oth){const n=oth[nm]||0;if(!n)continue;out+=n;const g=GEO[nm];if(g){extra.push({id:'x_'+nm,name:nm,lon:g[0],lat:g[1],cc:g[2],ct:g[3],icon:PIN,ext:1});counts['x_'+nm]=n}}
  return {out,counts,extra}}

// ---------- the page ----------
let CUR=null,TAB='fav',MV='all',BACKTO=null;
const ring=(p,col,mid)=>{const r=26,c=2*Math.PI*r;return `<div class="pf-ring"><svg viewBox="0 0 62 62" aria-hidden="true"><circle class="tr" cx="31" cy="31" r="${r}"/><circle class="fl" cx="31" cy="31" r="${r}" stroke="${col}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" data-to="${(c*(1-p/100)).toFixed(2)}"/></svg><b>${mid!=null?mid:p+'<small>%</small>'}</b></div>`};
const pct=(a,b)=>!b||!a?0:Math.max(1,Math.min(100,Math.round(a/b*100)));
function open(key,opts){const P=person(key);if(!P)return false;CUR=P;if(!opts||!opts.keepTab){TAB='fav';MV='all'}
  let O=document.getElementById('prof');if(O)O.remove();O=document.createElement('div');O.id='prof';O.setAttribute('role','dialog');O.setAttribute('aria-label',P.short+'’s profile');
  const H=totals(),Hn=HUNT_();let lm=0,hd=0,pl=0;for(const i of P.idx){const n=PL[i][2];if(Hn.has(n))hd++;else if(isLm(i))lm++;else pl++}
  let li=0;for(let k=0;k<LEVELS.length;k++)if(pl>=LEVELS[k][0])li=k;const cur=LEVELS[li],nx=LEVELS[li+1];const lf=nx?Math.max(pl?4:0,Math.round((pl-cur[0])/(nx[0]-cur[0])*100)):100;
  const W=world(P);
  const tile=(inner,l,s,cls)=>`<div class="pf-rc${cls?' '+cls:''}">${inner}<div class="pf-rl">${l}</div><div class="pf-rs">${s}</div></div>`;
  const av=P.pic?`<img alt="" src="${P.pic}">`:esc(P.short.slice(0,1).toUpperCase());
  O.innerHTML=`<div class="pf-in">
    <div class="pf-hd"><button type="button" class="pf-back" aria-label="Back"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="pf-av" style="background:${P.pic?'#e9e5dc':esc(P.col)}">${av}</div>
      <div class="pf-tt"><h1>${esc(P.short)}’s ${esc(CITYNAME)}</h1><small>${esc(P.sub)}</small></div><span class="pf-fol"></span></div>
    ${P.pct!=null?`<div class="pf-match" role="button" tabindex="0"><i style="--p:${P.pct}"></i><b>${P.pct}%</b> taste match</div>`:''}
    <div class="pf-prog">
      ${tile(ring(pct(lm,H.lm),'#c8102e'),'Landmarks',`${lm} of ${H.lm}`)}
      ${tile(ring(pct(hd,H.hd),'#2f8a4e'),'Hidden',`${hd} of ${H.hd}`)}
      ${tile(ring(lf,'#1b2535',String(pl)),'Places',cur[1])}
      ${tile(`<div class="pf-glob">${window.gotoMiniGlobe?gotoMiniGlobe():''}<b>${W.out}</b></div>`,'World','elsewhere','pf-world')}
    </div>
    <div class="pf-tabs" role="tablist"><button type="button" role="tab" data-t="fav">Map</button><button type="button" role="tab" data-t="log">Log</button><button type="button" role="tab" data-t="gal">Gallery</button></div>
    <div class="pf-pane" data-p="fav"></div><div class="pf-pane" data-p="log"></div><div class="pf-pane" data-p="gal"></div></div>`;
  document.body.appendChild(O);document.body.classList.add('profon');
  // follow (creators)
  if(P.kind==='cr'&&window.crFollowBtn){try{const fb=crFollowBtn(P.C.lists[0],()=>{});if(fb)O.querySelector('.pf-fol').appendChild(fb)}catch(e){}}
  const mt=O.querySelector('.pf-match');if(mt)mt.onclick=()=>{try{const ms=document.querySelector('.mstat');if(window.crMatchSheet)crMatchSheet(P.key)}catch(e){}};
  O.querySelector('.pf-back').onclick=()=>{tk(4);close()};
  O.querySelector('.pf-world').onclick=()=>{tk(6);window.gotoGlobe&&gotoGlobe({who:P.short,counts:W.counts,extra:W.extra})};
  const tabs=O.querySelector('.pf-tabs');tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;TAB=b.dataset.t;tk(4);show()};
  function show(){for(const b of tabs.children)b.setAttribute('aria-selected',String(b.dataset.t===TAB));for(const p of O.querySelectorAll('.pf-pane')){p.hidden=p.dataset.p!==TAB;if(!p.hidden&&!p.dataset.done){p.dataset.done=1;fill(p)}}}
  function fill(p){if(p.dataset.p==='fav')mapPane(p);else if(p.dataset.p==='log')logPane(p);else galPane(p)}
  function mapPane(p){const nf=P.fav.size;const L=MV==='fav'?[...P.fav]:P.idx;
    p.innerHTML=`<div class="pf-seg"><button type="button" data-m="all" aria-selected="${MV==='all'}">${esc(P.short)}’s places · ${P.idx.length}</button>${nf?`<button type="button" data-m="fav" aria-selected="${MV==='fav'}">♥ Favourites · ${nf}</button>`:''}</div>`
      +(L.length?`<div class="pf-map" role="button" aria-label="Open on the map"><span class="pf-cap">${MV==='fav'?'♥ '+L.length+' favourite'+(L.length>1?'s':''):L.length+' place'+(L.length>1?'s':'')} · open on the map</span></div>`:`<div class="pf-empty">Nothing here yet.</div>`);
    p.querySelector('.pf-seg').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===MV)return;MV=b.dataset.m;tk(4);mapPane(p)};
    const box=p.querySelector('.pf-map');if(!box)return;box.onclick=()=>{tk(6);BACKTO={k:P.key};close(true);P.openMap(MV==='fav'?'fav':'all')};
    requestAnimationFrame(async()=>{const w=Math.round(box.clientWidth)||340,h=Math.round(box.clientHeight)||250;const k=P.key+'|'+MV+'|'+w;let c=MAPC.get(k);
      if(!c&&window.mmCompose){try{c=await mmCompose(L.slice(0,260),w,h);if(c)MAPC.set(k,c)}catch(e){}}
      if(c&&box.isConnected){const v=document.createElement('canvas');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);box.insertBefore(v,box.firstChild);box.classList.add('on')}})}
  function logPane(p){const rows=P.idx.map(i=>({i,t:P.when.get(i)||0})).sort((a,b)=>b.t-a.t);
    if(!rows.length){p.innerHTML='<div class="pf-empty">No places yet.</div>';return}
    const month=t=>t?new Date(t).toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'Earlier';
    let h=`<p class="pf-logn">${rows.length} place${rows.length===1?'':'s'} picked up${W.out?` in ${esc(CITYNAME)} · ${W.out} elsewhere`:''}</p>`,last=null,opn=false;
    rows.forEach((r,k)=>{const m=month(r.t);if(m!==last){if(opn)h+='</div>';h+=`<h3 class="pf-logm">${esc(m)}</h3><div class="pf-logg">`;opn=true;last=m}
      h+=`<button type="button" class="pf-logc" data-i="${r.i}" aria-label="${esc(PL[r.i][2])}"><img alt="" loading="lazy" src="${PIC[PL[r.i][5]]||''}">${P.fav.has(r.i)?'<i class="pf-h">♥</i>':''}</button>`});
    if(opn)h+='</div>';p.innerHTML=h;
    p.onclick=e=>{const c=e.target.closest('.pf-logc');if(!c)return;tk(4);cardOver(PL[+c.dataset.i])}}
  function galPane(p){if(!P.photos.length){p.innerHTML=`<div class="pf-empty">${esc(P.short)} hasn’t added any photos yet.</div>`;return}
    p.innerHTML=`<div class="pf-gal">${P.photos.map(([i,src])=>`<button type="button" data-i="${i}" aria-label="${esc(PL[i]?PL[i][2]:'')}"><img alt="" src="${/^(data:|https:)/.test(src)?src:(PIC[src]||'')}"></button>`).join('')}</div>`;
    p.onclick=e=>{const c=e.target.closest('button[data-i]');if(!c)return;tk(4);cardOver(PL[+c.dataset.i])}}
  show();
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{for(const e of O.querySelectorAll('.fl'))e.style.strokeDashoffset=e.dataset.to},120)));
  return true}
const MAPC=new Map();
// a place card over the profile, like tapping an icon in your own Log
function cardOver(q){if(!q)return;let bg=document.getElementById('logbg');if(!bg){bg=document.createElement('div');bg.id='logbg';document.body.appendChild(bg)}
  document.body.classList.add('logcard');try{card(q)}catch(e){}
  const C=document.getElementById('card');const done=()=>{document.body.classList.remove('logcard');bg.remove();clearInterval(iv)};
  const iv=setInterval(()=>{if(C.hidden||!document.getElementById('prof'))done()},250);
  bg.onclick=()=>{try{const x=document.getElementById('cardx');if(x)x.click();else C.hidden=true}catch(e){C.hidden=true}done()}}
function close(keepBack){const O=document.getElementById('prof');if(O)O.remove();document.body.classList.remove('profon');if(!keepBack)BACKTO=null}
window.openProfileOf=open;

// every way into a friend or creator now lands on the profile
window.enterFriend=function(f,view){if(view&&view!=='all'&&view!=='__prof')return origEF(f,view);return open('fr:'+f)||origEF(f,view)};
window.openFriend=function(f){return open('fr:'+f)||origEF(f,'all')};
window.enterCreator=function(id,view){if(view)return origEC(id,view);let k=id;try{if(!CRCFG[k]){for(const x in CRCFG)if((CRCFG[x].lists||[]).includes(id)){k=x;break}}}catch(e){}return open(k)||origEC(id,view)};
// coming back from their map returns to their profile
setInterval(()=>{if(!BACKTO)return;let m=null;try{m=MODE}catch(e){}if(m){BACKTO._seen=1;return}if(!BACKTO._seen)return;const k=BACKTO.k;BACKTO=null;open(k,{keepTab:true})},300);
// the bottom tabs leave the profile
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tabs button')&&document.getElementById('prof'))close()},true);

const st=document.createElement('style');st.textContent=`
#prof{position:fixed;inset:0;z-index:8;background:#f6f2ea;overflow-y:auto;-webkit-overflow-scrolling:touch}
#prof .pf-in{padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 130px;max-width:640px;margin:0 auto}
#prof .pf-hd{display:flex;align-items:center;gap:10px}
#prof .pf-back{border:0;background:none;color:#1b2535;padding:6px 2px 6px 0;margin-left:-4px;display:grid;place-items:center;cursor:pointer}
#prof .pf-av{width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;overflow:hidden;color:#fff;font:600 17px/1 Inter,system-ui,sans-serif}
#prof .pf-av img{width:100%;height:100%;object-fit:cover}
#prof .pf-tt{min-width:0;flex:1}
#prof .pf-tt h1{margin:0!important;font:400 28px/1.05 'Permanent Marker',sans-serif!important;text-transform:none!important;color:#1b2535;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.2px}
#prof .pf-tt small{display:block;margin-top:3px;font:500 13px/1.25 Inter,system-ui,sans-serif;color:#7a8190;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#prof .pf-fol:empty{display:none}#prof .pf-fol{flex:none}
#prof .pf-match{display:inline-flex;align-items:center;gap:7px;margin:12px 0 0;font:500 13.5px Inter,system-ui,sans-serif;color:#4b5563}
#prof .pf-match b{color:#1b8a4a;font-weight:700}
#prof .pf-match i{width:18px;height:18px;border-radius:50%;background:conic-gradient(#1b8a4a calc(var(--p)*1%),#e3ded3 0)}
#prof .pf-prog{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:16px}
#prof .pf-rc{display:flex;flex-direction:column;align-items:center;text-align:center;padding:14px 2px 12px;border-radius:18px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.05),0 6px 18px rgba(60,45,20,.06)}
#prof .pf-ring{position:relative;width:62px;height:62px;margin:0 0 9px}
#prof .pf-ring svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
#prof .pf-ring .tr{fill:none;stroke:#efe9de;stroke-width:6}
#prof .pf-ring .fl{fill:none;stroke-width:6;stroke-linecap:round;transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)}
#prof .pf-ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 22px/1 'Permanent Marker',sans-serif;letter-spacing:.5px;color:#1b2535}
#prof .pf-ring b small{font-size:13px;margin-left:1px}
#prof .pf-rl{font:600 12.5px/1.2 Inter,system-ui,sans-serif;color:#1b2535}
#prof .pf-rs{font:500 12px/1.3 Inter,system-ui,sans-serif;color:#7a8190;margin-top:2px}
#prof .pf-world{cursor:pointer}
#prof .pf-glob{position:relative;width:62px;height:62px;margin:0 0 9px}#prof .pf-glob svg{width:62px;height:62px;display:block}
#prof .pf-glob b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 24px/1 'Permanent Marker',cursive;color:#d8283b;text-shadow:0 0 3px #fbf8f1,0 0 3px #fbf8f1,0 0 4px #fbf8f1,0 0 5px #fbf8f1}
#prof .pf-tabs{display:flex;gap:4px;padding:4px;border-radius:16px;background:#efeae0;margin:18px 0 14px}
#prof .pf-tabs button{flex:1;border:0;background:none;padding:10px 4px;border-radius:12px;font:600 14px Inter,system-ui,sans-serif;color:#6a7282;cursor:pointer}
#prof .pf-tabs button[aria-selected=true]{background:#fff;color:#1b2535;box-shadow:0 1px 3px rgba(0,0,0,.1)}
#prof .pf-pane[hidden]{display:none}
#prof .pf-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:#efeae0;margin-bottom:10px}
#prof .pf-seg button{flex:1;border:0;background:none;padding:8px;border-radius:10px;font:600 12.5px Inter,system-ui,sans-serif;color:#6a7282;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#prof .pf-seg button[aria-selected=true]{background:#fff;color:#1b2535;box-shadow:0 1px 3px rgba(0,0,0,.1)}
#prof .pf-map{position:relative;width:100%;aspect-ratio:1.2;border-radius:18px;overflow:hidden;background:#eef0f1;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.06)}
#prof .pf-map canvas{position:static!important;inset:auto!important;width:100%!important;height:100%!important;display:block;transform:none!important;z-index:auto!important}
#prof .pf-cap{position:absolute;left:10px;bottom:10px;background:rgba(255,253,249,.95);border-radius:12px;padding:6px 10px;font:600 12.5px Inter,system-ui,sans-serif;color:#1b2535;z-index:1}
#prof .pf-empty{padding:16px;border-radius:16px;background:#efeae0;color:#6a7282;font:500 13.5px/1.4 Inter,system-ui,sans-serif}
#prof .pf-logn{margin:4px 2px 4px;color:#6b7280;font:500 14px/1.3 Inter,system-ui,sans-serif}
#prof .pf-logm{margin:16px 2px 6px;font:400 17px/1.2 'Permanent Marker',cursive;color:#1b2535}
#prof .pf-logg{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px 2px}
#prof .pf-logc{position:relative;aspect-ratio:1;border:0;background:none;padding:2px;cursor:pointer;min-width:0}
#prof .pf-logc img{width:100%;height:100%;object-fit:contain;display:block}
#prof .pf-logc .pf-h{position:absolute;top:-2px;right:-1px;font-style:normal;font-size:10px;color:#e0244a;text-shadow:0 0 2px #fff,0 0 2px #fff}
#prof .pf-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#prof .pf-gal button{aspect-ratio:1;border:0;padding:0;border-radius:12px;overflow:hidden;background:#fff;cursor:pointer}
#prof .pf-gal img{width:100%;height:100%;object-fit:cover;display:block}
body.profon #minebar,body.profon #tod,body.profon #ask{display:none!important}
`;document.head.appendChild(st);
})();
