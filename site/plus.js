/* 1 Jan 2027: the + menu also shows the places closest to you, so you can tick one straight away. */
(()=>{
const css=`#addch .box{box-sizing:border-box;max-width:100vw}
#addch .pn{margin:2px 0 10px;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box}
#addch .pn-h{display:flex;gap:8px;min-width:0;align-items:baseline;justify-content:space-between;margin:0 4px 6px;font:600 14px/1.2 Inter,system-ui,sans-serif;color:#1b2535}
#addch .pn-h small{font-weight:500;color:#6b7280}
#addch .pn-all{border:0;background:none;color:#1b2535;font:600 13px Inter,system-ui,sans-serif;text-decoration:underline;padding:4px;cursor:pointer}
#addch .pn-row{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#addch .pn-row::-webkit-scrollbar{display:none}
#addch .pn-i{flex:none;width:74px;border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;position:relative}
#addch .pn-i img{width:56px;height:56px;object-fit:contain;filter:grayscale(1) brightness(1.08) opacity(.75);transition:filter .2s}
#addch .pn-i.on img{filter:none}
#addch .pn-i span{width:74px;font:500 11.5px/1.2 Inter,system-ui,sans-serif;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
#addch .pn-i small{font:400 10.5px/1 Inter,system-ui,sans-serif;color:#9aa0aa}
#addch .pn-i b{position:absolute;top:-2px;right:4px;width:22px;height:22px;border-radius:50%;background:#fff;border:1.8px solid #b9bcc2;color:transparent;display:flex;align-items:center;justify-content:center;font-size:12px;box-sizing:border-box}
#addch .pn-i b::after{content:'';position:absolute;inset:-10px}
#addch .pn-i.on b{background:#1b2535;border-color:#1b2535;color:#fff}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function near(n){try{const live=typeof GEO!=='undefined'&&GEO.state==='live';const c=live?ME:F;
  const skip=i=>{const q=PL[i],nm=q[2],g=(CHD.cg||{})[nm];if(g==='house'||g==='home'||g==='stay')return true;if(window.HUNT&&HUNT.has(nm))return true;if(window.__CB&&__CB.isLandmark&&__CB.isLandmark(i))return true;return false};
  const L=[];for(let i=0;i<PL.length;i++){const q=PL[i];if(!q||q.gh||!PIC[q[5]]||skip(i))continue;L.push([Math.hypot(q[0]-c[0],q[1]-c[1]),i])}L.sort((a,b)=>a[0]-b[0]);return {live,L:L.slice(0,n)}}catch(e){return {live:false,L:[]}}}
const been=n=>{const z=SAVE[n];return !!(z&&z.s==='done')};
const dist=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km';
function paint(){const ch=document.getElementById('addch');if(!ch||ch.hidden)return;const box=ch.querySelector('.box');if(!box)return;let w=box.querySelector('.pn');
  if(!w){w=document.createElement('div');w.className='pn';const g=box.querySelector('.grab');g?g.after(w):box.prepend(w)}
  const {live,L}=near(10);if(!L.length){w.remove();return}
  w.innerHTML=`<div class="pn-h"><span>${live?'Near you':'Near here'} <small>· tick the ones you’ve been to</small></span><button type="button" class="pn-all">See all</button></div><div class="pn-row">${L.map(([d,i])=>{const q=PL[i];return `<button type="button" class="pn-i${been(q[2])?' on':''}" data-i="${i}" aria-pressed="${been(q[2])}" aria-label="${esc(q[2])}"><img alt="" src="${PIC[q[5]]}"><b>✓</b><span>${esc(q[2])}</span><small>${dist(d)}</small></button>`}).join('')}</div>`}
document.addEventListener('click',e=>{const ch=document.getElementById('addch');if(!ch)return;
  const it=e.target.closest&&e.target.closest('#addch .pn-i');
  if(it){e.stopImmediatePropagation();e.preventDefault();const q=PL[+it.dataset.i];if(!q)return;
    if(!e.target.closest('b')){ch.hidden=true;(window.__SHOWN=window.__SHOWN||new Set()).add(q[2]);try{const z=Math.max(16.4,Math.log2(sc()*97446));tween([q[0],q[1]],rAtZoom(z),1,600)}catch(_){}setTimeout(()=>{try{(window.__appCard||card)(q)}catch(_){}try{req()}catch(_){}},650);return}
    const on=!been(q[2]);try{setState(q[2],on?'done':null)}catch(_){}
    it.classList.toggle('on',on);it.setAttribute('aria-pressed',on);try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}try{req()}catch(_){}return}
  const all=e.target.closest&&e.target.closest('#addch .pn-all');
  if(all){e.stopImmediatePropagation();e.preventDefault();const b=ch.querySelector('button.op[data-a=near]');if(b)b.click();return}},true);
// fill the row each time the + menu opens
const ch0=()=>document.getElementById('addch');let seen=false;
new MutationObserver(()=>{const ch=ch0();if(!ch)return;const open=!ch.hidden;if(open&&!seen)paint();seen=open}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['hidden']});
})();
