// Product data with image URLs
const products = [
  {
    id: 1,
    name: "Laptop",
    category: "Electronics",
    price: 1200,
    stock: 5,
    rating: 4.5,
    image: "images/laptop.jpg",
    emoji: "💻",
  },
  {
    id: 2,
    name: "Phone",
    category: "Electronics",
    price: 800,
    stock: 10,
    rating: 4.7,
    image: "images/phone.jpg",
    emoji: "📱",
  },
  {
    id: 3,
    name: "Shirt",
    category: "Clothing",
    price: 40,
    stock: 25,
    rating: 4.0,
    image: "images/shirt.jpg",
    emoji: "👕",
  },
  {
    id: 4,
    name: "Shoes",
    category: "Clothing",
    price: 60,
    stock: 15,
    rating: 4.3,
    image: "images/shoes.jpg",
    emoji: "👟",
  },
  {
    id: 5,
    name: "Book",
    category: "Stationery",
    price: 20,
    stock: 30,
    rating: 4.8,
    image: "images/book.jpg",
    emoji: "📚",
  },
];

// Cart data
let cart = [];

// DOM elements
const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const sortBtn = document.getElementById("sortBtn");
const sortDropdown = document.getElementById("sortDropdown");
const sortOptions = document.querySelectorAll(".sort-option");
const sortValue = document.getElementById("sortValue");
const cartIcon = document.getElementById("cartIcon");
const cartSidebar = document.getElementById("cartSidebar");
const cartClose = document.getElementById("cartClose");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const overlay = document.getElementById("overlay");
const notification = document.getElementById("notification");

// State
let currentCategory = "all";
let currentSort = "default";
let searchTerm = "";

// Initialize
function init() {
  renderProducts();
  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  // Search
  searchInput.addEventListener("input", handleSearch);

  // Filter
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", handleFilter);
  });

  // Sort
  sortBtn.addEventListener("click", toggleSortDropdown);
  sortOptions.forEach((option) => {
    option.addEventListener("click", handleSort);
  });

  // Cart
  cartIcon.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  // Close sort dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (!sortBtn.contains(e.target) && !sortDropdown.contains(e.target)) {
      sortDropdown.classList.remove("show");
    }
  });
}

// Render products
function renderProducts() {
  let filteredProducts = [...products];

  // Apply category filter
  if (currentCategory !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) => product.category === currentCategory
    );
  }

  // Apply search filter
  if (searchTerm) {
    filteredProducts = filteredProducts.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // Apply sorting
  switch (currentSort) {
    case "price-asc":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      filteredProducts.sort((a, b) => b.rating - a.rating);
      break;
  }

  // Clear products grid
  productsGrid.innerHTML = "";

  // Render each product
  filteredProducts.forEach((product) => {
    const productCard = createProductCard(product);
    productsGrid.appendChild(productCard);
  });

  // Show message if no products found
  if (filteredProducts.length === 0) {
    productsGrid.innerHTML =
      '<div class="empty-cart" style="grid-column: 1/-1;">No products found</div>';
  }
}

