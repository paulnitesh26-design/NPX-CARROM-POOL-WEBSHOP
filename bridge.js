/* NPX shop · Front-end demo. Never submit client totals to a real gateway. */
(() => {
'use strict';
const id = name => document.getElementById(name);
const one = selector => document.querySelector(selector);
const profileKey = 'npx.demo.profile.v1';
const form = id('orderForm');

const items = id('checkoutItems');
const pay = id('previewButton');

const css = document.createElement('style');
css.textContent = `
:root{--npx-edge:#343451;--npx-accent:#ca96ff;--npx-muted:#bdc2da}
html{scroll-padding-top:var(--shop-head,110px)}
#checkoutSection{background:radial-gradient(ellipse at 85% 12%,#33145a66,transparent 52%),#090d1b;padding:32px 0 52px}
#checkoutSection .container{max-width:940px}
#checkoutSection .checkout-title{margin:15px 0 22px}
#checkoutSection .checkout-title h2{font-size:clamp(25px,4vw,40px);line-height:1.2;margin:8px 0}
#checkoutSection .section-label,#checkoutSection em{color:var(--npx-accent)}
#checkoutSection .checkout-panel,.support-card,#shopInfo{background:linear-gradient(140deg,#171b34,#101225 70%);border:1px solid var(--npx-edge);box-shadow:0 16px 45px #02040e55;border-radius:20px;min-width:0}
#checkoutSection h3{font-size:18px;display:flex;align-items:center;gap:10px;margin:0 0 14px}
#checkoutSection h3:before{content:"";width:4px;height:21px;border-radius:5px;background:linear-gradient(#52eaff,#ba41ff)}
#checkoutSection label{font-size:13px;color:#e3e7fc}
#checkoutSection input,.support-card textarea{font-family:inherit;font-size:16px;line-height:1.35;width:100%;min-width:0;background:#080d1d;border:1px solid #3c405e;padding:12px;color:white;border-radius:11px}
#checkoutSection input::placeholder{color:#929ab7;font-size:14px}
#checkoutSection input:focus,.support-card textarea:focus{border-color:#a876ff;outline:2px solid #9c4cff3d}
#orderForm .secure-note,#checkoutSection .payment-note,#couponHint,.helpCopy p,.support-card details,.support-card>p{font-size:13px;line-height:1.55;color:var(--npx-muted)}
#orderForm .secure-note{text-align:left;margin:12px 0 0}
#orderForm button[type=submit],#checkoutSection [hidden]{display:none}
#checkoutSection .checkout-item,.priceRow{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;margin:0;padding:10px 0;color:#e2e6fb}
#checkoutSection .checkout-item strong{white-space:nowrap}
#checkoutSection .checkout-item span{overflow-wrap:anywhere}
#checkoutSection .total-line{padding-top:12px;border-top:1px solid #353b57;margin:8px 0}
#checkoutSection .total-line strong{font-size:25px;overflow-wrap:anywhere}
#checkoutSection .payment-note{background:transparent;text-align:center;margin:0;padding:0}
#paymentStatus{font-size:13px!important;color:var(--npx-muted)!important}
#previewButton{display:flex;align-items:center;justify-content:center;gap:8px;margin:13px 0;padding:16px 8px;font-size:15px;letter-spacing:0;color:white;background:linear-gradient(105deg,#5221d7,#9320ef 55%,#6121dc);box-shadow:inset 0 0 0 1px #ce87ff66,0 5px 20px #7026d83d;border-radius:12px}
.couponBar{display:flex;gap:8px}.couponBar input{text-transform:uppercase}
#couponHint{margin:6px 0 15px}#discountLine{color:#63f1ce;padding-top:0}
.npxBtn{border:1px solid #644ca2;color:#e9daff;background:#2c204d;border-radius:11px;font-family:inherit;font-weight:600;font-size:14px;min-height:44px;padding:8px 14px;cursor:pointer}
.npxLink{background:none;color:#73e8ff;font-size:13px;border:none;cursor:pointer;padding:6px 0;text-decoration:underline;text-underline-offset:3px}
#editCart{margin-left:auto}.helpCopy{border-top:1px solid #384058;padding-top:16px}
#whatsappHelp{display:flex;align-items:center;justify-content:center;gap:9px;background:#54ed9c;color:#06291d;padding:12px 9px;border-radius:12px;font-weight:800;font-size:14px;overflow-wrap:anywhere;min-height:47px}
#whatsappHelp:focus-visible{outline:3px solid white;outline-offset:4px}
.helpCopy select{display:block;background:#131b33;color:white;width:100%;font-size:16px;border:1px solid #455076;padding:12px;border-radius:10px;margin:6px 0 10px}
.helpCopy textarea{resize:vertical;min-height:108px;margin-bottom:8px}
#shopInfo{width:min(92vw,490px);padding:24px;color:white;line-height:1.65;max-height:85dvh}
#shopInfo::backdrop{background:#030513cf;backdrop-filter:blur(5px)}
#shopInfo h2{margin:14px 0 10px;font-size:25px}#shopInfo p{color:#cad0e8;font-size:15px;margin:14px 0}
#shopInfo .npxBtn{float:right}
body:has(#shopInfo[open]){overflow:hidden}
#npxDialog{height:100vh;height:100dvh}
@media(max-width:720px){
 #checkoutSection{padding:20px 0 35px}
 #checkoutSection .checkout-grid{grid-template-columns:minmax(0,1fr);gap:14px}
 #checkoutSection .checkout-panel{padding:18px 15px}
 .site-header .header-actions{gap:5px}.site-header .header-actions button{min-height:39px;font-size:11px}
 .site-header .header-actions #menuToggle{font-size:16px}
 .main-nav.is-open{max-height:65dvh;overflow:auto}
 .cart-drawer{padding:16px 16px max(16px,env(safe-area-inset-bottom))}
 .quantity-controls button{min-width:36px;min-height:36px}
 .support-card summary{padding:4px 0}
}
@media(max-width:480px){
 .site-header .header-actions{width:100%;justify-content:space-between;flex-wrap:nowrap}
 .site-header .header-inner{justify-content:center}
 .site-header .brand-name{display:block}
 .site-header .brand-mark{height:30px;width:37px;font-size:15px}
 .site-header .header-actions button{padding:6px 8px}
}
@media(max-width:355px){.site-header .header-actions button{font-size:10px;padding:5px}.cart-trigger>span{display:none}}
`;
document.head.append(css);
const header = one('.site-header');
function adjustHeader(){document.documentElement.style.setProperty('--shop-head',(header.offsetHeight+8)+'px')}
adjustHeader();
if ('ResizeObserver' in window) new ResizeObserver(adjustHeader).observe(header);

const modal = document.createElement('dialog');
modal.id = 'npxDialog';
document.body.append(modal);
const frame = document.createElement('iframe');
modal.append(frame);
function openPage(url,title) {
 frame.title = title;
 modal.setAttribute('aria-label',title);
 frame.src = url;
 modal.showModal();
}
modal.onclose = () => {frame.removeAttribute('src'); refreshProfile()};
window.addEventListener('message', e => {
 if (!modal.open || e.source !== frame.contentWindow || e.origin !== location.origin) return;
 if (!['shop','wishlist'].includes(e.data)) return;
 modal.close();
 if (e.data === 'wishlist') id('wishlistButton').click();
});
id('profileButton').onclick = () => openPage('account.html?v=4','NPX Account');

one('.checkout-title .section-label').textContent='01  /  CHECKOUT     ·     02  /  PAYMENT';
one('.checkout-title p').textContent='Demo checkout · Use sample details. No payment or order will be sent.';
one('#orderForm h3').textContent='Player details';
one('#orderForm h3').insertAdjacentHTML('afterend',`<button type="button" class="npxLink" id="useProfile" hidden>Use my demo profile</button>
<label for="playerId">Carrom Pool Game ID</label><input id="playerId" maxlength="24" placeholder="e.g. 12345678" autocomplete="off" required>`);
for(const [field,title] of [['customerName','Full name'],['customerPhone','Phone number']]){
 id(field).required=false;
 one('label[for="'+field+'"]').textContent=title+' (optional)';
}
id('customerEmail').placeholder='player@example.com';
form.autocomplete='off';
form.querySelectorAll('input').forEach(input=>{input.autocomplete='off';input.removeAttribute('name')});
one('#orderForm .secure-note').textContent='Use a sample ID. It is not checked against any game account.';
one('#orderForm button[type=submit]').remove();
function profile(){
 try { const p=JSON.parse(localStorage.getItem(profileKey));return p?.active?p:null } catch {return null}
}
let filled=false;
function refreshProfile(){
 const p=profile();
 id('profileButton').textContent=p?'Profile':'Account';
 id('useProfile').hidden=!p;
 if(filled&&!p){form.reset();filled=false}
}
id('useProfile').onclick=()=>{
 const p=profile();if(!p)return refreshProfile();
 id('playerId').value=p.game||'';id('customerName').value=p.name||'';id('customerEmail').value=p.email||'';
 filled=true;id('playerId').focus();
};
refreshProfile();
window.addEventListener('storage',e=>{if(e.key===profileKey)refreshProfile()});
id('playerId').oninput=()=>id('playerId').setCustomValidity('');
items.previousElementSibling.insertAdjacentHTML('beforeend','<button class="npxLink" id="editCart" type="button">Edit cart</button>');
id('editCart').onclick=()=>id('cartButton').click();
items.insertAdjacentHTML('afterend',`
 <label for="coupon">Coupon code</label>
 <div class="couponBar"><input type="text" id="coupon" autocomplete="off" maxlength="20" placeholder="Enter code" aria-describedby="couponHint"><button type="button" class="npxBtn" id="applyCode">Apply</button></div>
 <p role="status" id="couponHint">Try NPX10 for 10% off this demo.</p>
 <div class="priceRow"><span>Subtotal</span><strong id="subtotal"></strong></div>
 <div class="priceRow" id="discountLine" hidden><span>NPX10 · 10% off</span><strong id="discount"></strong></div>`);
one('#checkoutSection .payment-note').innerHTML='<div id="paymentStatus" role="status"></div><button type="button" class="npxLink" id="quickHelp">Checkout help</button>';
id('quickHelp').onclick=()=>id('supportButton').click();
pay.setAttribute('form','orderForm');pay.type='submit';
pay.textContent='Proceed to Payment →';
const format = paise => (paise/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:paise%100?2:0,maximumFractionDigits:2});
function quote(rows,code) {
 const amounts=rows.map(([,label])=>Number(label.replace(/[₹,\s]/g,''))*100);
 const subtotal=amounts.reduce((a,b)=>a+b,0);
 if(!rows.length||!Number.isSafeInteger(subtotal)||amounts.some(x=>!Number.isSafeInteger(x)||x<=0))return null;
 const discount=code.trim().toUpperCase()==='NPX10'?Math.round(subtotal/10):0;
 return {subtotal,discount,total:subtotal-discount};
}
let applied='';
function update(){
 const rows=Array.from(items.querySelectorAll('.checkout-item'),r=>[r.querySelector('span').textContent,r.querySelector('strong').textContent]);
 const bill=quote(rows,applied);
 if(!rows.length){applied='';id('coupon').value='';id('couponHint').textContent='Try NPX10 for 10% off this demo.'}
 pay.disabled=!bill;
 id('coupon').disabled=!!applied||!bill;
 id('applyCode').textContent=applied?'Remove':'Apply';
 id('applyCode').disabled=!bill&&!applied;
 id('discountLine').hidden=!bill?.discount;
 id('subtotal').textContent=bill?format(bill.subtotal):'—';
 id('discount').textContent=bill?'−'+format(bill.discount):'';
 id('checkoutTotal').textContent=bill?format(bill.total):'—';
 id('paymentStatus').textContent=bill?'INR · Preview only. No money will be charged.':rows.length?'Edit your cart and remove items without a price.':'Your cart is empty.';
 return bill && {rows,total:format(bill.total),subtotal:format(bill.subtotal),discount:bill.discount?format(bill.discount):''};
}
id('applyCode').onclick=()=>{
 if(applied){applied='';id('coupon').value='';id('couponHint').textContent='Coupon removed. Try NPX10 for 10% off.'}
 else if(id('coupon').value.trim().toUpperCase()==='NPX10'){
  applied='NPX10';id('coupon').value=applied;id('couponHint').textContent='NPX10 applied · 10% demo discount';
 }else{id('couponHint').textContent='Invalid code. Try NPX10.'}
 update();
};
id('coupon').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();id('applyCode').click()}};
new MutationObserver(update).observe(items,{childList:true});
update();
form.addEventListener('submit',e=>{
 e.preventDefault();e.stopImmediatePropagation();
 const summary=update();
 const game=id('playerId');
 game.setCustomValidity(game.value.trim()?'':'Enter a sample Game ID.');
 if(!summary||!form.reportValidity())return;
 openPage('payment.html?v=4#'+encodeURIComponent(JSON.stringify(summary)),'Payment preview');
},true);

