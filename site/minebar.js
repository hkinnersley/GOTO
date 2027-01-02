/* 2 Jan 2027: "Mine" on the main map.
   - Map in Me now opens the main map with Mine selected, with a back arrow (top left) to return to Me.
   - Whenever Mine is selected, a Favourites switch (top right) shows only the places you've loved. */
(function boot(){
if(typeof window.__setVM!=='function'){boot.n=(boot.n||0)+1;if(boot.n<100)setTimeout(boot,200);return}
const $=id=>document.getElementById(id);
let back=null;   // the view to return to when you go back to Me
const bar=document.createElement('div');bar.id='minebar';bar.hidden=true;
bar.innerHTML='<button type="button" class="mb-back" aria-label="Back to Me" hidden><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
 +'<button type="button" class="mb-fav" role="switch" aria-checked="false"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-7.6-10.3A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.6 2.5c0 5.7-7.6 10.3-7.6 10.3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Favourites</span><i></i></button>';
document.body.appendChild(bar);
const bb=bar.querySelector('.mb-back'),fb=bar.querySelector('.mb-fav');
const tk=p=>{try{tick(p)}catch(e){}};
function setFav(on){window.__MINEFAV=!!on;fb.setAttribute('aria-checked',String(!!on));fb.classList.toggle('on',!!on);try{req()}catch(e){}}
fb.onclick=e=>{e.stopPropagation();tk(6);setFav(!window.__MINEFAV)};
bb.onclick=e=>{e.stopPropagation();tk(6);const to=back;back=null;setFav(false);if(to)window.__setVM(to);sync();const me=$('tChal');if(me)me.click()};
function sync(){let mode=false;try{mode=!!MODE}catch(e){}
  const pnl=$('pnl'),open=(pnl&&!pnl.hidden)||document.body.classList.contains('pnl');
  const mine=window.__getVM()==='mine';
  if(!mine){if(window.__MINEFAV)setFav(false);back=null}
  bar.hidden=!mine||open||mode||!!$('gglobe');bb.hidden=!back}
setInterval(sync,300);
// Me → Map: straight to the main map with Mine on
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pnl button[data-t="fav"]');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();tk(6);
  const cur=window.__getVM();back=cur==='mine'?(back||'now'):cur;setFav(false);
  const ex=$('tExplore');if(ex)ex.click();setTimeout(()=>{window.__setVM('mine');sync()},60)},true);
const st=document.createElement('style');st.textContent=`
#minebar{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 72px);z-index:6;display:flex;align-items:center;pointer-events:none}
#minebar[hidden]{display:none}
#minebar button{pointer-events:auto;border:0;background:#fffdf9;color:#1b2535;box-shadow:0 2px 10px rgba(20,25,35,.16);cursor:pointer;-webkit-tap-highlight-color:transparent}
#minebar .mb-back{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;padding:0}
#minebar .mb-back[hidden]{display:none}
#minebar .mb-fav{margin-left:auto;display:flex;align-items:center;gap:7px;height:40px;padding:0 8px 0 13px;border-radius:99px;font:600 14px/1 Inter,system-ui,sans-serif}
#minebar .mb-fav svg{fill:none;color:#8a909c}
#minebar .mb-fav i{width:34px;height:20px;border-radius:10px;background:#d9d6cf;position:relative;transition:background .2s}
#minebar .mb-fav i::after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .2s}
#minebar .mb-fav.on svg{color:#e0244a;fill:#e0244a}
#minebar .mb-fav.on i{background:#e0244a}#minebar .mb-fav.on i::after{transform:translateX(14px)}
`;document.head.appendChild(st);
})();
