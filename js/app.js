
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = document.getElementById("cart-count");
  if (count) {
    count.textContent = getCart().reduce((sum, item) => sum + item.quantity, 0);
  }
}

function addToCart(id) {
  const cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart(cart);
  alert("Product added to cart!");
}

function displayProducts(list = products) {
  const container = document.getElementById("products");
  if (!container) return;

  container.innerHTML = list.map(product => `
    <div class="card">
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>₹${product.price.toLocaleString("en-IN")}</p>
      <button onclick="viewProduct(${product.id})">View Details</button>
      <button onclick="addToCart(${product.id})">Add to Cart</button>
    </div>
  `).join("");
}

function viewProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

function displayProductDetails() {
  const container = document.getElementById("product-details");
  if (!container) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const product = products.find(item => item.id === id);

  if (!product) {
    container.innerHTML = "<h2>Product not found</h2>";
    return;
  }

  container.innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <h2>${product.name}</h2>
    <h3>₹${product.price.toLocaleString("en-IN")}</h3>
    <p>${product.description}</p>
    <button onclick="addToCart(${product.id})">Add to Cart</button>
  `;
}

function displayCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = "<h3>Your cart is empty!</h3>";
    document.getElementById("cart-total").textContent = "";
    return;
  }

  let total = 0;

  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    total += product.price * item.quantity;

    return `
      <div class="cart-row">
        <div>
          <h3>${product.name}</h3>
          <p>₹${product.price.toLocaleString("en-IN")}</p>
        </div>
        <div>
          <button onclick="changeQuantity(${product.id}, -1)">-</button>
          ${item.quantity}
          <button onclick="changeQuantity(${product.id}, 1)">+</button>
          <button onclick="removeItem(${product.id})">Remove</button>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("cart-total").textContent =
    `Total: ₹${total.toLocaleString("en-IN")}`;
}

function changeQuantity(id, amount) {
  const cart = getCart();
  const item = cart.find(p => p.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    saveCart(cart.filter(p => p.id !== id));
  } else {
    saveCart(cart);
  }

  displayCart();
}

function removeItem(id) {
  saveCart(getCart().filter(item => item.id !== id));
  displayCart();
}

const searchInput = document.getElementById("search");

if (searchInput) {
  searchInput.addEventListener("input", event => {
    const query = event.target.value.toLowerCase();
    displayProducts(products.filter(product =>
      product.name.toLowerCase().includes(query)
    ));
  });
}

updateCartCount();
displayProducts();
displayProductDetails();
displayCart();