// WhatsApp opens only when selected. Copying never sends a message.
one('.support-card .support-note').outerHTML=`
<details><summary>How do I test a coupon?</summary><p>Enter NPX10 at checkout and choose Apply. The preview total drops by 10%. Choose Remove to undo it.</p></details>
<details><summary>What if a product has no price?</summary><p>Choose Edit cart and remove it. Checkout is available when every item has a price.</p></details>
<details><summary>Where is my account?</summary><p>This demo keeps one profile in this browser. Open Account or Profile to edit it. No Google login or email verification is active.</p></details>
<details><summary>Can I use a real payment method?</summary><p>All payment options are previews. Never share your OTP, password, PIN or card details.</p></details>
<div class="helpCopy"><label for="helpTopic">Prepare a support message</label>
<select id="helpTopic"><option>Checkout</option><option>Coupon</option><option>Profile</option><option>Payment preview</option><option>Cart</option></select>
<label for="helpText">Message</label><textarea rows="4" id="helpText" maxlength="600"></textarea>
<a id="whatsappHelp" href="https://wa.me/919051782026" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17a9.6 9.6 0 1 1 3 3l-5 1 2-4Z"/><path d="M8 7q-2 2 2 6t6 3l1-2-3-1-1 1-3-3 1-1-1-3Z"/></svg>WhatsApp · +91 90517 82026 ↗</a><p>Opens WhatsApp with a draft. Review it before sending. Leave out private details.</p><button id="copyHelp" class="npxBtn" type="button">Copy message</button>
<p role="status" id="copyStatus">Choose WhatsApp or copy your draft.</p></div>`;
const topics=['I need help with checkout.','My coupon did not apply.','I need help with my local profile.','The payment preview is not opening.','My cart is not showing the items I selected.'];
const message=id('helpText');
const wa=id('whatsappHelp');
function updateChat(){
 const text=message.value.trim();
 wa.href='https://wa.me/919051782026'+(text?'?text='+encodeURIComponent(text):'');
}
wa.onclick=updateChat;
function draft(){
 message.value='Hi NPX, '+topics[id('helpTopic').selectedIndex]+' ';
 updateChat();
 id('copyStatus').textContent='Choose WhatsApp or copy your draft.';
}
draft();
id('helpTopic').onchange=draft;
message.addEventListener('input',updateChat);
id('copyHelp').onclick=async()=>{
 if(!message.value.trim()){id('copyStatus').textContent='Enter a message first.';return}
 try{await navigator.clipboard.writeText(message.value);id('copyStatus').textContent='Copied. No message was sent.'}
 catch{message.focus();message.select();id('copyStatus').textContent='Use Copy on the selected text.'}
};
message.oninput=()=>id('copyStatus').textContent='Draft only · Not sent';

