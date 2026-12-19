/* NPX-CARROM-POOL-WEBSHOP — product catalogue and cart.
   Demo checkout only. No real payments are enabled. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const containers = {
    featured: $("#featuredProducts"),
    striker: $("#strikerProducts"),
    puck: $("#puckProducts"),
    cosmetics: $("#cosmeticProducts"),
    gems: $("#gemProducts"),
    coins: $("#coinProducts")
  };

  // Prices supplied by the site owner. Product images can be added later.
  const catalogue = {
    featured: [
      { id: "season-pass", name: "Season Pass", price: 110 },
      { id: "master-chest", name: "Master Chest", price: 144 },
      { id: "supreme-chest", name: "Supreme Chest", price: 159 },
      { id: "collectors-bundle", name: "Collector Bundle", price: 219 },
      { id: "grand-master-chest", name: "Grand Master Chest", price: 219 },
      { id: "domination-bundle", name: "Domination Bundle", price: 179 }
    ].map(p => ({ ...p, image: "", category: "Featured" })),
    striker: Array.from({ length: 20 }, (_, i) => ({
      id: `striker-${i + 1}`, name: `Striker ${i + 1}`, image: "", price: 179, category: "Striker"
    })),
    puck: Array.from({ length: 15 }, (_, i) => ({
      id: `puck-${i + 1}`, name: `Puck ${i + 1}`, image: "", price: 72, category: "Pucks"
    })),
    // One placeholder each for now; add the remaining emoji/trail items when images are provided.
    cosmetics: [
      { id: "emoji-1", name: "Emoji", image: "", price: 19, category: "Cosmetics" },
      { id: "trail-1", name: "Trail", image: "", price: 108, category: "Cosmetics" }
    ],
    gems: [
      { id: "gem-1", name: "Bunch of Gems", amount: "220", image: "", price: 72, category: "Gems" },
      { id: "gem-2", name: "Pile of Gems", amount: "570", image: "", price: 179, category: "Gems" },
      { id: "gem-3", name: "Bag of Gems", amount: "1,210", image: "", price: 359, category: "Gems" },
      { id: "gem-4", name: "Locker of Gems", amount: "2,750", image: "", price: 719, category: "Gems" },
      { id: "gem-5", name: "Vault of Gems", amount: "8,800", image: "", price: 1799, category: "Gems" },
      { id: "gem-6", name: "Ton of Gems", amount: "22,000", image: "", price: 3599, category: "Gems" }
    ],
    coins: [
      { id: "coin-1", name: "Bunch of Coins", amount: "22,000", image: "", price: 72, category: "Coins" },
      { id: "coin-2", name: "Pile of Coins", amount: "60,500", image: "", price: 179, category: "Coins" },
      { id: "coin-3", name: "Bag of Coins", amount: "126.5K", image: "", price: 359, category: "Coins" },
      { id: "coin-4", name: "Locker of Coins", amount: "286K", image: "", price: 719, category: "Coins" },
      { id: "coin-5", name: "Vault of Coins", amount: "880K", image: "", price: 1799, category: "Coins" },
      { id: "coin-6", name: "Ton of Coins", amount: "2.2M", image: "", price: 3599, category: "Coins" }
    ]
  };

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem("npx-carrom-cart") || "[]");
    if (Array.isArray(saved)) cart = saved;
  } catch (_) {}

  const allProducts = () => Object.values(catalogue).flat();
  const money = n => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(n);

  function placeholder() {
    const el = document.createElement("div");
    el.className = "product-placeholder";
    el.textContent = "PRODUCT IMAGE";
    return el;
  }

  function productImage(p) {
    if (!p.image) return placeholder();
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    img.loading = "lazy";
    img.onerror = () => img.replaceWith(placeholder());
    return img;
  }

  function renderProducts() {
    Object.entries(containers).forEach(([key, target]) => {
      if (!target) return;
      target.replaceChildren();
      (catalogue[key] || []).forEach(p => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.dataset.productId = p.id;
        const media = document.createElement("div");
        media.className = "product-image";
        media.append(productImage(p));

        const info = document.createElement("div");
        info.className = "product-info";
        const name = document.createElement("h3");
        name.textContent = p.name;
        info.append(name);

        if (p.amount) {
          const amount = document.createElement("p");
          amount.className = "product-amount";
          amount.textContent = p.amount;
          info.append(amount);
        }

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = money(p.price);
        const add = document.createElement("button");
        add.type = "button";
        add.className = "add-to-cart-btn";
        add.textContent = "Add to Cart";
        add.addEventListener("click", () => addToCart(p.id));
        info.append(price, add);
        card.append(media, info);
        target.append(card);
      });
    });
  }

  function cartProducts() {
    return cart.map(item => {
      const p = allProducts().find(product => product.id === item.id);
      return p ? { ...p, quantity: item.quantity } : null;
    }).filter(Boolean);
  }

  function saveCart() {
    try { localStorage.setItem("npx-carrom-cart", JSON.stringify(cart)); } catch (_) {}
  }

  function renderCart() {
    const items = cartProducts();
    const count = items.reduce((sum, p) => sum + p.quantity, 0);
    const total = items.reduce((sum, p) => sum + p.price * p.quantity, 0);
    $$("[data-cart-count], .cart-count, #cartCount").forEach(el => el.textContent = count);
    $$("[data-cart-total], #cartTotal, .cart-total-amount").forEach(el => el.textContent = money(total));

    const list = $("#cartItems") || $("#cart-items") || $(".cart-items");
    if (!list) return;
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Your cart is empty.";
      list.append(empty);
      return;
    }

    items.forEach(p => {
      const row = document.createElement("div");
      row.className = "cart-item";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = p.name;
      const price = document.createElement("p");
      price.textContent = `${money(p.price)} × ${p.quantity}`;
      info.append(title, price);

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";
      const minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−";
      minus.addEventListener("click", () => changeQty(p.id, -1));
      const plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+";
      plus.addEventListener("click", () => changeQty(p.id, 1));
      const remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        cart = cart.filter(item => item.id !== p.id);
        saveCart(); renderCart();
      });
      controls.append(minus, plus, remove);
      row.append(info, controls);
      list.append(row);
    });
  }

  function addToCart(id) {
    const p = allProducts().find(product => product.id === id);
    if (!p) return;
    const existing = cart.find(item => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1 });
    saveCart(); renderCart(); openCart();
  }

  function changeQty(id, delta) {
    const item = cart.find(entry => entry.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
    saveCart(); renderCart();
  }

  function openCart() {
    const drawer = $("#cartDrawer") || $(".cart-drawer");
    if (drawer) {
      drawer.classList.add("open", "active");
      drawer.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("cart-open");
  }

  function closeCart() {
    const drawer = $("#cartDrawer") || $(".cart-drawer");
    if (drawer) {
      drawer.classList.remove("open", "active");
      drawer.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("cart-open");
  }

  function init() {
    renderProducts();
    renderCart();

    ["#cartButton", "#cartBtn", "[data-open-cart]", ".cart-icon-btn"].forEach(s =>
      $$(s).forEach(el => el.addEventListener("click", openCart)));
    ["#closeCart", "[data-close-cart]", ".cart-close"].forEach(s =>
      $$(s).forEach(el => el.addEventListener("click", closeCart)));

    const overlay = $("#cartOverlay") || $(".cart-overlay");
    if (overlay) overlay.addEventListener("click", closeCart);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

    const menu = $("#menuToggle") || $("#menu-toggle") || $(".menu-toggle");
    const nav = $("#mainNav") || $("nav");
    if (menu && nav) menu.addEventListener("click", () => {
      const expanded = menu.getAttribute("aria-expanded") === "true";
      menu.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open", !expanded);
    });

    $$("[data-checkout], #checkoutButton, #checkoutBtn").forEach(button =>
      button.addEventListener("click", () => {
        if (!cart.length) { alert("Your cart is empty."); return; }
        const checkout = $("#checkoutSection") || $("#checkout") || $(".checkout-section");
        if (checkout) checkout.scrollIntoView({ behavior: "smooth", block: "start" });
        closeCart();
      }));

    const form = $("#checkoutForm") || $("form[data-checkout-form]");
    if (form) form.addEventListener("submit", event => {
      event.preventDefault();
      alert("Demo checkout only. No payment has been collected. Real payments are not enabled.");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
