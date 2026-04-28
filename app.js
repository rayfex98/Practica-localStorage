/* ══════════════════════════════════════════════════════
   DATOS: Array de productos en formato JSON
══════════════════════════════════════════════════════ */
const PRODUCTS = [
  {
    id: 1,
    name: "Cuaderno Clásico",
    description: "Tapa dura, 200 hojas, papel ivory.",
    price: 12000,
    emoji: "📓"
  },
  {
    id: 2,
    name: "Bolígrafo Fino",
    description: "Tinta negra, punta 0.5 mm, grip ergonómico.",
    price: 1500,
    emoji: "🖊️"
  },
  {
    id: 3,
    name: "Regla de Madera",
    description: "30 cm, borde metálico anti-desgaste.",
    price: 1000,
    emoji: "📏"
  },
  {
    id: 4,
    name: "Resaltadores Pastel",
    description: "Set x4 colores suaves, tinta al agua.",
    price: 2500,
    emoji: "🖍️"
  }
];

/* ══════════════════════════════════════════════════════
   CLAVE DE localStorage
══════════════════════════════════════════════════════ */
const STORAGE_KEY = "carrito";

/* ══════════════════════════════════════════════════════
   1. INICIALIZAR / LEER CARRITO DESDE localStorage
   ─────────────────────────────────────────────────────
   Intenta leer el carrito guardado en localStorage.
   Si no existe (primera visita), devuelve un array vacío.
══════════════════════════════════════════════════════ */
function loadCart() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

/* ══════════════════════════════════════════════════════
   2. GUARDAR CARRITO EN localStorage
   ─────────────────────────────────────────────────────
   Serializa el array `cart` como JSON y lo persiste.
══════════════════════════════════════════════════════ */
function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

/* ══════════════════════════════════════════════════════
   3. AGREGAR PRODUCTO AL CARRITO
   ─────────────────────────────────────────────────────
   Recibe el id del producto.
   · Si ya existe en el carrito → incrementa la cantidad.
   · Si no existe → agrega un nuevo ítem con cantidad 1.
   Luego guarda y refresca la UI.
══════════════════════════════════════════════════════ */
function addToCart(productId) {
  const cart    = loadCart();
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
  }

  saveCart(cart);
  renderCart();
  animateBadge();
}

/* ══════════════════════════════════════════════════════
   4. ELIMINAR UN PRODUCTO DEL CARRITO
   ─────────────────────────────────────────────────────
   Filtra el array eliminando el ítem con el id dado,
   guarda el resultado y refresca la UI.
══════════════════════════════════════════════════════ */
function removeFromCart(productId) {
  let cart = loadCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  renderCart();
}

/* ══════════════════════════════════════════════════════
   5. VACIAR EL CARRITO COMPLETO
   ─────────────────────────────────────────────────────
   Elimina la clave del localStorage y refresca la UI.
══════════════════════════════════════════════════════ */
function clearCart() {
  localStorage.removeItem(STORAGE_KEY);
  renderCart();
}

/* ══════════════════════════════════════════════════════
   6. RENDERIZAR EL CARRITO EN EL PANEL LATERAL
   ─────────────────────────────────────────────────────
   Lee el carrito, construye los ítems del DOM y
   actualiza el badge con la cantidad total de unidades.
══════════════════════════════════════════════════════ */
function renderCart() {
  const cart     = loadCart();
  const list     = document.getElementById("cart-list");
  const badge    = document.getElementById("cart-count");
  const totalEl  = document.getElementById("cart-total");

  // Limpiar lista anterior
  list.innerHTML = "";

  if (cart.length === 0) {
    list.innerHTML = '<li class="cart-empty">El carrito está vacío.</li>';
    badge.classList.add("hidden");
    totalEl.textContent = "$0";
    return;
  }

  // Calcular totales
  let totalUnits = 0;
  let totalPrice = 0;

  cart.forEach(item => {
    totalUnits += item.quantity;
    totalPrice += item.price * item.quantity;

    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div class="cart-item__info">
        <p class="cart-item__name">${item.name}</p>
        <p class="cart-item__meta">
          ${item.quantity} × $${item.price.toLocaleString("es-AR")}
        </p>
      </div>
      <button
        class="cart-item__remove"
        onclick="removeFromCart(${item.id})"
        aria-label="Eliminar ${item.name}"
      >✕</button>
    `;
    list.appendChild(li);
  });

  // Actualizar badge y total
  badge.textContent = totalUnits;
  badge.classList.remove("hidden");
  totalEl.textContent = `$${totalPrice.toLocaleString("es-AR")}`;
}

/* ══════════════════════════════════════════════════════
   7. ABRIR / CERRAR EL PANEL DEL CARRITO
   ─────────────────────────────────────────────────────
   Alterna las clases CSS que animan el panel y el overlay.
══════════════════════════════════════════════════════ */
function toggleCart() {
  const panel   = document.getElementById("cart-panel");
  const overlay = document.getElementById("overlay");

  const isOpen = panel.classList.toggle("open");
  overlay.classList.toggle("active", isOpen);
  panel.setAttribute("aria-hidden", !isOpen);
}

/* ══════════════════════════════════════════════════════
   8. ANIMAR EL BADGE AL AGREGAR UN PRODUCTO
   ─────────────────────────────────────────────────────
   Aplica una micro-animación de escala al badge para
   dar feedback visual al usuario.
══════════════════════════════════════════════════════ */
function animateBadge() {
  const badge = document.getElementById("cart-count");
  badge.style.transform = "scale(1.5)";
  setTimeout(() => { badge.style.transform = "scale(1)"; }, 200);
}

/* ══════════════════════════════════════════════════════
   9. RENDERIZAR EL CATÁLOGO DE PRODUCTOS
   ─────────────────────────────────────────────────────
   Recorre el array PRODUCTS y crea una tarjeta por cada
   producto en el DOM, enlazando addToCart() con onclick.
══════════════════════════════════════════════════════ */
function renderProducts() {
  const grid = document.getElementById("product-grid");

  PRODUCTS.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-card__img" aria-hidden="true">${product.emoji}</div>
      <div class="product-card__body">
        <p class="product-card__name">${product.name}</p>
        <p class="product-card__desc">${product.description}</p>
        <p class="product-card__price">$${product.price.toLocaleString("es-AR")}</p>
        <button
          class="btn btn--primary"
          onclick="addToCart(${product.id})"
        >Agregar al carrito</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ══════════════════════════════════════════════════════
   PUNTO DE ENTRADA — ejecuta al cargar la página
══════════════════════════════════════════════════════ */
renderProducts();   // Dibuja los productos en la grilla
renderCart();       // Sincroniza el badge con localStorage
