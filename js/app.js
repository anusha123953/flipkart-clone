const API_URL = "http://localhost:5000/api/products";

// CART FUNCTIONS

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
        count.textContent = getCart().reduce(
            (sum, item) => sum + item.quantity, 0
        );
    }
}

// FETCH PRODUCTS FROM MONGODB

async function loadProducts() {
    const container = document.getElementById("products");

    try {
        if (container) {
            container.innerHTML = "<h3>Loading products...</h3>";
        }

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        products.splice(
            0,
            products.length,
            ...data.map(product => ({
                ...product,
                id: String(product._id)
            }))
        );

        displayProducts();
        displayProductDetails();
        displayCart();

    } catch (error) {
        console.error("Product loading error:", error);

        if (container) {
            container.innerHTML =
                "<h3>Unable to load products. Please try again.</h3>";
        }
    }
}

// DISPLAY PRODUCTS

function displayProducts(list = products) {
    const container = document.getElementById("products");

    if (!container) return;

    container.innerHTML = list.map(product => `
        <div class="card">
            <img src="${product.image}" alt="${product.name}">

            <h3>${product.name}</h3>

            <p>₹${Number(product.price).toLocaleString("en-IN")}</p>

            <button onclick="viewProduct('${product.id}')">
                View Details
            </button>

            <button onclick="addToCart('${product.id}')">
                Add to Cart
            </button>
        </div>
    `).join("");
}

// VIEW PRODUCT

function viewProduct(id) {
    window.location.href = `product.html?id=${encodeURIComponent(id)}`;
}

// PRODUCT DETAILS

function displayProductDetails() {
    const container = document.getElementById("product-details");

    if (!container) return;

    const id = new URLSearchParams(location.search).get("id");

    const product = products.find(
        item => String(item.id) === String(id)
    );

    if (!product) {
        container.innerHTML = "<h2>Product not found</h2>";
        return;
    }

    container.innerHTML = `
        <img src="${product.image}" alt="${product.name}">

        <h2>${product.name}</h2>

        <h3>₹${Number(product.price).toLocaleString("en-IN")}</h3>

        <p>${product.description}</p>

        <button onclick="addToCart('${product.id}')">
            Add to Cart
        </button>
    `;
}

// ADD TO CART

function addToCart(id) {
    const cart = getCart();

    const existing = cart.find(
        item => String(item.id) === String(id)
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: String(id),
            quantity: 1
        });
    }

    saveCart(cart);

    alert("Product added to cart!");
}

// DISPLAY CART

function displayCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = "<h3>Your cart is empty!</h3>";

        const totalElement = document.getElementById("cart-total");

        if (totalElement) totalElement.textContent = "";

        return;
    }

    let total = 0;

    container.innerHTML = cart.map(item => {
        const product = products.find(
            p => String(p.id) === String(item.id)
        );

        if (!product) return "";

        total += product.price * item.quantity;

        return `
            <div class="cart-row">

                <div>
                    <h3>${product.name}</h3>

                    <p>₹${Number(product.price).toLocaleString("en-IN")}</p>
                </div>

                <div>
                    <button onclick="changeQuantity('${product.id}', -1)">-</button>

                    ${item.quantity}

                    <button onclick="changeQuantity('${product.id}', 1)">+</button>

                    <button onclick="removeItem('${product.id}')">
                        Remove
                    </button>
                </div>

            </div>
        `;
    }).join("");

    const totalElement = document.getElementById("cart-total");

    if (totalElement) {
        totalElement.textContent =
            `Total: ₹${total.toLocaleString("en-IN")}`;
    }
}

// CHANGE QUANTITY

function changeQuantity(id, amount) {
    const cart = getCart();

    const item = cart.find(
        p => String(p.id) === String(id)
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        saveCart(cart.filter(
            p => String(p.id) !== String(id)
        ));
    } else {
        saveCart(cart);
    }

    displayCart();
}

// REMOVE CART ITEM

function removeItem(id) {
    const cart = getCart().filter(
        item => String(item.id) !== String(id)
    );

    saveCart(cart);
    displayCart();
}

// SEARCH PRODUCTS

const searchInput = document.getElementById("search");

if (searchInput) {
    searchInput.addEventListener("input", event => {
        const query = event.target.value.toLowerCase();

        const filtered = products.filter(product =>
            product.name.toLowerCase().includes(query)
        );

        displayProducts(filtered);
    });
}

// INITIALIZE

updateCartCount();
loadProducts();