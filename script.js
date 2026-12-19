/* NPX-CARROM-POOL-WEBSHOP
   Storefront interactions. Demo catalogue only; no real payments are enabled.
*/
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const productContainers = {
    featured: $("#featuredProducts"),
    striker: $("#strikerProducts"),
    puck: $("#puckProducts"),
    cosmetics: $("#cosmeticProducts"),
    gems: $("#gemProducts"),
    coins: $("#coinProducts")
  };

  // Replace these sample entries with your real product names, images and prices later.
  const catalogue = {
    featured: [
      { id: "season-pass", name: "Season Pass", image: "", price: null, category: "Featured" },
      { id: "master-chest", name: "Master Chest", image: "", price: null, category: "Featured" },
      { id: "supreme-chest", name: "Supreme Chest", image: "", price: null, category: "Featured" },
      { id: "collectors-bundle", name: "Collectors Bundle", image: "", price: null, category: "Featured" },
      { id: "grand-master-chest", name: "Grand Master Chest", image: "", price: null, category: "Featured" },
      { id: "domination-bundle", name: "Domination Bundle", image: "", price: null, category: "Featured" }
    ],
    striker: Array.from({ length: 20 }, (_, i) => ({
      id: `striker-${i + 1}`, name: `Striker ${i + 1}`, image: "", price: null, category: "Striker"
    })),
    puck: Array.from({ length: 15 }, (_, i) => ({
      id: `puck-${i + 1}`, name: `Puck ${i + 1}`, image: "", price: null, category: "Pucks"
    })),
    cosmetics: [
      { id: "cosmetic-1", name: "Emoji", image: "", price: null, category: "Cosmetics" },
      { id: "cosmetic-2", name: "Trail", image: "", price: null, category: "Cosmetics" }
    ],
    gems: ["Brunch of gems", "Pils of gems", "Bag of gems", "Loker of gems", "Valut of gems", "Ton of gems"]
      .map((name, i) => ({ id: `gem-${i + 1}`, name, image: "", price: null, category: "Gems" })),
    coins: ["Brunch of coins", "Pils of coins", "Bag of coins", "Loker of coins", "Valut of coins", "Ton of coins"]
      .map((name, i) => ({ id: `coin-${i + 1}`, name, image: "", price: null, category: "Coins" }))
  };

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem("npx-carrom-cart") || "[]");
    if (Array.isArray(saved)) cart = saved;
  } catch (_) {
    cart = [];
  }

  const money = value => value == null ? "Price not set" :
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

  function safeImage(product) {
    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;
      img.loading = "lazy";
      img.onerror = () => { img.replaceWith(makePlaceholder()); };
      return img;
    }
    return makePlaceholder();
  }

  function makePlaceholder() {
    const placeholder = document.createElement("div");
    placeholder.className = "product-placeholder";
    placeholder.textContent = "PRODUCT IMAGE";
    placeholder.setAttribute("aria-label", "Product image not added yet");
    return placeholder;
  }

  function renderProducts() {
    Object.entries(productContainers).forEach(([key, container]) => {
      if (!container) return;
      container.replaceChildren();
      (catalogue[key] || []).forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.dataset.productId = product.id;

        const media = document.createElement("div");
        media.className = "product-image";
        media.append(safeImage(product));

        const details = document.createElement("div");
        details.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = money(product.price);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "add-to-cart-btn";
        button.textContent = product.price == null ? "Coming soon" : "Add to Cart";
        button.disabled = product.price == null || product.price <= 0;
        button.addEventListener("click", () => addToCart(product.id));

        details.append(name, price, button);
        card.append(media, details);
        container.append(card);
      });
    });
  }

  function saveCart() {
    try { localStorage.setItem("npx-carrom-cart", JSON.stringify(cart)); } catch (_) {}
  }

  function addToCart(id) {
    const product = Object.values(catalogue).flat().find(item => item.id === id);
    if (!product || product.price == null || product.price <= 0) return;
    const existing = cart.find(item => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1 });
    saveCart();
    renderCart();
    openCart();
  }

  function getCartProducts() {
    return cart.map(item => {
      const product = Object.values(catalogue).flat().find(p => p.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    }).filter(Boolean);
  }

  function renderCart() {
    const list = $("#cartItems") || $("#cart-items") || $(".cart-items");
    const count = getCartProducts().reduce((sum, item) => sum + item.quantity, 0);
    const total = getCartProducts().reduce((sum, item) => sum + item.price * item.quantity, 0);

    $$("[data-cart-count], .cart-count, #cartCount").forEach(el => { el.textContent = count; });
    const totalEls = $$("[data-cart-total], #cartTotal, .cart-total-amount");
    totalEls.forEach(el => { el.textContent = money(total); });

    if (!list) return;
    list.replaceChildren();
    const items = getCartProducts();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Your cart is empty.";
      list.append(empty);
      return;
    }

    items.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.name;
      const price = document.createElement("p");
      price.textContent = `${money(item.price)} × ${item.quantity}`;
      info.append(title, price);

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";
      const minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", `Decrease ${item.name}`);
      minus.addEventListener("click", () => changeQuantity(item.id, -1));
      const plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", `Increase ${item.name}`);
      plus.addEventListener("click", () => changeQuantity(item.id, 1));
      const remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Remove";
      remove.addEventListener("click", () => removeFromCart(item.id));
      controls.append(minus, plus, remove);
      row.append(info, controls);
      list.append(row);
    });
  }

  function changeQuantity(id, amount) {
    const item = cart.find(entry => entry.id === id);
    if (!item) return;
    item.quantity += amount;
    if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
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

  function setupCartControls() {
    ["#cartButton", "#cartBtn", "[data-open-cart]", ".cart-icon-btn"].forEach(selector => {
      $$(selector).forEach(button => button.addEventListener("click", openCart));
    });
    ["#closeCart", "[data-close-cart]", ".cart-close"].forEach(selector => {
      $$(selector).forEach(button => button.addEventListener("click", closeCart));
    });
    const overlay = $("#cartOverlay") || $(".cart-overlay");
    if (overlay) overlay.addEventListener("click", closeCart);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeCart();
    });
  }

  function setupNavigation() {
    const menuButton = $("#menuToggle") || $("#menu-toggle") || $(".menu-toggle");
    const nav = $("#mainNav") || $("nav");
    if (menuButton && nav) {
      menuButton.addEventListener("click", () => {
        const expanded = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!expanded));
        nav.classList.toggle("open", !expanded);
      });
    }

    $$("[data-category], .filter-btn").forEach(button => {
      button.addEventListener("click", () => {
        const target = (button.dataset.category || button.textContent || "").trim().toLowerCase();
        const section = document.getElementById(`${target.replace(/\s+/g, "")}Section`) ||
          document.getElementById(`${target.replace(/\s+/g, "")}`);
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        $$(".filter-btn").forEach(btn => btn.classList.toggle("active", btn === button));
      });
    });
  }

  function setupCheckout() {
    const checkoutButtons = $$("[data-checkout], #checkoutButton, #checkoutBtn");
    checkoutButtons.forEach(button => button.addEventListener("click", () => {
      if (!cart.length) {
        alert("Your cart is empty.");
        return;
      }
      const checkout = $("#checkoutSection") || $("#checkout") || $(".checkout-section");
      if (checkout) checkout.scrollIntoView({ behavior: "smooth", block: "start" });
      closeCart();
    }));

    const form = $("#checkoutForm") || $("form[data-checkout-form]");
    if (form) {
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (!cart.length) {
          alert("Your cart is empty.");
          return;
        }
        alert("This is a demo checkout. No payment has been collected. Real payments are not enabled on this website.");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    renderCart();
    setupCartControls();
    setupNavigation();
    setupCheckout();
  });
})();
