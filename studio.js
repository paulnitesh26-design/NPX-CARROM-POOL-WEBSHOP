/* NPX interface · No third-party scripts, view history or push permissions. */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const tr=s=>window.NPXlang?.t(s)||s;
const attr=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors={Featured:'#a58aff',Striker:'#52e2ff',Pucks:'#ff9472',Cosmetics:'#ff82cb',Gems:'#50f2c8',Coins:'#ffd16b'};
function emblem(p){
 const drawings={
 Featured:'<path d="M19 25h58v15c-10 1-10 15 0 16v15H19V56c10-1 10-15 0-16Z"/><path d="m48 31 5 12 13 1-10 9 3 12-11-7-11 7 3-12-10-9 13-1Z" fill="currentColor"/>',
 Striker:'<circle cx="48" cy="48" r="31"/><circle cx="48" cy="48" r="24"/><path d="m53 28-19 23h12l-3 17 19-24H50Z" fill="currentColor"/>',
 Pucks:'<ellipse cx="48" cy="55" rx="31" ry="17"/><path d="M17 55V42m62 13V42" /><ellipse cx="48" cy="42" rx="31" ry="17" fill="#111932"/><ellipse cx="48" cy="42" rx="20" ry="10"/>',
 Cosmetics:'<path d="M42 15Q44 46 71 49Q44 51 42 82Q39 52 12 49Q39 46 42 15Z" fill="currentColor"/><path d="M72 12v22m-11-11h22M69 64v14m-7-7h14"/>',
 Gems:'<path d="M14 39 30 20H66L82 39 48 77Z M14 39H82M30 20l5 19 13 38 13-38 5-19M35 39l13-19 13 19"/>',
 Coins:'<circle cx="48" cy="48" r="32"/><circle cx="48" cy="48" r="25"/><path d="m48 30 5 12 13 1-10 9 3 12-11-7-11 7 3-12-10-9 13-1Z" fill="currentColor"/>'};
 return '<svg class="sku-symbol" aria-hidden="true" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+drawings[p.category]+'</svg>';
}
function start(){
 const store=window.npxStore;
 if(!store)return;
 const products=new Map(store.products.map(p=>[p.id,p]));
 const dialog=$('#studioDialog'),bell=$('#npxBell'),top=$('#toTop');
 let quantity=1,current=null;
 const updates=[
  ['coupon10','10% off with NPX10','Apply this demo coupon at checkout.','Copy code','coupon'],
  ['studio1','New shopping tools','Open a product to share it or buy it directly.','Explore collection','featured'],
  ['support1','Need help?','Choose a topic and prepare a WhatsApp message.','Open help','support']
 ];
 const seenKey='npx.updates.read.1';
 let read=[];
 try{const v=JSON.parse(localStorage.getItem(seenKey));if(Array.isArray(v))read=v}catch{}
 function badge(){
  const n=updates.filter(([key])=>!read.includes(key)).length;
  bell.querySelector('b').hidden=n===0;bell.querySelector('b').textContent=n||'';
  bell.setAttribute('aria-label',tr('Notifications')+(n?' ('+n+')':''));
 }
 badge();
 function decorate(){
  document.querySelectorAll('.product-card:not([data-painted])').forEach(card=>{
   const p=products.get(card.dataset.sku);if(!p)return;
   card.dataset.painted='true';card.style.setProperty('--tone',colors[p.category]);
   const empty=card.querySelector('.image-placeholder');
   if(empty)empty.outerHTML=emblem(p);
   const details=card.querySelector('.product-detail');
   if(p.detail==='Striker collection'||p.detail==='Puck collection')details.textContent='View details';
  });
 }
 decorate();
 new MutationObserver(decorate).observe($('#wishlistProducts'),{childList:true});
 const closeBtn='<button type="button" class="studio-x" aria-label="Close" data-close>×</button>';
 function show(markup){
  dialog.innerHTML=closeBtn+markup;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[data-close]').focus({preventScroll:true});
 }
 function close(){
  if(dialog.open)dialog.close();
  if(location.hash.startsWith('#product/'))history.replaceState(null,'',location.pathname+location.search);
  current=null;
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 const link=p=>{const u=new URL(location.protocol==='file:'?'https://paulnitesh26-design.github.io/NPX-CARROM-POOL-WEBSHOP/':location.href);u.search='';u.hash='product/'+encodeURIComponent(p.id);return u.href};
 async function copy(value){
  try{await navigator.clipboard.writeText(value);store.toast(tr('Copied'));const hint=$('#studioStatus');if(hint)hint.textContent=tr('Copied')}
  catch{window.prompt(tr('Select and copy'),value)}
 }
 async function share(p){
  const url=link(p);
  if(navigator.share){
   try{await navigator.share({title:'NPX · '+p.name,text:p.name,url});return}
   catch(e){if(e.name==='AbortError')return}
  }
  await copy(url);
 }
 function openDetails(p,qty=1){
  if(!p)return;
  current=p;quantity=qty;
  const priced=p.price>0;
  const visual=p.image?'<img src="'+attr(p.image)+'" alt="">':emblem(p);
  dialog.style.setProperty('--tone',colors[p.category]);
  show(`<div class="studio-visual">${visual}<span>${attr(p.category)}</span></div>
   <div class="studio-body"><small>NPX / ${attr(p.id.toUpperCase())}</small>
   <h2 id="studioTitle">${attr(p.name)}</h2>
   <p>${attr(p.amount||p.detail)}</p>
   <div class="studio-line"><strong id="skuAmount">${priced?money(p.price*quantity):'Price to be set'}</strong>
   ${priced?`<div class="sku-count"><button data-step="-1" aria-label="Decrease quantity">−</button><output>${quantity}</output><button data-step="1" aria-label="Increase quantity">+</button></div>`:''}</div>
   ${priced?`<div class="studio-buttons"><button data-savecart>Add to cart</button><button data-check class="studio-primary">Buy now</button></div>`:''}
   <div class="studio-links"><button data-fav></button><button data-share>Share</button><button data-link>Copy link</button></div>
   <div id="studioStatus" role="status">${priced?'Demo checkout · No payment is collected':'Not available for checkout yet.'}</div></div>`);
  syncDetails();
 }
 function syncDetails(){
  const fav=$('[data-fav]'),saved=store.saved(current.id);
  fav.textContent=saved?'♥ Saved':'♡ Save';
  fav.setAttribute('aria-pressed',String(saved));
  if(!dialog.querySelector('output'))return;
  dialog.querySelector('output').textContent=quantity;
  $('#skuAmount').textContent=money(current.price*quantity);
  dialog.querySelectorAll('[data-step]').forEach(b=>b.disabled=quantity+Number(b.dataset.step)<1||quantity+Number(b.dataset.step)>99);
 }
 bell.onclick=()=>{
  current=null;dialog.style.setProperty('--tone','#64e7ff');
  show(`<div class="studio-body npx-feed"><small>NPX / SHOP</small><h2 id="studioTitle">Notifications</h2>
  ${updates.map(([key,title,body,label,action])=>`<section class="${read.includes(key)?'':'fresh'}"><h3>${title}</h3><p>${body}</p><button data-action="${action}">${label}</button></section>`).join('')}
  <div id="studioStatus" role="status"></div></div>`);
  read=updates.map(x=>x[0]);try{localStorage.setItem(seenKey,JSON.stringify(read))}catch{}badge();
 };
 dialog.onclick=e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('close' in d)return close();
  if(d.action==='coupon')return copy('NPX10');
  if(d.action==='featured'){close();if($('#productSearch').value)$('#clearSearch').click();location.hash='featured';$('#featured').scrollIntoView();return}
  if(d.action==='support'){close();$('#supportButton').click();return}
  if(!current)return;
  const p=current;
  if(d.step){quantity=Math.max(1,Math.min(99,quantity+Number(d.step)));syncDetails()}
  if('fav' in d){store.toggleWishlist(p.id);syncDetails()}
  if('share' in d)share(p);
  if('link' in d)copy(link(p));
  if('check' in d){close();store.buy(p.id,quantity)}
  if('savecart' in d){close();store.add(p.id,quantity)}
 };
 document.addEventListener('click',e=>{
  if(e.target.closest('#copyCoupon'))return copy('NPX10');
  const card=e.target.closest('.product-card');if(!card)return;
  if(e.target.closest('[data-add],[data-wishlist]'))return;
  const p=products.get(card.dataset.sku);if(!p)return;
  if(e.target.closest('[data-buy]'))return store.buy(p.id);
  openDetails(p);
 });
 $('#editCart').onclick=()=>{const q=store.quick();if(q)openDetails(q,q.quantity);else $('#cartButton').click()};
 const deep=()=>{
  if(!location.hash.startsWith('#product/')){if(current)close();return}
  const p=products.get(location.hash.slice(9));if(p)openDetails(p);else store.toast(tr('Product unavailable'));
 };
 window.addEventListener('hashchange',deep);deep();
 const position=()=>{top.hidden=scrollY<480};
 position();window.addEventListener('scroll',position,{passive:true});
 top.onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('.brand').focus({preventScroll:true})};
 const intro=$('.npx-intro');if(intro)setTimeout(()=>intro.remove(),1500);
 window.NPXlang?.init();
 window.addEventListener('npx-locale',()=>{
  badge();
  if($('#productSearch').value)$('#productSearch').dispatchEvent(new Event('input'));
 });
 document.querySelectorAll('.main-nav a,.category-scroll a,.primary-link,.footer-column a').forEach(a=>{
  if(['#striker','#featured','#pucks','#cosmetics','#gems','#coins'].includes(a.hash))
   a.addEventListener('click',()=>{if($('#productSearch').value)$('#clearSearch').click()});
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
