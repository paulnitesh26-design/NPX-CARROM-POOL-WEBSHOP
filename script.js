/* NPX-CARROM POOL WEBSHOP
   Product images and prices can be added later in the PRODUCTS list below.
   This is a front-end demo: it does NOT process real payments.
*/

"use strict";

const PRODUCTS = [
  // FEATURED ITEMS — add image: "images/your-file.png" and price: 199
  { id: "season-pass", name: "Season Pass", category: "Featured", image: "", price: 110, note: "Exclusive season rewards" },
  { id: "master-chest", name: "Master Chest", category: "Featured", image: "", price: 144, note: "Coins + gems + chest" },
  { id: "supreme-chest", name: "Supreme Chest", category: "Featured", image: "", price: 159, note: "Premium reward bundle" },
  { id: "collectors-bundle", name: "Collector Bundle", category: "Featured", image: "", price: 219, note: "Special collector rewards" },
  { id: "grand-master-chest", name: "Grand Master Chest", category: "Featured", image: "", price: 219, note: "Grand collection" },
  { id: "domination-bundle", name: "Domination Bundle", category: "Featured", image: "", price: 179, note: "Sticker + trail + emoji" },

  // 20 STRIKERS — replace the image and price when ready.
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `striker-${i + 1}`, name: `Striker ${String(i + 1).padStart(2, "0")}`,
    category: "Striker", image: "", price: 179, note: "Premium striker"
  })),

  // 15 PUCKS
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `puck-${i + 1}`, name: `Puck ${String(i + 1).padStart(2, "0")}`,
    category: "Pucks", image: "", price: 72, note: "Exclusive puck"
  })),

  // COSMETICS — emoji, trails and stickers
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `cosmetic-${i + 1}`,
    name: ["Emoji", "Trail", "Cosmetic 03", "Cosmetic 04", "Cosmetic 05", "Cosmetic 06"][i],
    category: "Cosmetics", image: "", price: [19, 108, null, null, null, null][i], note: "Emoji / trail / sticker"
  })),

  // SIX GEM PACKS
  ...["Bunch of Gems", "Pile of Gems", "Bag of Gems", "Locker of Gems", "Vault of Gems", "Ton of Gems"].map((name, i) => ({
    id: `gem-${i + 1}`, name, category: "Gems", image: "",
    price: [72, 179, 359, 719, 1799, 3599][i],
    note: ["220 Gems", "570 Gems", "1,210 Gems", "2,750 Gems", "8,800 Gems", "22,000 Gems"][i]
  })),

  // SIX COIN PACKS
  ...["Bundle of Coins", "Pile of Coins", "Bag of Coins", "Locker of Coins", "Vault of Coins", "Ton of Coins"].map((name, i) => ({
    id: `coin-${i + 1}`, name, category: "Coins", image: "",
    price: [72, 179, 359, 719, 1799, 3599][i],
    note: ["22,000 Coins", "60,500 Coins", "126.5K Coins", "286K Coins", "880K Coins", "2.2M Coins"][i]
  }))
];

const CART_KEY = "npxCarromShopCart";
let cart = loadCart();
let wishlist = loadWishlist();
let wishlistOnly = false;

const $ = (selector) => document.querySelector(selector);
const formatPrice = (amount) =>
  amount == null ? "Price not set" : new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(amount);

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // The shop still works for this page session if browser storage is unavailable.
  }
}

function loadWishlist() {
  try { const saved = JSON.parse(localStorage.getItem("npxWishlist") || "[]"); return Array.isArray(saved) ? saved : []; } catch { return []; }
}
function saveWishlist() {
  try { localStorage.setItem("npxWishlist", JSON.stringify(wishlist)); } catch {}
  updateWishlistUI();
}
function updateWishlistUI() {
  const count = $("#wishlistCount");
  if (count) count.textContent = wishlist.length;
  const filter = $("#wishlistFilter");
  if (filter) { filter.classList.toggle("active", wishlistOnly); filter.setAttribute("aria-pressed", String(wishlistOnly)); }
}
function toggleWishlist(productId) {
  wishlist = wishlist.includes(productId) ? wishlist.filter(id => id !== productId) : [...wishlist, productId];
  saveWishlist(); renderProducts();
}

