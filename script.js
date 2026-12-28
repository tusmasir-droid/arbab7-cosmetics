const products = [
  {
    id: "hi-quin-4",
    name: "كريم هاي كوين 4% (Hi Quin)",
    category: "western",
    categoryLabel: "ماركة عالمية غربية",
    description: "كريم للعناية بالبشرة والمساعدة على توحيد مظهر لونها والتعامل مع مظهر الكلف والتصبغات البنية والنمش.",
    monogram: "هـ"
  },
  {
    id: "ordinary-glycolic-7",
    name: "تونر حمض الجليكوليك 7% من ذا أوردينري",
    category: "western",
    categoryLabel: "ماركة عالمية غربية",
    description: "محلول مائي مقشّر بلطف، يساعد على تجديد مظهر البشرة واستعادة إشراقها وتوحيد لونها.",
    monogram: "ت"
  },
  {
    id: "cerave-vitamin-c",
    name: "سيروم فيتامين سي من سيرافي",
    category: "western",
    categoryLabel: "ماركة عالمية غربية",
    description: "سيروم فيتامين سي بتركيز 10% مضاد للأكسدة، للمساعدة على إشراق البشرة الباهتة، بتركيبة تحتوي على السيراميد.",
    monogram: "س"
  },
  {
    id: "sudanese-dalka",
    name: "دلكة المحلب والبرتغال السودانية",
    category: "sudanese",
    categoryLabel: "إنتاج سوداني",
    description: "دلكة طبيعية معطرة لتنعيم الجسم وتقشيره ومنحه لمعانًا وعطرًا مميزًا.",
    monogram: "د"
  },
  {
    id: "khumrat-al-dafra",
    name: "خمرة الضفرة الفاخرة",
    category: "sudanese",
    categoryLabel: "إنتاج سوداني",
    description: "تحضير عطري سوداني تقليدي للعروس، برائحة فاخرة وثبات طويل.",
    monogram: "خ"
  },
  {
    id: "eastern-radiance-set",
    name: "مجموعة النضارة الشرقية المتكاملة",
    category: "eastern",
    categoryLabel: "شرقي",
    description: "مستخلصات زيوت عطرية وخلطات طبيعية للعناية المكثفة ومنح البشرة مظهرًا أكثر نضارة.",
    monogram: "ن"
  }
];

const grid = document.querySelector("#productGrid");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const filters = [...document.querySelectorAll(".filter")];
const cartCount = document.querySelector("#cartCount");
const cartDrawer = document.querySelector("#cartDrawer");
const cartBackdrop = document.querySelector("#cartBackdrop");
const cartItems = document.querySelector("#cartItems");
const cartEmpty = document.querySelector("#cartEmpty");
const toast = document.querySelector("#toast");

let activeFilter = "all";
let cart = new Map();
try {
  cart = new Map(JSON.parse(localStorage.getItem("arbab-cart") || "[]"));
} catch {
  cart = new Map();
}

function normalize(text) {
  return text.toLowerCase().replace(/[ً-ٰٟ]/g, "").trim();
}

function renderProducts() {
  const query = normalize(searchInput.value);
  const visible = products.filter((product) => {
    const inCategory = activeFilter === "all" || product.category === activeFilter;
    const inSearch = !query || normalize(`${product.name} ${product.description} ${product.categoryLabel}`).includes(query);
    return inCategory && inSearch;
  });

  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-visual ${product.category}" aria-hidden="true">
        <div class="product-monogram">${product.monogram}</div>
      </div>
      <div class="product-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <button class="add-button" type="button" data-add="${product.id}">إضافة إلى السلة</button>
      </div>
    </article>
  `).join("");

  emptyState.hidden = visible.length !== 0;
}

function saveCart() {
  localStorage.setItem("arbab-cart", JSON.stringify([...cart.entries()]));
}

function renderCart() {
  const entries = [...cart.entries()]
    .map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }))
    .filter((entry) => entry.product && entry.quantity > 0);

  cartCount.textContent = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  cartEmpty.hidden = entries.length !== 0;
  cartItems.innerHTML = entries.map(({ product, quantity }) => `
    <article class="cart-item">
      <div>
        <h3>${product.name}</h3>
        <small>${product.categoryLabel}</small>
      </div>
      <div class="quantity" aria-label="كمية ${product.name}">
        <button type="button" data-change="${product.id}" data-delta="1" aria-label="زيادة الكمية">+</button>
        <strong>${quantity}</strong>
        <button type="button" data-change="${product.id}" data-delta="-1" aria-label="إنقاص الكمية">−</button>
      </div>
    </article>
  `).join("");
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setFilter(filter, scroll = false) {
  activeFilter = filter;
  filters.forEach((button) => button.classList.toggle("active", button.dataset.filter === filter));
  renderProducts();
  if (scroll) document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
}

filters.forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.filter)));
document.querySelectorAll("[data-filter-link]").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filterLink, true));
});

searchInput.addEventListener("input", renderProducts);
document.querySelector("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  renderProducts();
  document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.add);
  cart.set(product.id, (cart.get(product.id) || 0) + 1);
  saveCart();
  renderCart();
  showToast(`أُضيف «${product.name}» إلى السلة`);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const id = button.dataset.change;
  const next = (cart.get(id) || 0) + Number(button.dataset.delta);
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  saveCart();
  renderCart();
});

function openCart() {
  cartBackdrop.hidden = false;
  cartDrawer.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#closeCart").focus();
}

function closeCart() {
  cartBackdrop.hidden = true;
  cartDrawer.hidden = true;
  document.body.style.overflow = "";
  document.querySelector("#openCart").focus();
}

document.querySelector("#openCart").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartDrawer.hidden) closeCart();
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
