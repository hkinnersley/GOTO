/* 2 Jan 2027: "Here again". Once you've been somewhere, tap Here again each time you go back.
   The tick shows how many times you've been: 2 bronze, 3 silver, 4 or more gold.
   Repeat visits are saved with the place (SAVE[name].v = list of dates), so they sync with your account. */
(()=>{
if(typeof SAVE==='undefined'||typeof cardX!=='function')return;
const MED=v=>v>=4?'gold':v===3?'silver':v===2?'bronze':'';
const say=(t,undo)=>{let el=document.getElementById('agtoast');if(!el){el=document.createElement('div');el.id='agtoast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;if(undo){const u=document.createElement('button');u.type='button';u.textContent='Undo';u.onclick=e=>{e.stopPropagation();el.classList.remove('on');undo()};el.appendChild(u)}el.classList.toggle('act',!!undo);el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),undo?4000:2400)};
const NAME={bronze:'Bronze',silver:'Silver',gold:'Gold'};
const td=()=>{try{return today()}catch(e){return new Date().toISOString().slice(0,10)}};
function visits(n){const o=SAVE[n];if(!o||o.s!=='done')return 0;return 1+((o.v||[]).length)}
window.gotoVisits=visits;
const ord=k=>k+(k%100>10&&k%100<14?'th':['th','st','nd','rd'][k%10]||'th');

function again(n,btn){const o=SAVE[n];if(!o||o.s!=='done')return;const v=(o.v||[]).slice(),t=td();
  v.push(t);SAVE[n]={...o,v};const k=v.length+1,m=MED(k),was=MED(k-1);
  try{tick(m!==was?[10,30,14]:12)}catch(e){}persist();refresh();
  say(m!==was&&m?NAME[m]+' · your '+ord(k)+' visit':'Your '+ord(k)+' visit',()=>{const z=SAVE[n];if(!z||!z.v||!z.v.length)return;const w=z.v.slice();w.pop();SAVE[n]={...z,v:w};try{tick(6)}catch(e){}persist();refresh()});
  if(m!==was){setTimeout(()=>{const b=document.querySelector('#card .sw4 .opt.been');if(b){b.classList.add('vpop');try{typeof confetti==='function'&&confetti(b,m==='gold'?26:14)}catch(e){}}},40)}}

// unticking "Been" wipes the repeat visits too
const _ss=setState;setState=function(n,s){const r=_ss.apply(this,arguments);if(s!=='done'&&SAVE[n]&&SAVE[n].v){const o={...SAVE[n]};delete o.v;SAVE[n]=o;persist()}return r};

const AIC='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" stroke-width="2" stroke-linecap="round"/><path d="M19.6 3.8v3.6H16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8.6v3.6l2.4 1.6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const _cx=cardX;cardX=function(){const r=_cx.apply(this,arguments);try{
  const q=CARDQ;const C=$('card');if(!q||q.st||C.hidden)return r;const n=q[2],sw=C.querySelector('.sw4');if(!sw)return r;
  sw.querySelectorAll('.opt.again').forEach(e=>e.remove());
  const be=sw.querySelector('.opt.been');if(!be)return r;be.classList.remove('bronze','silver','gold');be.querySelectorAll('.vn').forEach(e=>e.remove());
  const k=visits(n);if(!k||C.classList.contains('hunt')||(CHD.kind&&CHD.kind[n]==='ev'))return r;
  const m=MED(k);if(m){be.classList.add(m);const b=document.createElement('span');b.className='vn';b.textContent=k;be.appendChild(b);be.setAttribute('aria-label','Been '+k+' times')}
  const on=false;
  const a=document.createElement('button');a.type='button';a.className='opt again'+(on?' on':'');a.setAttribute('aria-pressed',on);
  a.innerHTML='<span class="ic">'+AIC+'</span><span class="lb">'+(on?'Here today':'Here again')+'</span>';
  a.onclick=e=>{e.stopPropagation();again(n,a)};be.after(a);
}catch(e){}return r};

// Log: the same little number on icons you've been to more than once
function logBadges(){const rows=window.__LOGROWS||[];document.querySelectorAll('#pnl .m-logc').forEach(c=>{if(c.querySelector('.vn'))return;const r=rows[+c.dataset.l];if(!r)return;const k=visits(r.n),m=MED(k);if(!m)return;const b=document.createElement('span');b.className='vn '+m;b.textContent=k;c.appendChild(b)})}
new MutationObserver(()=>{if(document.querySelector('#pnl .m-logc:not([data-vn])')){document.querySelectorAll('#pnl .m-logc').forEach(c=>c.dataset.vn=1);logBadges()}}).observe(document.body,{childList:true,subtree:true});

const st=document.createElement('style');st.textContent=`
#card .sw4 .opt.been{position:relative}
#card .sw4 .opt .vn,#pnl .m-logc .vn{position:absolute;top:2px;left:50%;margin-left:6px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;font:800 11.5px/18px Inter,system-ui,sans-serif;color:#fff;text-align:center;box-shadow:0 0 0 2px var(--paper,#fbf8f1);z-index:2;pointer-events:none}
html body #card .sw4 .opt.been.bronze .ic.pen .pi{stroke:#b87333!important}html body #card .sw4 .opt.been.silver .ic.pen .pi{stroke:#9aa4ae!important}html body #card .sw4 .opt.been.gold .ic.pen .pi{stroke:#dcaa14!important}
#card .sw4 .opt.been.bronze svg circle{fill:#b87333;stroke:#b87333}#card .sw4 .opt.been.silver svg circle{fill:#9aa4ae;stroke:#9aa4ae}#card .sw4 .opt.been.gold svg circle{fill:#dcaa14;stroke:#dcaa14}
#card .sw4 .opt.bronze .vn,#pnl .m-logc .vn.bronze{background:linear-gradient(135deg,#d6955a,#95561f)}
#card .sw4 .opt.silver .vn,#pnl .m-logc .vn.silver{background:linear-gradient(135deg,#c9d0d7,#7f8a95)}
#card .sw4 .opt.gold .vn,#pnl .m-logc .vn.gold{background:linear-gradient(135deg,#f5d055,#c08e08)}
#agtoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 86px);transform:translate(-50%,-8px);background:#1b2535;color:#fff;font:600 15px/1 Inter,system-ui,sans-serif;padding:12px 18px;border-radius:99px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:70;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.2)}#agtoast.on{opacity:1;transform:translate(-50%,0)}#agtoast.act.on{pointer-events:auto}#agtoast button{margin-left:14px;border:0;background:none;color:#f3cd4a;font:700 15px/1 Inter,system-ui,sans-serif;padding:0;cursor:pointer}
#card .sw4 .opt.again svg{stroke:#a7acb5;fill:none}#card .sw4 .opt.again.on svg{stroke:#1b2535}
#card .sw4 .opt.been.vpop .ic{animation:vpop .5s cubic-bezier(.3,1.6,.5,1)}@keyframes vpop{0%{transform:scale(.6)}100%{transform:scale(1)}}
#pnl .m-logc{position:relative;overflow:visible}#pnl .m-logc .vn{top:-3px;left:auto;right:-3px;margin:0;min-width:15px;height:15px;font-size:10px;line-height:15px;padding:0 3px}
`;document.head.appendChild(st);
})();