// Create product card
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  // Generate star rating
  let stars = "";
  const fullStars = Math.floor(product.rating);
  const hasHalfStar = product.rating % 1 >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars += "★";
  }
  if (hasHalfStar) {
    stars += "☆";
  }

  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${
    product.name
  }" onerror="this.style.display='none'; this.parentElement.innerHTML='${
    product.emoji
  }'; this.parentElement.style.fontSize='3rem';">
    </div>
    <div class="product-info">
      <h3 class="product-name">${product.name}</h3>
      <div class="product-price">$${product.price}</div>
      <div class="product-details">
        <span class="product-stock">Stock: ${product.stock}</span>
        <span class="product-rating">
          <span class="stars">${stars}</span> ${product.rating}
        </span>
      </div>
      <button class="add-to-cart ${product.stock === 0 ? "out-of-stock" : ""}" 
              data-id="${product.id}" 
              ${product.stock === 0 ? "disabled" : ""}>
        ${product.stock === 0 ? "Out of Stock" : "Add to Cart"}
      </button>
    </div>
  `;

  // Add event listener to add to cart button
  const addToCartBtn = card.querySelector(".add-to-cart");
  if (product.stock > 0) {
    addToCartBtn.addEventListener("click", () => addToCart(product.id));
  }

  return card;
}

// Handle search
function handleSearch() {
  searchTerm = searchInput.value;
  renderProducts();
}

// Handle filter
function handleFilter(e) {
  // Update active state
  filterBtns.forEach((btn) => btn.classList.remove("active"));
  e.target.classList.add("active");

  // Update current category
  currentCategory = e.target.dataset.category;
  renderProducts();
}

// Toggle sort dropdown
function toggleSortDropdown() {
  sortDropdown.classList.toggle("show");
}

// Handle sort
function handleSort(e) {
  // Update sort value
  sortValue.textContent = e.target.textContent;

  // Update current sort
  currentSort = e.target.dataset.sort;

  // Close dropdown
  sortDropdown.classList.remove("show");

  // Re-render products
  renderProducts();
}

// Add to cart
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);

  // Check if product is already in cart
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    // Increase quantity if already in cart
    if (existingItem.quantity < product.stock) {
      existingItem.quantity++;
      showNotification(`Added another ${product.name} to cart`);
    } else {
      showNotification(
        `Sorry, only ${product.stock} ${product.name}(s) available`,
        "warning"
      );
      return;
    }
  } else {
    // Add new item to cart
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image,
      emoji: product.emoji,
    });
    showNotification(`${product.name} added to cart`);
  }

  // Update cart UI
  updateCartUI();
}

// Update cart UI
function updateCartUI() {
  // Update cart count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;

  // Update cart items
  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
  } else {
    cartItems.innerHTML = "";
    cart.forEach((item) => {
      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";
      cartItem.innerHTML = `
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.parentElement.innerHTML='${item.emoji}'; this.parentElement.style.fontSize='1.5rem';">
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${item.price}</div>
          <div class="cart-item-quantity">
            <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
            <span class="quantity-value">${item.quantity}</span>
            <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
          </div>
        </div>
      `;
      cartItems.appendChild(cartItem);

      // Add event listeners to quantity buttons
      const decreaseBtn = cartItem.querySelector('[data-action="decrease"]');
      const increaseBtn = cartItem.querySelector('[data-action="increase"]');

      decreaseBtn.addEventListener("click", () =>
        updateQuantity(item.id, "decrease")
      );
      increaseBtn.addEventListener("click", () =>
        updateQuantity(item.id, "increase")
      );
    });
  }

  // Update cart total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Update quantity
function updateQuantity(productId, action) {
  const product = products.find((p) => p.id === productId);
  const cartItem = cart.find((item) => item.id === productId);

  if (action === "increase") {
    if (cartItem.quantity < product.stock) {
      cartItem.quantity++;
    } else {
      showNotification(
        `Sorry, only ${product.stock} ${product.name}(s) available`,
        "warning"
      );
    }
  } else if (action === "decrease") {
    if (cartItem.quantity > 1) {
      cartItem.quantity--;
    } else {
      // Remove item from cart if quantity is 1
      cart = cart.filter((item) => item.id !== productId);
      showNotification(`${product.name} removed from cart`);
    }
  }

  updateCartUI();
}

// Open cart
function openCart() {
  cartSidebar.classList.add("open");
  overlay.classList.add("show");
}

// Close cart
function closeCart() {
  cartSidebar.classList.remove("open");
  overlay.classList.remove("show");
}

// Show notification
function showNotification(message, type = "success") {
  notification.textContent = message;
  notification.className = "notification show";

  if (type === "warning") {
    notification.style.backgroundColor = "var(--warning)";
  } else {
    notification.style.backgroundColor = "var(--success)";
  }

  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

// Initialize the app
init();