function productCard(product) {
  const imageMarkup = product.image
    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">`
    : `<div class="product-placeholder" aria-label="Product image coming soon"><span>✦</span><small>IMAGE<br>COMING SOON</small></div>`;

  return `
    <article class="product-card">
      <div class="product-image">${imageMarkup}<button class="wishlist-button" type="button" data-wishlist="${escapeHTML(product.id)}" aria-label="Toggle ${escapeHTML(product.name)} wishlist" aria-pressed="${wishlist.includes(product.id)}">${wishlist.includes(product.id) ? "♥" : "♡"}</button></div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-description">${escapeHTML(product.note || "")}</p>
        <div class="product-bottom">
          <strong class="product-price">${formatPrice(product.price)}</strong>
          <button class="add-to-cart-btn" type="button" data-add="${escapeHTML(product.id)}">
            ADD TO CART
          </button>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  const targets = { Featured: "#featuredProducts", Striker: "#strikerProducts", Pucks: "#puckProducts", Cosmetics: "#cosmeticProducts", Gems: "#gemProducts", Coins: "#coinProducts" };
  const query = ( $("#productSearch")?.value || "" ).trim().toLowerCase();
  const sort = $("#productSort")?.value || "default";
  let visibleCount = 0;
  Object.entries(targets).forEach(([category, selector]) => {
    const container = $(selector); if (!container) return;
    let items = PRODUCTS.filter(product => product.category === category);
    items = items.filter(product => (!query || `${product.name} ${product.category} ${product.note || ""}`.toLowerCase().includes(query)) && (!wishlistOnly || wishlist.includes(product.id)));
    if (sort === "low-high") items.sort((a,b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    else if (sort === "high-low") items.sort((a,b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    else if (sort === "az") items.sort((a,b) => a.name.localeCompare(b.name));
    visibleCount += items.length;
    container.innerHTML = items.length ? items.map(productCard).join("") : "";
    if (!items.length && (query || wishlistOnly)) container.innerHTML = '<p class="empty-products">No matching products in this category.</p>';
  });
  const feedback = $("#searchFeedback");
  if (feedback) feedback.textContent = wishlistOnly ? `${visibleCount} wishlist item(s) shown.` : query ? `${visibleCount} matching product(s) found.` : `Showing ${visibleCount} products across all collections.`;
  updateWishlistUI();
}

function getProduct(productId) {
  return PRODUCTS.find((product) => product.id === productId);
}

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });

  saveCart();
  renderCart();
  showNotice(product.price == null
    ? "Added to cart. Set this product's price before checkout."
    : `${product.name} added to your cart.`);
}

function changeQuantity(productId, change) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function cartDetails() {
  return cart.map((item) => {
    const product = getProduct(item.id);
    return product ? { ...product, quantity: item.quantity } : null;
  }).filter(Boolean);
}

function cartTotal() {
  return cartDetails().reduce((sum, item) =>
    sum + (Number.isFinite(item.price) ? item.price * item.quantity : 0), 0);
}

function hasUnsetPrices() {
  return cartDetails().some((item) => !Number.isFinite(item.price) || item.price <= 0);
}

function renderCart() {
  const details = cartDetails();
  const count = details.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = $("#cartCount");
  if (countElement) countElement.textContent = count;

  const itemsElement = $("#cartItems");
  if (itemsElement) {
    itemsElement.innerHTML = details.length ? details.map((item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${escapeHTML(item.name)}</strong>
          <span>${formatPrice(item.price)}</span>
          <div class="quantity-controls">
            <button type="button" data-quantity="${escapeHTML(item.id)}" data-change="-1" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${escapeHTML(item.id)}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${escapeHTML(item.id)}" aria-label="Remove ${escapeHTML(item.name)}">Remove</button>
      </div>`).join("") : '<p class="empty-cart">Your cart is currently empty.</p>';
  }

  const totalElement = $("#cartTotal");
  if (totalElement) totalElement.textContent = formatPrice(cartTotal());

  const checkoutButton = $("#checkoutButton");
  if (checkoutButton) checkoutButton.disabled = details.length === 0;
  renderCheckoutSummary();
}

function openCart() {
  document.body.classList.add("cart-open");
  $("#cartDrawer")?.classList.add("open");
  $("#cartOverlay")?.classList.add("show");
  $("#cartDrawer")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("cart-open");
  $("#cartDrawer")?.classList.remove("open");
  $("#cartOverlay")?.classList.remove("show");
  $("#cartDrawer")?.setAttribute("aria-hidden", "true");
}

