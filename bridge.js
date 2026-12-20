(() => {
 const byId = id => document.getElementById(id);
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
 modal.onclose = () => frame.removeAttribute('src');
 window.addEventListener('message', e => {
   if (!modal.open || e.source !== frame.contentWindow || e.origin !== location.origin) return;
   if (!['shop','wishlist'].includes(e.data)) return;
   modal.close();
   if (e.data === 'wishlist') byId('wishlistButton').click();
 });
 byId('profileButton').onclick = () => openPage('account.html','NPX Account');
 function payment() {
   const rows = Array.from(document.querySelectorAll('#checkoutItems .checkout-item'), row =>
     [row.querySelector('span').textContent,row.querySelector('strong').textContent]);
   if (!rows.length || rows.some(([,amount])=> !/[1-9]/.test(amount))) {
     byId('paymentStatus').textContent = rows.length ? 'Remove items without a price before previewing payment.' : 'Your cart is empty.';
     return;
   }
   const summary = {rows,total:byId('checkoutTotal').textContent};
   openPage('payment.html#'+encodeURIComponent(JSON.stringify(summary)),'Payment preview');
 }
 byId('previewButton').onclick = payment;
 byId('orderForm').addEventListener('submit',e=>{e.preventDefault();payment()});
})();
