/* NPX-CARROM POOL WEBSHOP
   Complete storefront script: catalogue, product cards, cart, mobile menu,
   checkout summary and demo-only order review.
   Real payments are intentionally NOT enabled.
*/
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const containers = {
    featured: $("#featuredProducts"),
    striker: $("#strikerProducts"),
    puck: $("#puckProducts"),
    cosmetics: $("#cosmeticProducts"),
    gems: $("#gemProducts"),
    coins: $("#coinProducts")
  };

  // Prices supplied for the current catalogue.
  // Product image paths are left blank until the product images are supplied.
  const catalogue = {
    featured: [
      { id: "season-pass", name: "Season Pass", price: 110 },
      { id: "master-chest", name: "Master Chest", price: 144 },
      { id: "supreme-chest", name: "Supreme Chest", price: 159 },
      { id: "collectors-bundle", name: "Collector Bundle", price: 219 },
      { id: "grand-master-chest", name: "Grand Master Chest", price: 219 },
      { id: "domination-bundle", name: "Domination Bundle", price: 179 }
    ].map(product => ({ ...product, image: "", category: "Featured" })),

    striker: Array.from({ length: 20 }, (_, index) => ({
      id: `striker-${index + 1}`,
      name: `Striker ${index + 1}`,
      image: "",
      price: 179,
      category: "Striker"
    })),

    puck: Array.from({ length: 15 }, (_, index) => ({
      id: `puck-${index + 1}`,
      name: `Puck ${index + 1}`,
      image: "",
      price: 72,
      category: "Pucks"
    })),

    cosmetics: [
      { id: "emoji-1", name: "Emoji", image: "", price: 19, category: "Cosmetics" },
      { id: "trail-1", name: "Trail", image: "", price: 108, category: "Cosmetics" }
    ],

    gems: [
      { id: "gem-1", name: "Bunch of Gems", amount: "220 Gems", image: "", price: 72, category: "Gems" },
      { id: "gem-2", name: "Pile of Gems", amount: "570 Gems", image: "", price: 179, category: "Gems" },
      { id: "gem-3", name: "Bag of Gems", amount: "1,210 Gems", image: "", price: 359, category: "Gems" },
      { id: "gem-4", name: "Locker of Gems", amount: "2,750 Gems", image: "", price: 719, category: "Gems" },
      { id: "gem-5", name: "Vault of Gems", amount: "8,800 Gems", image: "", price: 1799, category: "Gems" },
      { id: "gem-6", name: "Ton of Gems", amount: "22,000 Gems", image: "", price: 3599, category: "Gems" }
    ],

    coins: [
      { id: "coin-1", name: "Bunch of Coins", amount: "22,000 Coins", image: "", price: 72, category: "Coins" },
      { id: "coin-2", name: "Pile of Coins", amount: "60,500 Coins", image: "", price: 179, category: "Coins" },
      { id: "coin-3", name: "Bag of Coins", amount: "126.5K Coins", image: "", price: 359, category: "Coins" },
      { id: "coin-4", name: "Locker of Coins", amount: "286K Coins", image: "", price: 719, category: "Coins" },
      { id: "coin-5", name: "Vault of Coins", amount: "880K Coins", image: "", price: 1799, category: "Coins" },
      { id: "coin-6", name: "Ton of Coins", amount: "2.2M Coins", image: "", price: 3599, category: "Coins" }
    ]
  };

  const STORAGE_KEY = "npx-carrom-cart";
  let cart = [];

  try {
    const storedCart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(storedCart)) {
      cart = storedCart
        .filter(item => item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0)
        .map(item => ({ id: item.id, quantity: item.quantity }));
    }
  } catch (error) {
    cart = [];
  }

  const allProducts = () => Object.values(catalogue).flat();
  const findProduct = id => allProducts().find(product => product.id === id);

  const money = amount => new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

  function makePlaceholder() {
    const placeholder = document.createElement("div");
    placeholder.className = "product-placeholder";
    placeholder.textContent = "PRODUCT IMAGE";
    return placeholder;
  }

  function makeProductImage(product) {
    if (!product.image) return makePlaceholder();

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.onerror = () => image.replaceWith(makePlaceholder());
    return image;
  }

  function renderProducts() {
    Object.entries(containers).forEach(([category, container]) => {
      if (!container) return;

      container.replaceChildren();

      (catalogue[category] || []).forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.dataset.productId = product.id;

        const media = document.createElement("div");
        media.className = "product-image";
        media.append(makeProductImage(product));

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;
        info.append(name);

        if (product.amount) {
          const amount = document.createElement("p");
          amount.className = "product-amount";
          amount.textContent = product.amount;
          info.append(amount);
        }

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = money(product.price);

        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "add-to-cart-btn";
        addButton.textContent = "Add to Cart";
        addButton.addEventListener("click", () => addToCart(product.id));

        info.append(price, addButton);
        card.append(media, info);
        container.append(card);
      });
    });
  }

  function getCartProducts() {
    return cart.map(item => {
      const product = findProduct(item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    }).filter(Boolean);
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      // The cart still works for the current page session if storage is unavailable.
    }
  }

  function cartTotals() {
    const items = getCartProducts();
    return {
      items,
      count: items.reduce((sum, product) => sum + product.quantity, 0),
      total: items.reduce((sum, product) => sum + product.price * product.quantity, 0)
    };
  }

  function renderCart() {
    const { items, count, total } = cartTotals();

    $$("#cartCount, .cart-count, [data-cart-count]").forEach(element => {
      element.textContent = String(count);
    });

    $$("#cartTotal, [data-cart-total], .cart-total-amount").forEach(element => {
      element.textContent = money(total);
    });

    const list = $("#cartItems") || $("#cart-items") || $(".cart-items");
    if (!list) return;

    list.replaceChildren();

    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Your cart is currently empty.";
      list.append(empty);
      return;
    }

    items.forEach(product => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const info = document.createElement("div");
      info.className = "cart-item-info";

      const title = document.createElement("strong");
      title.textContent = product.name;

      const linePrice = document.createElement("p");
      linePrice.textContent = `${money(product.price)} × ${product.quantity}`;

      info.append(title, linePrice);

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", `Remove one ${product.name}`);
      minus.addEventListener("click", () => changeQuantity(product.id, -1));

      const quantity = document.createElement("span");
      quantity.className = "cart-item-quantity";
      quantity.textContent = String(product.quantity);

      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", `Add one ${product.name}`);
      plus.addEventListener("click", () => changeQuantity(product.id, 1));

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => removeFromCart(product.id));

      controls.append(minus, quantity, plus, remove);
      row.append(info, controls);
      list.append(row);
    });
  }

  function addToCart(id) {
    if (!findProduct(id)) return;

    const existing = cart.find(item => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1 });

    saveCart();
    renderCart();
    openCart();
  }

  function changeQuantity(id, change) {
    const item = cart.find(entry => entry.id === id);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) removeFromCart(id);
    else {
      saveCart();
      renderCart();
    }
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
  }

  function openCart() {
    const drawer = $("#cartDrawer") || $(".cart-drawer");
    const overlay = $("#cartOverlay") || $(".cart-overlay");

    if (drawer) {
      drawer.classList.add("open", "active");
      drawer.setAttribute("aria-hidden", "false");
    }
    if (overlay) overlay.classList.add("show", "active");
    document.body.classList.add("cart-open");
  }

  function closeCart() {
    const drawer = $("#cartDrawer") || $(".cart-drawer");
    const overlay = $("#cartOverlay") || $(".cart-overlay");

    if (drawer) {
      drawer.classList.remove("open", "active");
      drawer.setAttribute("aria-hidden", "true");
    }
    if (overlay) overlay.classList.remove("show", "active");
    document.body.classList.remove("cart-open");
  }

  function renderCheckoutSummary() {
    const { items, total } = cartTotals();
    const summary = $("#checkoutItems");
    const totalElement = $("#checkoutTotal");

    if (summary) {
      summary.replaceChildren();

      if (!items.length) {
        summary.textContent = "Your cart is empty.";
      } else {
        items.forEach(product => {
          const line = document.createElement("p");
          line.className = "checkout-item";
          line.textContent = `${product.name} × ${product.quantity} — ${money(product.price * product.quantity)}`;
          summary.append(line);
        });
      }
    }

    if (totalElement) totalElement.textContent = money(total);
  }

  function showCheckout() {
    if (!cart.length) {
      alert("Your cart is empty. Please add a product first.");
      return;
    }

    renderCheckoutSummary();
    closeCart();

    const checkout = $("#checkoutSection") || $("#checkout") || $(".checkout-section");
    if (checkout) {
      checkout.hidden = false;
      checkout.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function hideCheckout() {
    const checkout = $("#checkoutSection") || $("#checkout") || $(".checkout-section");
    if (checkout) {
      checkout.hidden = true;
      $("#featured")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setupMobileMenu() {
    const menuButton = $("#menuToggle") || $("#menu-toggle") || $(".menu-toggle");
    const nav = $(".nav-menu") || $("#mainNav") || $("nav");

    if (!menuButton || !nav) return;

    menuButton.setAttribute("aria-expanded", "false");
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", nav).forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupCheckoutForm() {
    // The current index.html uses id="orderForm".
    const form = $("#orderForm") || $("#checkoutForm") || $("form[data-checkout-form]");
    if (!form) return;

    form.addEventListener("submit", event => {
      event.preventDefault();

      if (!cart.length) {
        alert("Your cart is empty.");
        return;
      }

      renderCheckoutSummary();

      const status = $("#paymentStatus");
      if (status) {
        status.textContent =
          "Order review only. No payment has been collected. Real payments are not enabled yet.";
      }

      alert(
        "Your order details are ready for review. This is a demo checkout only; no payment has been made or collected."
      );
    });
  }

  function init() {
    renderProducts();
    renderCart();
    setupMobileMenu();

    $("#cartButton")?.addEventListener("click", openCart);
    $("#cartBtn")?.addEventListener("click", openCart);
    $$("[data-open-cart], .cart-icon-btn").forEach(button => {
      button.addEventListener("click", openCart);
    });

    $("#closeCart")?.addEventListener("click", closeCart);
    $$("[data-close-cart], .cart-close").forEach(button => {
      button.addEventListener("click", closeCart);
    });

    $("#cartOverlay")?.addEventListener("click", closeCart);

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeCart();
    });

    $("#checkoutButton")?.addEventListener("click", showCheckout);
    $("#checkoutBtn")?.addEventListener("click", showCheckout);
    $$("[data-checkout]").forEach(button => {
      button.addEventListener("click", showCheckout);
    });

    $("#closeCheckout")?.addEventListener("click", hideCheckout);
    setupCheckoutForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
