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
let CUR=null,TAB='chal',MV='all',BACKTO=null;
const ring=(p,col,mid)=>{const r=26,c=2*Math.PI*r;return `<div class="m-ring"><svg viewBox="0 0 62 62" aria-hidden="true"><circle class="tr" cx="31" cy="31" r="${r}"/><circle class="fl" cx="31" cy="31" r="${r}" stroke="${col}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" data-to="${(c*(1-p/100)).toFixed(2)}"/></svg><b>${mid!=null?mid:p+'<small>%</small>'}</b></div>`};
const pct=(a,b)=>!b||!a?0:Math.max(1,Math.min(100,Math.round(a/b*100)));
function open(key,opts){const P=person(key);if(!P)return false;CUR=P;if(!opts||!opts.keepTab){TAB='chal';MV='all'}
  let O=document.getElementById('prof');if(O)O.remove();O=document.createElement('div');O.id='prof';O.setAttribute('role','dialog');O.setAttribute('aria-label',P.short+'’s profile');
  const H=totals(),Hn=HUNT_();let lm=0,hd=0,pl=0;for(const i of P.idx){const n=PL[i][2];if(Hn.has(n))hd++;else if(isLm(i))lm++;else pl++}
  let li=0;for(let k=0;k<LEVELS.length;k++)if(pl>=LEVELS[k][0])li=k;const cur=LEVELS[li],nx=LEVELS[li+1];const lf=nx?Math.max(pl?4:0,Math.round((pl-cur[0])/(nx[0]-cur[0])*100)):100;
  const W=world(P);
  const tile=(inner,l,s)=>`<div class="m-rc">${inner}<div class="m-rl">${l}</div><div class="m-rs">${s}</div></div>`;
  const av=P.pic?`<img alt="" src="${P.pic}">`:esc(P.short.slice(0,1).toUpperCase());
  const city=`<button class="m-city pf-cityb" type="button" aria-label="${esc(P.short)}’s world"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#1b2535" stroke-width="1.8" stroke-linecap="round" style="vertical-align:-3px;margin-right:6px"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"></path></svg>${esc(CITYNAME)}</button>`;
  O.className='wood';
  O.innerHTML=`<div class="in pf-in">
    <div class="m-hd"><button type="button" class="pf-back" aria-label="Back"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="m-av"${P.pic?' style="background:#e9e5dc;overflow:hidden;padding:0"':` style="background:${esc(P.col)}"`}>${av}</div><h1 style="margin:0">${esc(P.short)}’s ${esc(CITYNAME)}</h1>${city}</div>
    <div class="m-prog m-has-world">
      ${tile(ring(pct(lm,H.lm),'#c8102e'),'Landmarks',`${lm} of ${H.lm}`)}
      ${tile(ring(pct(hd,H.hd),'#2f8a4e'),'Hidden',`${hd} of ${H.hd}`)}
      ${tile(ring(lf,'#1b2535',String(pl)),'Places',cur[1])}
      <div class="m-rc m-world pf-world" role="button" aria-label="${esc(P.short)}’s world: ${W.out} places outside ${esc(CITYNAME)}"><div class="m-glob">${window.gotoMiniGlobe?gotoMiniGlobe():''}<b>${W.out}</b></div><div class="m-rl">World</div><div class="m-rs">elsewhere</div></div>
    </div>
    ${nx?`<div class="m-nx">${nx[0]-pl} more place${nx[0]-pl===1?'':'s'} to become ${/^[AEIOU]/.test(nx[1])?'an':'a'} <b>${esc(nx[1])}</b></div>`:''}
    ${P.pct!=null?`<div class="m-nx pf-match"><b>${P.pct}%</b> taste match with you</div>`:''}
    <div class="frseg cseg metabs" role="tablist" aria-label="${esc(P.short)}’s ${esc(CITYNAME)}"><button type="button" role="tab" data-t="chal">Challenges</button><button type="button" role="tab" data-t="fav">Map</button><button type="button" role="tab" data-t="log">Log</button><button type="button" role="tab" data-t="gal">Gallery</button></div>
    <div class="mepane pf-pane" data-p="chal"></div><div class="mepane pf-pane" data-p="log"></div><div class="mepane pf-pane" data-p="gal"></div>
    <span class="pf-fol"></span></div>`;
  cloneStyles();
  document.body.appendChild(O);document.body.classList.add('profon');
  // follow (creators)
  if(P.kind==='cr'&&window.crFollowBtn){try{const fb=crFollowBtn(P.C.lists[0],()=>{});if(fb){const c=O.querySelector('.pf-cityb');c.replaceWith(fb)}}catch(e){}}
    O.querySelector('.pf-back').onclick=()=>{tk(4);close()};
  const gw=()=>{tk(6);window.gotoGlobe&&gotoGlobe({who:P.short,counts:W.counts,extra:W.extra})};{const cb=O.querySelector('.pf-cityb');if(cb)cb.onclick=gw}O.querySelector('.pf-world').onclick=()=>{tk(6);window.gotoGlobe&&gotoGlobe({who:P.short,counts:W.counts,extra:W.extra})};
  const tabs=O.querySelector('.metabs');tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;tk(4);if(b.dataset.t==='fav'){BACKTO={k:P.key};close(true);P.openMap('all');return}TAB=b.dataset.t;show()};
  function show(){for(const b of tabs.children)b.setAttribute('aria-selected',String(b.dataset.t===TAB));for(const p of O.querySelectorAll('.pf-pane')){p.hidden=p.dataset.p!==TAB;if(!p.hidden&&!p.dataset.done){p.dataset.done=1;fill(p)}}}
  function fill(p){if(p.dataset.p==='chal')chalPane(p);else if(p.dataset.p==='fav')mapPane(p);else if(p.dataset.p==='log')logPane(p);else galPane(p)}
  function mapPane(p){const nf=P.fav.size;const L=MV==='fav'?[...P.fav]:P.idx;
    p.innerHTML=`<div class="pf-seg"><button type="button" data-m="all" aria-selected="${MV==='all'}">${esc(P.short)}’s places · ${P.idx.length}</button>${nf?`<button type="button" data-m="fav" aria-selected="${MV==='fav'}">♥ Favourites · ${nf}</button>`:''}</div>`
      +(L.length?`<div class="pf-map" role="button" aria-label="Open on the map"><span class="pf-cap">${MV==='fav'?'♥ '+L.length+' favourite'+(L.length>1?'s':''):L.length+' place'+(L.length>1?'s':'')} · open on the map</span></div>`:`<div class="m-empty">Nothing here yet.</div>`);
    p.querySelector('.pf-seg').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===MV)return;MV=b.dataset.m;tk(4);mapPane(p)};
    const box=p.querySelector('.pf-map');if(!box)return;box.onclick=()=>{tk(6);BACKTO={k:P.key};close(true);P.openMap(MV==='fav'?'fav':'all')};
    requestAnimationFrame(async()=>{const w=Math.round(box.clientWidth)||340,h=Math.round(box.clientHeight)||250;const k=P.key+'|'+MV+'|'+w;let c=MAPC.get(k);
      if(!c&&window.mmCompose){try{c=await mmCompose(L.slice(0,260),w,h);if(c)MAPC.set(k,c)}catch(e){}}
      if(c&&box.isConnected){const v=document.createElement('canvas');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);box.insertBefore(v,box.firstChild);box.classList.add('on')}})}
  function chalPane(p){const S=new Set(P.idx);let L=[];try{L=(window.CHL||CHL).filter(c=>c.idx&&c.idx.length)}catch(e){}
    const rows=L.map(c=>{const d=c.idx.filter(i=>S.has(i));return {c,d:d.length,n:c.idx.length,ord:[...d,...c.idx.filter(i=>!S.has(i))]}}).filter(r=>r.d).sort((a,b)=>b.d/b.n-a.d/a.n||b.d-a.d);
    if(!rows.length){p.innerHTML=`<div class="m-empty">${esc(P.short)} hasn’t started any challenges yet.</div>`;return}
    const fin=rows.filter(r=>r.d===r.n).length;
    p.innerHTML=(fin?`<p class="m-logn">${fin} challenge${fin>1?'s':''} finished · ${rows.length} started</p>`:`<p class="m-logn">${rows.length} challenge${rows.length>1?'s':''} started</p>`)+rows.map(r=>{const show=r.ord.slice(0,7),more=r.n-show.length;
      return `<button type="button" class="cc pf-cc${r.d===r.n?' fin':''}" aria-label="${esc(r.c.n)}, ${r.d} of ${r.n} done"><div class="hd"><b>${esc(r.c.n)}</b><span>${r.d} / ${r.n}</span></div><p>${esc(r.c.b||'')}</p><div class="bar"><i style="width:${r.d/r.n*100}%"></i></div><div class="strip">${show.map(i=>`<img alt="" loading="lazy"${S.has(i)?'':' class="pf-g"'} src="${PIC[PL[i][5]]||''}">`).join('')}${more>0?`<em class="pf-more">+${more}</em>`:''}</div></button>`}).join('')}
  function logPane(p){const rows=P.idx.map(i=>({i,t:P.when.get(i)||0})).sort((a,b)=>b.t-a.t);
    if(!rows.length){p.innerHTML='<div class="m-empty">No places yet.</div>';return}
    const month=t=>t?new Date(t).toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'Earlier';
    let h=`<p class="m-logn">${rows.length} place${rows.length===1?'':'s'} picked up${W.out?` in ${esc(CITYNAME)} · ${W.out} elsewhere`:''}</p>`,last=null,opn=false;
    rows.forEach((r,k)=>{const m=month(r.t);if(m!==last){if(opn)h+='</div>';h+=`<h3 class="m-logm">${esc(m)}</h3><div class="m-logg">`;opn=true;last=m}
      h+=`<button type="button" class="m-logc pf-logc${P.fav.has(r.i)?' fav':''}" data-i="${r.i}" aria-label="${esc(PL[r.i][2])}"><img alt="" loading="lazy" src="${PIC[PL[r.i][5]]||''}"></button>`});
    if(opn)h+='</div>';p.innerHTML=h;
    p.onclick=e=>{const c=e.target.closest('.pf-logc');if(!c)return;tk(4);cardOver(PL[+c.dataset.i])}}
  function galPane(p){if(!P.photos.length){p.innerHTML=`<div class="m-empty">${esc(P.short)} hasn’t added any photos yet.</div>`;return}
    p.innerHTML=`<div class="m-gal">${P.photos.map(([i,src])=>`<button type="button" data-i="${i}" aria-label="${esc(PL[i]?PL[i][2]:'')}"><img alt="" src="${/^(data:|https:)/.test(src)?src:(PIC[src]||'')}"></button>`).join('')}</div>`;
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
// copy every Me-tab style (written for #pnl) onto the profile, so the two always match
let CLONED=false;function cloneStyles(){if(CLONED)return;CLONED=true;const out=[];
  const want=/#pnl\b[^,{]*\.(m-hd|m-av|m-city|m-prog|m-has-world|m-rc|m-ring|m-rl|m-rs|m-nx|m-glob|m-world|metabs|cseg|frseg|mepane|m-logn|m-logm|m-logg|m-logc|m-empty|m-gal|cc|hd|bar|strip|in)\b|#pnl\.wood\b|#pnl\s*>\s*\.in\b/;
  const walk=(rules,wrap)=>{for(const r of rules){try{if(r.cssRules&&r.media){walk(r.cssRules,'@media '+r.media.mediaText);continue}
    if(!r.selectorText||!r.selectorText.includes('#pnl'))continue;const parts=r.selectorText.split(',').filter(x=>x.includes('#pnl')&&want.test(x));if(!parts.length)continue;
    const css=parts.map(x=>x.replace(/#pnl\b/g,'#prof')).join(',')+'{'+r.style.cssText+'}';out.push(wrap?wrap+'{'+css+'}':css)}catch(e){}}};
  for(const sh of document.styleSheets){try{walk(sh.cssRules,null)}catch(e){}}
  const st=document.createElement('style');st.id='prof-me-css';document.head.insertBefore(st,document.getElementById('prof-own-css'));for(const r of out){try{st.sheet.insertRule(r,st.sheet.cssRules.length)}catch(e){}}}

// every way into a friend or creator now lands on the profile
window.enterFriend=function(f,view){if(view&&view!=='all'&&view!=='__prof')return origEF(f,view);return open('fr:'+f)||origEF(f,view)};
window.openFriend=function(f){return open('fr:'+f)||origEF(f,'all')};
window.enterCreator=function(id,view){if(view)return origEC(id,view);let k=id;try{if(!CRCFG[k]){for(const x in CRCFG)if((CRCFG[x].lists||[]).includes(id)){k=x;break}}}catch(e){}return open(k)||origEC(id,view)};
// coming back from their map returns to their profile
setInterval(()=>{if(!BACKTO)return;let m=null;try{m=MODE}catch(e){}if(m){BACKTO._seen=1;return}if(!BACKTO._seen)return;const k=BACKTO.k;BACKTO=null;open(k,{keepTab:true})},300);
// the bottom tabs leave the profile
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tabs button')&&document.getElementById('prof'))close()},true);

const st=document.createElement('style');st.id='prof-own-css';st.textContent=`
#prof{position:fixed;inset:0;z-index:8;background:#faf9f6;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0!important}
#prof .pf-in{padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 130px;max-width:640px;margin:0 auto;box-sizing:border-box}
#prof .m-hd{display:flex;align-items:center;gap:12px}
#prof .m-hd h1{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#prof .pf-back{border:0;background:none;color:#1b2535;padding:6px 0;margin:0 -6px 0 -6px;display:grid;place-items:center;cursor:pointer;flex:none}
#prof .m-av{flex:none}#prof .m-av img{width:100%;height:100%;object-fit:cover;display:block}
#prof .m-city,#prof .m-hd .crfol,#prof .m-hd button:last-child{flex:none}
#prof .pf-match b{color:#1b8a4a}
#prof .cc .hd b,#prof .cc .hd span,#prof .cc p,#prof .strip .pf-more{-webkit-text-fill-color:currentColor!important}
#prof .pf-pane[hidden]{display:none!important}
#prof .pf-world{cursor:pointer}
#prof .strip img.pf-g{filter:grayscale(1);opacity:.42}
#prof .strip .pf-more{font:600 17px 'Instrument Sans',Inter,system-ui,sans-serif;font-style:normal;color:#6b7280;margin-left:4px;align-self:center}
#prof .pf-logc .pf-h{position:absolute;top:-2px;right:-1px;font-style:normal;font-size:10px;color:#e0244a;text-shadow:0 0 2px #fff,0 0 2px #fff}
#prof .pf-logc{position:relative}
#prof .m-logc.fav img{filter:drop-shadow(0 1.5px 0 #f1b51c) drop-shadow(0 -1.5px 0 #f1b51c) drop-shadow(1.5px 0 0 #f1b51c) drop-shadow(-1.5px 0 0 #f1b51c) drop-shadow(0 1px 3px rgba(180,120,0,.35))!important}
#prof .pf-fol:empty{display:none}
body.profon #minebar,body.profon #tod,body.profon #ask{display:none!important}
`;document.head.appendChild(st);
})();
