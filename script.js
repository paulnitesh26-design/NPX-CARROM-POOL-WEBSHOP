/* NPX- CARROM POOL WEBSHOP
   Catalogue, responsive navigation, cart and demo checkout.
   Real payments are deliberately not enabled in this front-end build.
*/
"use strict";

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const money = value => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(value);

  // Product image paths are intentionally blank until your own images are added.
  // Put images in assets/<category>/ and enter the matching path below.
  const PRODUCTS = [
    {id:"season-pass",name:"Season Pass",category:"Featured",price:110,image:"",detail:"Season pass rewards"},
    {id:"master-chest",name:"Master Chest",category:"Featured",price:144,image:"",detail:"Coins + gems + chest"},
    {id:"supreme-chest",name:"Supreme Chest",category:"Featured",price:159,image:"",detail:"Premium chest rewards"},
    {id:"collectors-bundle",name:"Collectors Bundle",category:"Featured",price:219,image:"",detail:"Collector rewards"},
    {id:"grand-master-chest",name:"Grand Master Chest",category:"Featured",price:219,image:"",detail:"Grand master rewards"},
    {id:"domination-bundle",name:"Domination Bundle",category:"Featured",price:179,image:"",detail:"Sticker + trail + emoji"},
    ...Array.from({length:20},(_,i)=>({id:`striker-${i+1}`,name:`Striker ${String(i+1).padStart(2,"0")}`,category:"Striker",price:179,image:"",detail:"Striker collection"})),
    ...Array.from({length:15},(_,i)=>({id:`puck-${i+1}`,name:`Puck ${String(i+1).padStart(2,"0")}`,category:"Pucks",price:72,image:"",detail:"Puck collection"})),
    ...Array.from({length:6},(_,i)=>({id:`cosmetic-${i+1}`,name:i===0?"Emoji 01":i===1?"Trail 01":`Cosmetic ${String(i+1).padStart(2,"0")}`,category:"Cosmetics",price:i===0?19:i===1?108:null,image:"",detail:"Emoji / trail / sticker"})),
    ...[
      ["Bunch of Gems","220 Gems",72],["Pile of Gems","570 Gems",179],
      ["Bag of Gems","1,210 Gems",359],["Locker of Gems","2,750 Gems",719],
      ["Vault of Gems","8,800 Gems",1799],["Ton of Gems","22,000 Gems",3599]
    ].map(([name,amount,price],i)=>({id:`gem-${i+1}`,name,amount,category:"Gems",price,image:"",detail:amount})),
    ...[
      ["Bunch of Coins","22,000 Coins",72],["Pile of Coins","60,500 Coins",179],
      ["Bag of Coins","126.5K Coins",359],["Locker of Coins","286K Coins",719],
      ["Vault of Coins","880K Coins",1799],["Ton of Coins","2.2M Coins",3599]
    ].map(([name,amount,price],i)=>({id:`coin-${i+1}`,name,amount,category:"Coins",price,image:"",detail:amount}))
  ];

  const TARGETS = {
    Featured:"#featuredProducts", Striker:"#strikerProducts", Pucks:"#puckProducts",
    Cosmetics:"#cosmeticProducts", Gems:"#gemProducts", Coins:"#coinProducts"
  };
  const STORAGE_KEY = "npx-carrom-shop-cart-v2";
  const WISHLIST_KEY = "npx-carrom-shop-wishlist-v1";
  let quickItem = null;
  let cart = loadCart();
  let wishlist = loadWishlist();
  let searchQuery = "";

  function loadWishlist() {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(id => typeof id === "string" && PRODUCTS.some(p => p.id === id)) : [];
    } catch { return []; }
  }
  function saveWishlist() {
    try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); } catch { /* session-only fallback */ }
  }

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter(item => item && typeof item.id === "string" &&
        Number.isInteger(item.quantity) && item.quantity > 0 &&
        PRODUCTS.some(product => product.id === item.id));
    } catch { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* session-only fallback */ }
  }
  function productImage(product) {
    if (!product.image) return `<div class="image-placeholder"><span class="placeholder-symbol">✦</span><small>YOUR PRODUCT IMAGE<br>WILL APPEAR HERE</small></div>`;
    return `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">`;
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function card(product) {
    const price = Number.isFinite(product.price) ? money(product.price) : "Price to be set";
    const detail = product.amount || product.detail || "";
    const available = Number.isFinite(product.price) && product.price > 0;
    return `<article class="product-card" data-sku="${product.id}">
      <div class="product-media">${productImage(product)}<span class="product-tag">${escapeHTML(product.category)}</span></div>
      <button class="wishlist-toggle ${wishlist.includes(product.id)?"is-saved":""}" type="button" data-wishlist="${escapeHTML(product.id)}" aria-label="${wishlist.includes(product.id)?"Remove from":"Add to"} wishlist" aria-pressed="${wishlist.includes(product.id)}">${wishlist.includes(product.id)?"♥":"♡"}</button>
      <div class="product-info"><span class="product-category">${escapeHTML(product.category)}</span>
      <h3><button class="sku-title" type="button" data-details="${product.id}" aria-haspopup="dialog">${escapeHTML(product.name)}</button></h3><p class="product-detail">${escapeHTML(detail)}</p>
      <div class="product-footer"><strong class="product-price">${price}</strong>
      <div class="sku-actions">${available ? `<button type="button" data-buy="${product.id}">Buy now</button><button class="add-to-cart-btn" type="button" data-add="${product.id}" aria-label="Add to cart" title="Add to cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h3l3 12h11l3-8h-4M10 6h6M13 3v6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg></button>` : `<button type="button" data-details="${product.id}">View details</button>`}</div></div></div></article>`;
  }
  function renderProducts() {
    for (const [category,selector] of Object.entries(TARGETS)) {
      const target = $(selector);
      if (target) target.innerHTML = PRODUCTS.filter(p => p.category === category).map(card).join("");
    }
    renderOffers(); renderWishlist(); applySearch();
  }
  function renderOffers() {
    const target = $("#offerProducts");
    if (target) target.innerHTML = '<div class="offer-ticket"><strong>NPX10</strong><span>10% OFF</span><button type="button" id="copyCoupon">Copy code</button></div>';
  }
  function renderWishlist() {
    const target = $("#wishlistProducts");
    if (target) target.innerHTML = wishlist.length ? PRODUCTS.filter(p => wishlist.includes(p.id)).map(card).join("") : '<p class="empty-state">No saved items yet. Tap ♡ on a product to add it here.</p>';
    const count = $("#wishlistCount"); if (count) count.textContent = String(wishlist.length);
    document.querySelectorAll("[data-wishlist]").forEach(button => {
      const saved = wishlist.includes(button.dataset.wishlist);
      button.classList.toggle("is-saved", saved); button.textContent = saved ? "♥" : "♡";
      button.setAttribute("aria-pressed", String(saved));
      button.setAttribute("aria-label", `${saved ? "Remove from" : "Add to"} wishlist`);
    });
  }
  function toggleWishlist(id) {
    if (wishlist.includes(id)) { wishlist = wishlist.filter(item => item !== id); toast("Removed from wishlist."); }
    else { wishlist.push(id); toast("Added to wishlist."); }
    saveWishlist(); renderWishlist();
  }
  function applySearch() {
    const query = searchQuery.trim().toLowerCase();
    let matches = 0;
    document.querySelectorAll(".product-grid").forEach(grid => {
      if (grid.id === "wishlistProducts") return;
      grid.querySelectorAll(".product-card").forEach(item => {
        const visible = !query || (item.textContent+" "+item.dataset.sku+" "+getProduct(item.dataset.sku).category).toLowerCase().includes(query);
        item.hidden = !visible; if (visible) matches++;
      });
      if(grid.id!=="offerProducts"){
        const section=grid.closest("section");
        if(section) section.hidden=!!query&&!grid.querySelector(".product-card:not([hidden])");
      }
    });
    const status = $("#searchStatus");
    if (status) status.textContent = query ? `${matches} matching product card${matches===1?"":"s"} shown. Clear search to see everything.` : "Search across all collections.";
  }
  const getProduct = id => PRODUCTS.find(p => p.id === id);
  function cartProducts() {
    return cart.map(item => {
      const product = getProduct(item.id);
      return product ? {...product,quantity:item.quantity} : null;
    }).filter(Boolean);
  }
  function totals() {
    const items = cartProducts();
    return {items,count:items.reduce((sum,item)=>sum+item.quantity,0),
      total:items.reduce((sum,item)=>sum+(Number.isFinite(item.price)?item.price*item.quantity:0),0)};
  }
  function renderCart() {
    const {items,count,total} = totals();
    $("#cartCount").textContent = String(count);
    $("#cartTotal").textContent = items.some(i=>!(i.price>0))?"—":money(total);
    $("#cartItems").innerHTML = items.length ? items.map(item => `
      <div class="cart-item"><div class="cart-item-info"><strong>${escapeHTML(item.name)}</strong>
      <small>${item.price>0 ? money(item.price)+" each":"Price to be set"}</small><div class="quantity-controls">
      <button type="button" data-quantity="${item.id}" data-change="-1" aria-label="Decrease quantity">−</button>
      <span>${item.quantity}</span><button type="button" data-quantity="${item.id}" data-change="1" aria-label="Increase quantity">+</button></div></div>
      <button class="remove-item" type="button" data-remove="${item.id}">Remove</button></div>`).join("")
      : '<p class="empty-state">Your cart is currently empty.</p>';
    $("#checkoutButton").disabled = items.length === 0 || items.some(i=>!(i.price>0));
    $(".drawer-footer .secure-note").textContent=items.some(i=>!(i.price>0))?"Remove items without a price.":"Demo checkout · No payment is collected";
    renderCheckoutSummary();
  }
  function renderCheckoutSummary() {
    const {items,total} = quickItem ? {items:[quickItem],total:quickItem.price*quickItem.quantity} : totals();
    const summary = $("#checkoutItems");
    const quick=!!quickItem;
    if($("#editCart")) $("#editCart").textContent=quick?"Change quantity":"Edit cart";
    $("#checkoutSection").classList.toggle("quick-buy",quick);
    if (!summary) return;
    summary.innerHTML = items.length ? items.map(item =>
      `<p class="checkout-item"><span>${escapeHTML(item.name)} × ${item.quantity}</span><strong>${item.price>0?money(item.price*item.quantity):"—"}</strong></p>`
    ).join("") : "Your selected products will appear here.";
    $("#checkoutTotal").textContent = money(total);
  }
  function toast(message) {
    const node = $("#shopToast");
    node.textContent = message;
    node.classList.add("visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("visible"),2600);
  }
  function openCart() {
    document.body.classList.add("cart-open");
    $("#cartDrawer").setAttribute("aria-hidden","false");
  }
  function closeCart() {
    document.body.classList.remove("cart-open");
    $("#cartDrawer").setAttribute("aria-hidden","true");
  }
  function addToCart(id) {
    const product = getProduct(id);
    if (!product || !(product.price>0)) return;
    const existing = cart.find(item=>item.id===id);
    if (existing) existing.quantity += 1;
    else cart.push({id,quantity:1});
    saveCart(); renderCart(); openCart();
    toast(`${product.name} added to cart.`);
  }
  function changeQuantity(id,change) {
    const item = cart.find(entry=>entry.id===id);
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) cart = cart.filter(entry=>entry.id!==id);
    saveCart(); renderCart();
  }
  function removeFromCart(id) {
    cart = cart.filter(item=>item.id!==id);
    saveCart(); renderCart();
  }
  function openCheckout() {
    if (!cart.length && !quickItem) return toast("Your cart is empty.");
    closeCart();
    const section = $("#checkoutSection");
    section.hidden = false;
    renderCheckoutSummary();
    section.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function closeCheckout() {
    quickItem=null;
    $("#checkoutSection").hidden = true;
    renderCheckoutSummary();
    $("#home").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function setupEvents() {
    document.addEventListener("click",event=>{
      const wish = event.target.closest("[data-wishlist]");
      if (wish) return toggleWishlist(wish.dataset.wishlist);
      const add = event.target.closest("[data-add]");
      if (add) return addToCart(add.dataset.add);
      const quantity = event.target.closest("[data-quantity]");
      if (quantity) return changeQuantity(quantity.dataset.quantity,Number(quantity.dataset.change));
      const remove = event.target.closest("[data-remove]");
      if (remove) return removeFromCart(remove.dataset.remove);
    });
    $("#cartButton").addEventListener("click",openCart);
    $("#wishlistButton").addEventListener("click",()=>{ const section=$("#wishlistSection"); section.hidden=false; renderWishlist(); section.scrollIntoView({behavior:"smooth",block:"start"}); });
    $("#supportButton").addEventListener("click",()=>{ $("#supportPanel").hidden=false; $("#supportPanel").scrollIntoView({behavior:"smooth",block:"center"}); });
    $("#closeSupport").addEventListener("click",()=>{ $("#supportPanel").hidden=true; });
    $("#productSearch").addEventListener("input",event=>{ searchQuery=event.target.value; applySearch(); });
    $("#clearSearch").addEventListener("click",()=>{ $("#productSearch").value=""; searchQuery=""; applySearch(); $("#productSearch").focus(); });
    $("#closeCart").addEventListener("click",closeCart);
    $("#cartOverlay").addEventListener("click",closeCart);
    $("#checkoutButton").addEventListener("click",()=>{quickItem=null;openCheckout()});
    $("#closeCheckout").addEventListener("click",closeCheckout);
    $("#menuToggle").addEventListener("click",()=>{
      const open = $("#mainNav").classList.toggle("is-open");
      $("#menuToggle").setAttribute("aria-expanded",String(open));
    });
    $("#mainNav").querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
      $("#mainNav").classList.remove("is-open");
      $("#menuToggle").setAttribute("aria-expanded","false");
    }));
    document.addEventListener("keydown",event=>{if(event.key==="Escape")closeCart();});
    $("#orderForm").addEventListener("submit",event=>{
      event.preventDefault();
      if (!cart.length) return toast("Your cart is empty.");
      if (!event.currentTarget.reportValidity()) return;
      $("#paymentStatus").textContent = "Order review complete. This demo does not collect payment or send the form to a server.";
      toast("Order details reviewed. No payment has been made.");
    });
  }
  function init() {
    renderProducts(); renderCart(); setupEvents();
    window.npxStore = {
      products: PRODUCTS.map(p=>({...p})),
      quick:()=>quickItem ? {...quickItem} : null,
      buy(id,quantity=1){
        const product=getProduct(id);
        if(!product || !(product.price>0) || !Number.isInteger(quantity) || quantity<1 || quantity>99)return;
        quickItem={...product,quantity};
        openCheckout();
      },
      add(id,quantity=1){
        if(!(getProduct(id)?.price>0) || !Number.isInteger(quantity) || quantity<1 || quantity>99)return;
        const row=cart.find(x=>x.id===id);
        if(row)row.quantity+=quantity;else cart.push({id,quantity});
        saveCart();renderCart();openCart();
      },
      toggleWishlist, saved:id=>wishlist.includes(id), toast
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
