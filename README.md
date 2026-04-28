# Practica localStorage — Carrito de Compras

Práctica de desarrollo web que implementa un carrito de compras persistente usando `localStorage`. El objetivo es aprender a modularizar la lógica en funciones JavaScript y a mantener el estado de la aplicación entre sesiones del navegador.

---

## Tecnologías utilizadas

| Tecnología | Rol |
|---|---|
| HTML5 | Estructura semántica de la página |
| CSS3 (Vanilla) | Estilos y animaciones |
| JavaScript (ES6) | Lógica del carrito y manipulación del DOM |
| localStorage | Persistencia de datos en el navegador |

---

## Estructura del proyecto

```
Practica-localStorage/
├── index.html   ← Estructura de la página
├── styles.css   ← Estilos y variables CSS
└── app.js       ← Datos de productos y lógica del carrito
```

---

## ¿Qué es localStorage?

`localStorage` es una API del navegador que permite guardar datos como **pares clave-valor** de forma persistente, es decir, la información no desaparece cuando el usuario cierra la pestaña o el navegador.

```
localStorage
  └── "carrito"  →  '[{"id":1,"name":"...","price":12000,"quantity":2}]'
```

Los datos se guardan siempre como **texto (string)**. Por eso usamos dos métodos de conversión:

- `JSON.stringify(array)` → convierte el array a string para **guardarlo**
- `JSON.parse(string)` → convierte el string de vuelta a array para **leerlo**

---

## Datos: el array de productos

En `app.js` los productos están definidos como un **array de objetos JSON** dentro de una constante:

```js
const PRODUCTS = [
  {
    id: 1,
    name: "Cuaderno Clásico",
    description: "Tapa dura, 200 hojas, papel ivory.",
    price: 12000,
    emoji: "📓"
  },
  // ... más productos
];
```

Cada objeto tiene las propiedades: `id`, `name`, `description`, `price` y `emoji`. Esta estructura funciona como una base de datos liviana dentro del propio JavaScript.

---

## Funciones del carrito

El archivo `app.js` organiza toda la lógica en **9 funciones independientes**, cada una con una única responsabilidad. Este principio se conoce como **modularidad**.

---

### 1. `loadCart()`

**¿Qué hace?** Lee el carrito guardado en `localStorage`. Si no existe ninguno (primera visita), devuelve un array vacío.

```js
function loadCart() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}
```

**Paso a paso:**
1. `localStorage.getItem("carrito")` intenta traer el valor guardado.
2. Si existe (`stored` no es `null`), lo convierte de string a array con `JSON.parse()`.
3. Si no existe, devuelve `[]` (array vacío).

**¿Cuándo se llama?** Al inicio de la página y al principio de casi todas las demás funciones, para siempre trabajar con el estado más actualizado.

---

### 2. `saveCart(cart)`

**¿Qué hace?** Persiste el array del carrito en `localStorage`.

```js
function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}
```

**Paso a paso:**
1. Recibe el array `cart` como parámetro.
2. `JSON.stringify(cart)` lo convierte a string.
3. `localStorage.setItem("carrito", ...)` lo guarda bajo la clave `"carrito"`.

**Importante:** Esta función siempre se llama después de modificar el carrito (agregar, eliminar o vaciar).

---

### 3. `addToCart(productId)`

**¿Qué hace?** Agrega un producto al carrito. Si ya estaba, incrementa su cantidad en 1.

```js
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
```

**Paso a paso:**
1. Carga el carrito actual con `loadCart()`.
2. Busca el producto en `PRODUCTS` usando `.find()`.
3. Verifica si el producto ya está en el carrito.
   - Si **existe** → suma 1 a `quantity`.
   - Si **no existe** → lo agrega como nuevo objeto con `quantity: 1`.
4. Guarda, refresca la UI y anima el badge.

**Se llama desde:** El botón de cada tarjeta de producto via `onclick="addToCart(id)"`.

---

### 4. `removeFromCart(productId)`

**¿Qué hace?** Elimina un producto del carrito por completo (independientemente de su cantidad).

```js
function removeFromCart(productId) {
  let cart = loadCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  renderCart();
}
```

**Paso a paso:**
1. Carga el carrito.
2. Usa `.filter()` para crear un nuevo array **sin** el ítem cuyo `id` coincide.
3. Guarda el nuevo array y refresca la UI.

**Concepto clave:** `.filter()` no modifica el array original; devuelve uno nuevo con solo los elementos que cumplen la condición.

---

### 5. `clearCart()`

**¿Qué hace?** Elimina completamente el carrito de `localStorage`.

```js
function clearCart() {
  localStorage.removeItem(STORAGE_KEY);
  renderCart();
}
```

**Paso a paso:**
1. `localStorage.removeItem("carrito")` borra la clave entera del almacenamiento.
2. Llama a `renderCart()`, que al encontrar un carrito vacío muestra el mensaje correspondiente.

**Se llama desde:** El botón "Vaciar carrito" en el panel lateral.

---

### 6. `renderCart()`

