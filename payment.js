const details=document.querySelector('.details p'), button=document.querySelector('#continueBtn');
const style=document.createElement('style');
style.textContent='.method{min-height:48px}.method input:focus-visible{outline:2px solid cyan;outline-offset:3px}.details{line-height:1.5}.product strong{overflow-wrap:anywhere}.brandbar a{display:block}';
document.head.append(style);
let order;
try { order=JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch {}
if(order?.rows?.length && Array.isArray(order.rows)){
 document.querySelector('.product p').textContent=order.rows.map(row=>row.join('  ·  ')).join('\n');
 document.querySelector('#productPrice').textContent=order.total;
 if(order.rows.length===1){const [name,price]=order.rows[0];document.querySelector('#productName').textContent=String(name).replace(/ × [0-9]+$/, '');document.querySelector('.product p').textContent='Quantity '+ String(name).split(' × ').pop()+' · INR';}
 if(order.discount){
  const detail=document.createElement('p');
  detail.textContent='Subtotal '+order.subtotal+'  ·  NPX10 −'+order.discount;
  detail.style.color='#61f3ce';
  document.querySelector('#productPrice').before(detail);
 }
 const form=document.querySelector('#paymentForm');
 function update(){
  delete button.dataset.done;
  document.querySelectorAll('.method').forEach(el=>el.classList.toggle('selected',el.querySelector('input').checked));
  details.textContent=form.elements.method.value+' selected. Preview this method below. No money will be charged.';
  button.textContent='Preview '+order.total+' →';
 }
 form.onchange=update;
 update();
 button.onclick=()=>{
  if(button.dataset.done) return document.querySelector("nav a").click();
  details.textContent='Preview complete · '+form.elements.method.value+' · '+order.total+'. No payment or order was sent.';
  button.textContent='Back to checkout';
  button.dataset.done="yes";
 };
 } else {
 button.textContent='Back to shop';
 button.onclick=()=>document.querySelector('nav a').click();
 details.textContent='Open your cart and choose checkout for a payment preview.';
}
if(window.parent!==window){
 const leave=action=>parent.postMessage(action,location.protocol==='file:'?'*':location.origin);
 document.querySelectorAll('a[href^="index.html"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  leave(a.hash==='#wishlist'?'wishlist':'shop');
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')leave('shop')});
}
