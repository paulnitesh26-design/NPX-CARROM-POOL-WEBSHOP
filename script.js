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
  try { return JSON.parse(localStorage.getItem("npxWishlist") || "[]"); }
  catch { return []; }
}
function saveWishlist() {
  localStorage.setItem("npxWishlist", JSON.stringify(wishlist));
  updateWishlistUI();
}
function updateWishlistUI() {
  const count = $("#wishlistCount");
  if (count) count.textContent = wishlist.length;
  const filter = $("#wishlistFilter");
  if (filter) {
    filter.classList.toggle("active", wishlistOnly);
    filter.setAttribute("aria-pressed", String(wishlistOnly));
  }
}

function productCard(product) {
  const imageMarkup = product.image
    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">`
    : `<div class="product-placeholder" aria-label="Product image coming soon"><span>✦</span><small>IMAGE<br>COMING SOON</small></div>`;

  return `
    <article class="product-card">
      <div class="product-image">${imageMarkup}<button class="wishlist-button" type="button" data-wishlist="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.name)} to wishlist" aria-pressed="${wishlist.includes(product.id)}">${wishlist.includes(product.id) ? "♥" : "♡"}</button></div>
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
  const query = ($("#productSearch")?.value || "").trim().toLowerCase();
  const sort = $("#productSort")?.value || "default";
  let total = 0;
  Object.entries(targets).forEach(([category, selector]) => {
    const container = $(selector);
    if (!container) return;
    let items = PRODUCTS.filter((product) => product.category === category);
    items = items.filter((product) => (!query || `${product.name} ${product.category} ${product.note || ""}`.toLowerCase().includes(query)) && (!wishlistOnly || wishlist.includes(product.id)));
    if (sort === "low-high") items.sort((a,b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === "high-low") items.sort((a,b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    if (sort === "az") items.sort((a,b) => a.name.localeCompare(b.name));
    total += items.length;
    container.innerHTML = items.length ? items.map(productCard).join("") : '<p class="empty-products">No matching products in this collection.</p>';
  });
  const feedback = $("#searchFeedback");
  if (feedback) feedback.textContent = wishlistOnly ? `${total} saved favourite(s) shown.` : query ? `${total} matching product(s) found.` : `Showing ${total} products across all collections.`;
  updateWishlistUI();
}