const policies={
 terms:['Terms and Conditions','This NPX storefront is a demonstration. The catalogue, cart and checkout let you explore a sample purchase. No purchase agreement, order or delivery is created here.','Prices are displayed in INR. NPX10 is a preview coupon with no cash value. Use sample details only. Never enter a password, OTP or payment credential.'],
 privacy:['Privacy Policy','The shop stores the cart, wishlist and optional demo profile in this browser. The profile includes a display name, email and optional Game ID. Anyone using this browser may access them. Sign out or remove the demo profile on shared devices.','Checkout fields stay on this page. Opening the WhatsApp link shares your draft with WhatsApp via the link. Send it only if you want the shop to receive it. The payment preview receives item names, quantities and prices in its local URL fragment. Copy message writes the draft to your clipboard only when selected.','GitHub Pages serves this site. Fonts may be requested from Google Fonts. These services receive normal web requests. Use Privacy Settings below in the footer to clear local shop data.'],
 refunds:['Refund Policy','This demo does not take money or deliver digital goods. Choosing Continue only previews a payment method. There is no completed payment to refund.','If you see an unexpected charge, check the merchant shown by your payment provider. Do not share a PIN, OTP or card number with anyone.'],
 'privacy-settings':['Privacy Settings','Your cart, wishlist and demo profile are saved on this browser when storage is available. Clearing them here also reloads the shop and discards unfinished drafts.']
};
one('a[href="#privacy"]').insertAdjacentHTML('afterend','<a href="#refunds">Refund Policy</a>');
const info=document.createElement('dialog');
info.id='shopInfo';info.setAttribute('aria-labelledby','policyName');
document.body.append(info);
function policyPage(){
 const key=location.hash.slice(1);
 if(!Object.hasOwn(policies,key)){if(info.open)info.close();return}
 const [title,...paragraphs]=policies[key];
 info.innerHTML='<button class="npxBtn" type="button">Close</button><span class="section-label">NPX · DEMO SHOP</span><h2 id="policyName"></h2>';
 info.querySelector('button').onclick=()=>info.close();
 id('policyName').textContent=title;
 for(const p of paragraphs){const node=document.createElement('p');node.textContent=p;info.append(node)}
 if(key==='privacy-settings'){
  const clear=document.createElement('button');clear.className='npxBtn';clear.textContent='Clear local shop data';
  clear.onclick=()=>{
   if(!confirm('Remove the cart, wishlist and demo profile from this browser?'))return;
   try{for(const k of [profileKey,'npx-carrom-shop-cart-v2','npx-carrom-shop-wishlist-v1'])localStorage.removeItem(k)}
   catch{clear.textContent='Storage unavailable';return}
   history.replaceState(null,'',location.pathname+location.search);location.reload();
  };
  info.append(clear);
 }
 if(!info.open)info.showModal();
}
info.onclose=()=>{if(Object.hasOwn(policies,location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)};
window.addEventListener('hashchange',policyPage);
policyPage();
})();