function openCheckout() {
  if (!cart.length) {
    showNotice("Your cart is empty.");
    return;
  }
  if (hasUnsetPrices()) {
    showNotice("Please add the correct price for every selected item before checkout.");
    return;
  }
  closeCart();
  const section = $("#checkoutSection");
  if (section) {
    section.hidden = false;
    renderCheckoutSummary();
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function closeCheckout() {
  const section = $("#checkoutSection");
  if (section) section.hidden = true;
  $("#home")?.scrollIntoView({ behavior: "smooth" });
}

function renderCheckoutSummary() {
  const itemsElement = $("#checkoutItems");
  if (!itemsElement) return;
  const details = cartDetails();
  itemsElement.innerHTML = details.length ? details.map((item) => `
    <div class="summary-item">
      <span>${escapeHTML(item.name)} × ${item.quantity}</span>
      <strong>${formatPrice(item.price == null ? null : item.price * item.quantity)}</strong>
    </div>`).join("") : "Your selected products will appear here.";

  const totalElement = $("#checkoutTotal");
  if (totalElement) totalElement.textContent = formatPrice(cartTotal());
}

function showNotice(message) {
  let notice = $("#shopNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "shopNotice";
    notice.className = "shop-notice";
    notice.setAttribute("role", "status");
    document.body.appendChild(notice);
  }
  notice.textContent = message;
  notice.classList.add("visible");
  window.clearTimeout(showNotice.timeout);
  showNotice.timeout = window.setTimeout(() => notice.classList.remove("visible"), 2800);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function setupEvents() {
  document.addEventListener("click", (event) => {
    const wishlistButton = event.target.closest("[data-wishlist]");
    if (wishlistButton) return toggleWishlist(wishlistButton.dataset.wishlist);

    const addButton = event.target.closest("[data-add]");
    if (addButton) return addToCart(addButton.dataset.add);

    const quantityButton = event.target.closest("[data-quantity]");
    if (quantityButton) {
      return changeQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
    }

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) return removeFromCart(removeButton.dataset.remove);
  });

  $("#productSearch")?.addEventListener("input", renderProducts);
  $("#productSort")?.addEventListener("change", renderProducts);
  $("#wishlistFilter")?.addEventListener("click", () => { wishlistOnly = !wishlistOnly; renderProducts(); });

  $("#cartButton")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  $("#cartOverlay")?.addEventListener("click", closeCart);
  $("#checkoutButton")?.addEventListener("click", openCheckout);
  $("#closeCheckout")?.addEventListener("click", closeCheckout);

  $("#menuToggle")?.addEventListener("click", () => {
    const menu = $(".nav-menu");
    if (!menu) return;
    const opened = menu.classList.toggle("active");
    $("#menuToggle")?.setAttribute("aria-expanded", String(opened));
  });

  document.querySelectorAll(".nav-menu a").forEach((link) => {
    link.addEventListener("click", (event) => {
      $(".nav-menu")?.classList.remove("active");
      if (link.hasAttribute("data-open-cart")) {
        event.preventDefault();
        openCart();
      }
    });
  });

  document.querySelectorAll("[data-open-cart]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      $(".nav-menu")?.classList.remove("active");
      openCart();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart();
  });

  $("#orderForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!cart.length) {
      showNotice("Your cart is empty.");
      return;
    }
    if (hasUnsetPrices()) {
      showNotice("Please set all product prices before reviewing the order.");
      return;
    }

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const status = $("#paymentStatus");
    if (status) {
      status.textContent = "Order details are ready for review. Real payment is not enabled on this demo website.";
    }
    showNotice("Order details checked. No payment has been taken.");
  });
}

function addPlaceholderStyles() {
  if ($("#npxDynamicStyles")) return;
  const style = document.createElement("style");
  style.id = "npxDynamicStyles";
  style.textContent = `
    .product-placeholder{width:100%;height:100%;min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle at 50% 35%,rgba(93,91,255,.22),transparent 60%),linear-gradient(145deg,#111a31,#0b1020);color:#8e9bb9}
    .product-placeholder span{font-size:38px;color:#8b7cff}
    .product-placeholder small{font-size:10px;letter-spacing:2px;text-align:center;line-height:1.6}
    .product-image img{width:100%;height:100%;object-fit:contain}
    .product-description{opacity:.7}
    .add-to-cart-btn:disabled,.checkout-button:disabled{opacity:.45;cursor:not-allowed}
    .cart-item{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.08)}
    .cart-item-info{display:grid;gap:7px}
    .cart-item-info>span,.summary-item{color:#aab4ca;font-size:13px}
    .quantity-controls{display:flex;align-items:center;gap:12px}
    .quantity-controls button{width:27px;height:27px;border:1px solid rgba(255,255,255,.18);border-radius:7px;background:#151e35;color:#fff;cursor:pointer}
    .remove-item{border:0;background:transparent;color:#ff8293;cursor:pointer}
    .summary-item{display:flex;justify-content:space-between;gap:12px;padding:9px 0}
    .summary-item strong{color:#fff}
    .shop-notice{position:fixed;z-index:1000;left:50%;bottom:24px;transform:translate(-50%,15px);opacity:0;pointer-events:none;max-width:calc(100% - 32px);padding:12px 18px;border:1px solid rgba(130,120,255,.4);border-radius:10px;background:#151d33;color:#fff;font-size:13px;box-shadow:0 12px 35px rgba(0,0,0,.35);transition:.25s}
    .shop-notice.visible{opacity:1;transform:translate(-50%,0)}
    .nav-menu.active{display:flex}
    @media(max-width:760px){.nav-menu.active{position:absolute;top:100%;left:0;right:0;display:flex;flex-direction:column;padding:18px 24px;background:#0c1223;border-bottom:1px solid rgba(255,255,255,.1);z-index:50}}
  `;
  document.head.appendChild(style);
}

document.addEventListener("DOMContentLoaded", () => {
  addPlaceholderStyles();
  renderProducts();
  renderCart();
  setupEvents();
});