**¿Qué hace?** Es la función principal de la UI del carrito. Lee el estado actual y actualiza todo el panel lateral: lista de ítems, badge del ícono y total.

```js
function renderCart() {
  const cart    = loadCart();
  const list    = document.getElementById("cart-list");
  const badge   = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");

  list.innerHTML = "";

  if (cart.length === 0) {
    list.innerHTML = '<li class="cart-empty">El carrito está vacío.</li>';
    badge.classList.add("hidden");
    totalEl.textContent = "$0";
    return;
  }

  // ... construye los ítems y calcula el total
}
```

**Paso a paso:**
1. Carga el carrito y obtiene referencias a los elementos del DOM.
2. Limpia la lista anterior (`innerHTML = ""`).
3. Si el carrito está vacío → muestra mensaje y oculta el badge.
4. Si hay ítems → crea un `<li>` por cada producto con su nombre, cantidad, precio y botón de eliminar.
5. Actualiza el badge con las unidades totales y el total en pesos.

**Concepto clave:** Esta función **lee** el estado y **dibuja** la UI. Nunca modifica el carrito directamente.

---

### 7. `toggleCart()`

**¿Qué hace?** Abre o cierra el panel lateral del carrito alternando clases CSS.

```js
function toggleCart() {
  const panel   = document.getElementById("cart-panel");
  const overlay = document.getElementById("overlay");

  const isOpen = panel.classList.toggle("open");
  overlay.classList.toggle("active", isOpen);
  panel.setAttribute("aria-hidden", !isOpen);
}
```

**Paso a paso:**
1. `classList.toggle("open")` agrega la clase si no está, la quita si está. Devuelve `true` si quedó abierto.
2. Sincroniza el overlay (fondo oscuro) con el mismo estado.
3. Actualiza `aria-hidden` para accesibilidad.

**Se llama desde:** El ícono del carrito en el header y el botón de cierre (`×`) del panel.

---

### 8. `animateBadge()`

**¿Qué hace?** Aplica una micro-animación de escala al badge del carrito para dar feedback visual inmediato al usuario.

```js
function animateBadge() {
  const badge = document.getElementById("cart-count");
  badge.style.transform = "scale(1.5)";
  setTimeout(() => { badge.style.transform = "scale(1)"; }, 200);
}
```

**Paso a paso:**
1. Escala el badge a 1.5× su tamaño.
2. Después de 200ms, vuelve a su tamaño normal con `setTimeout()`.

**Concepto clave:** Las micro-animaciones mejoran la experiencia del usuario (UX) porque confirman visualmente que una acción ocurrió.

---

### 9. `renderProducts()`

**¿Qué hace?** Genera dinámicamente todas las tarjetas de productos en el catálogo, recorriendo el array `PRODUCTS`.

```js
function renderProducts() {
  const grid = document.getElementById("product-grid");

  PRODUCTS.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-card__img">${product.emoji}</div>
      <div class="product-card__body">
        <p class="product-card__name">${product.name}</p>
        <p class="product-card__desc">${product.description}</p>
        <p class="product-card__price">$${product.price.toLocaleString("es-AR")}</p>
        <button onclick="addToCart(${product.id})">Agregar al carrito</button>
      </div>
    `;
    grid.appendChild(card);
  });
}
```

**Paso a paso:**
1. Obtiene la referencia al contenedor `#product-grid`.
2. Recorre cada producto del array con `.forEach()`.
3. Crea un elemento `<article>` y construye su HTML interno con los datos del producto.
4. El botón "Agregar al carrito" tiene `onclick="addToCart(product.id)"` con el id real del producto.
5. Agrega la tarjeta al DOM con `.appendChild()`.

---

## Flujo completo de la aplicación

```
Página carga
    │
    ├── renderProducts()  → dibuja el catálogo desde PRODUCTS[]
    └── renderCart()      → revisa localStorage
            │
            ├── Tiene datos  → restaura el carrito anterior
            └── Sin datos    → muestra carrito vacío

Usuario hace clic en "Agregar al carrito"
    │
    └── addToCart(id)
            ├── loadCart()        → lee estado actual
            ├── Modifica el array (agrega o suma cantidad)
            ├── saveCart()        → persiste en localStorage
            ├── renderCart()      → actualiza la UI
            └── animateBadge()    → feedback visual

Usuario cierra y vuelve a abrir el navegador
    │
    └── renderCart() → loadCart() encuentra los datos en localStorage
                        → el carrito se restaura automáticamente
```

---

## Conceptos aprendidos

- **localStorage**: persistencia de datos en el navegador sin servidor
- **JSON.stringify / JSON.parse**: conversión entre objetos y strings
- **Modularidad**: dividir la lógica en funciones con una sola responsabilidad
- **Manipulación del DOM**: crear y modificar elementos HTML desde JavaScript
- **Array methods**: `.find()`, `.filter()`, `.forEach()` para trabajar con datos
- **onclick en HTML**: enlazar eventos del DOM directamente con funciones JS
- **Micro-animaciones**: mejorar la experiencia del usuario con feedback visual
