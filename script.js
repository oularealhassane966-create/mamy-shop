const products = [
  { id: 1, name: "Robe Éclipse", category: "Femmes", price: 185000, tag: "Nouveau", image: "assets/dress.svg" },
  { id: 2, name: "Chemise Palazzo", category: "Femmes", price: 145000, tag: "Tendance", image: "assets/blouse.svg" },
  { id: 3, name: "Blazer Signature", category: "Hommes", price: 260000, tag: "Essentiel", image: "assets/blazer.svg" },
  { id: 4, name: "Sac Auré", category: "Accessoires", price: 120000, tag: "Nouveau", image: "assets/bag.svg" },
  { id: 5, name: "Ensemble Solaire", category: "Femmes", price: 210000, tag: "-15%", image: "assets/set.svg" },
  { id: 6, name: "Veste Urbane", category: "Hommes", price: 195000, tag: "Tendance", image: "assets/jacket.svg" },
  { id: 7, name: "Lunettes Nova", category: "Accessoires", price: 85000, tag: "Essentiel", image: "assets/glasses.svg" },
  { id: 8, name: "Pantalon Élégance", category: "Femmes", price: 135000, tag: "Nouveau", image: "assets/trousers.svg" }
];

let cart = JSON.parse(localStorage.getItem("mamyShopCart") || "[]");
let activeCategory = "Tout";

const grid = document.querySelector("#product-grid");
const count = document.querySelector("#product-count");
const cartPanel = document.querySelector("#cart-panel");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const checkoutButton = document.querySelector("#checkout-button");

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR").format(value) + " GNF";
}

function renderProducts() {
  const visible = activeCategory === "Tout"
    ? products
    : products.filter(product => product.category === activeCategory);

  count.textContent = `${visible.length} article${visible.length > 1 ? "s" : ""}`;
  grid.innerHTML = visible.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" type="button" data-id="${product.id}" aria-label="Ajouter ${product.name} au panier">+</button>
      </div>
      <div class="product-info">
        <div>
          <h3>${product.name}</h3>
          <p>${product.category}</p>
        </div>
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("mamyShopCart", JSON.stringify(cart));
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  openCart();
}

function changeQuantity(id, delta) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = quantity;

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Votre panier est vide.</p>';
    cartTotal.textContent = "0 GNF";
    checkoutButton.disabled = true;
    return;
  }

  cartItems.innerHTML = cart.map(entry => {
    const product = products.find(item => item.id === entry.id);
    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}" />
        <div>
          <h3>${product.name}</h3>
          <p>${formatPrice(product.price)}</p>
          <div class="quantity">
            <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Réduire la quantité">−</button>
            <span>${entry.quantity}</span>
            <button type="button" data-action="increase" data-id="${product.id}" aria-label="Augmenter la quantité">+</button>
          </div>
        </div>
        <strong>${formatPrice(product.price * entry.quantity)}</strong>
      </div>
    `;
  }).join("");

  const total = cart.reduce((sum, entry) => {
    const product = products.find(item => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = false;
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

grid.addEventListener("click", event => {
  const button = event.target.closest(".quick-add");
  if (button) addToCart(Number(button.dataset.id));
});

document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".category.active")?.classList.remove("active");
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderProducts();
  });
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  changeQuantity(Number(button.dataset.id), button.dataset.action === "increase" ? 1 : -1);
});

document.querySelector("#cart-button").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.querySelector("#menu-button").addEventListener("click", event => {
  const nav = document.querySelector("#main-nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll("#main-nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector("#main-nav").classList.remove("open");
    document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
  });
});

checkoutButton.addEventListener("click", () => {
  const lines = cart.map(entry => {
    const product = products.find(item => item.id === entry.id);
    return `• ${product.name} x${entry.quantity} — ${formatPrice(product.price * entry.quantity)}`;
  });
  const total = cart.reduce((sum, entry) => {
    const product = products.find(item => item.id === entry.id);
    return sum + product.price * entry.quantity;
  }, 0);
  const message = `Bonjour MAMY_SHOP,\nJe souhaite commander :\n\n${lines.join("\n")}\n\nTotal : ${formatPrice(total)}`;
  window.open(`https://wa.me/224627778026?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

renderProducts();
renderCart();
