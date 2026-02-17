// API URL
const API_URL = "https://fakestoreapi.com";

// Global Variables
let allProducts = [];
let cart = [];
let currentSearchTerm = "";

// DOM Elements
const loadingSpinner = document.getElementById("loading-spinner");
const categoryButtons = document.getElementById("category-buttons");
const productsContainer = document.getElementById("products-container");
const trendingProducts = document.getElementById("trending-products");
const productModal = document.getElementById("product-modal");
const modalContent = document.getElementById("modal-content");
const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotalItems = document.getElementById("cart-total-items");
const toastMessage = document.getElementById("toast-message");
const toastText = document.getElementById("toast-text");
const newsletterForm = document.getElementById("newsletter-form");
const searchInput = document.getElementById("search-input");
const searchResultsInfo = document.getElementById("search-results-info");
const searchTermDisplay = document.getElementById("search-term");

// Fetch all products
async function fetchAllProducts() {
  try {
    showLoader();
    const response = await fetch(`${API_URL}/products`);
    const products = await response.json();
    hideLoader();
    return products;
  } catch (error) {
    console.error("Error fetching products:", error);
    hideLoader();
    showToast("Failed to load products");
    return [];
  }
}

// Fetch categories
async function fetchCategories() {
  try {
    const response = await fetch(`${API_URL}/products/categories`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

// Fetch products by category
async function fetchProductsByCategory(category) {
  try {
    showLoader();
    const response = await fetch(`${API_URL}/products/category/${category}`);
    const products = await response.json();
    hideLoader();
    return products;
  } catch (error) {
    console.error("Error fetching category products:", error);
    hideLoader();
    return [];
  }
}

// LOADER & TOAST
function showLoader() {
  if (loadingSpinner) {
    loadingSpinner.classList.remove("hidden");
    loadingSpinner.classList.add("flex");
  }
}

function hideLoader() {
  if (loadingSpinner) {
    loadingSpinner.classList.add("hidden");
    loadingSpinner.classList.remove("flex");
  }
}

function showToast(message) {
  if (toastText && toastMessage) {
    toastText.textContent = message;
    toastMessage.classList.remove("hidden");
    setTimeout(() => {
      toastMessage.classList.add("hidden");
    }, 3000);
  }
}

function formatCategoryName(category) {
  return category
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function generateStars(rating) {
  let stars = "";
  const fullStars = Math.floor(rating);

  for (let i = 0; i < fullStars; i++) {
    stars += '<i class="fa-solid fa-star text-yellow-400"></i>';
  }

  for (let i = fullStars; i < 5; i++) {
    stars += '<i class="fa-regular fa-star text-gray-300"></i>';
  }

  return stars;
}

// CATEGORY FUNCTIONS
async function loadCategories() {
  const categories = await fetchCategories();

  if (!categoryButtons) return;

  let buttonsHTML = `
        <button class="category-btn btn btn-outline btn-success active" data-category="all">
            All Products
        </button>
    `;

  categories.forEach((category) => {
    buttonsHTML += `
            <button class="category-btn btn btn-outline btn-success" data-category="${category}">
                ${formatCategoryName(category)}
            </button>
        `;
  });

  categoryButtons.innerHTML = buttonsHTML;

  // Add click event listeners to category buttons
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const category = this.dataset.category;
      filterByCategory(category);
    });
  });
}

async function filterByCategory(category) {
  // Clear search when filtering by category
  clearSearch(false);

  // Update active state
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("active");
    if (btn.dataset.category === category) {
      btn.classList.add("active");
    }
  });

  if (category === "all") {
    renderProducts(allProducts);
  } else {
    const products = await fetchProductsByCategory(category);
    renderProducts(products);
  }

  // Scroll to products section
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
}

// SEARCH FUNCTIONS
function searchProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  if (!searchTerm) {
    showToast("Please enter a search term");
    return;
  }
  performSearch(searchTerm);
}

function performSearch(searchTerm) {
  currentSearchTerm = searchTerm;

  // Reset category buttons
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Filter products
  const filteredProducts = allProducts.filter((product) => {
    return (
      product.title.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm)
    );
  });

  // Show search results info
  if (searchResultsInfo) searchResultsInfo.classList.remove("hidden");
  if (searchTermDisplay) searchTermDisplay.textContent = `"${searchTerm}"`;

  // Render filtered products
  renderProducts(filteredProducts);

  // Scroll to products section
  const productsSection = document.getElementById("products");
  if (productsSection) productsSection.scrollIntoView({ behavior: "smooth" });

  // Show feedback
  if (filteredProducts.length === 0) {
    showToast(`No products found for "${searchTerm}"`);
  } else {
    showToast(`Found ${filteredProducts.length} product(s)`);
  }
}

function clearSearch(render = true) {
  currentSearchTerm = "";
  if (searchInput) searchInput.value = "";
  if (searchResultsInfo) searchResultsInfo.classList.add("hidden");

  // Reset category buttons to "All"
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("active");
    if (btn.dataset.category === "all") {
      btn.classList.add("active");
    }
  });

  if (render) {
    renderProducts(allProducts);
  }
}

function setupSearchListeners() {
  if (searchInput) {
    searchInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        searchProducts();
      }
    });
  }
}

// RENDER FUNCTIONS
function renderTrendingProducts(products) {
  if (!trendingProducts) return;

  // Sort by rating
  const trending = [...products]
    .sort((a, b) => {
      const scoreA = a.rating.rate * Math.log10(a.rating.count + 1);
      const scoreB = b.rating.rate * Math.log10(b.rating.count + 1);
      return scoreB - scoreA;
    })
    .slice(0, 3);

  let html = "";
  trending.forEach((product, index) => {
    const stars = generateStars(product.rating.rate);
    const shortTitle =
      product.title.length > 30
        ? product.title.substring(0, 30) + "..."
        : product.title;

    html += `
            <div class="card bg-base-100 shadow-xl product-card relative">
                <div class="absolute top-3 left-3 md:top-4 md:left-4 badge bg-amber-500 text-white border-none text-xs md:text-sm">#${index + 1} Trending</div>
                <figure class="px-3 pt-3 md:px-4 md:pt-4">
                    <img src="${product.image}" alt="${product.title}" class="product-image rounded-xl" loading="lazy" />
                </figure>
                <div class="card-body p-3 md:p-4">
                    <h3 class="card-title text-sm md:text-base leading-tight">${shortTitle}</h3>
                    <p class="text-xs md:text-sm text-gray-500">${formatCategoryName(product.category)}</p>
                    <div class="flex items-center gap-1">
                        ${stars}
                        <span class="text-xs md:text-sm text-gray-500">(${product.rating.rate})</span>
                    </div>
                    <div class="card-actions justify-between items-center mt-2">
                        <span class="text-xl md:text-2xl font-bold text-green-500">$${product.price.toFixed(2)}</span>
                        <div class="flex gap-1 md:gap-2">
                            <button onclick="showProductDetails(${product.id})" class="btn btn-xs md:btn-sm btn-outline btn-success">Details</button>
                            <button onclick="addToCart(${product.id})" class="btn btn-xs md:btn-sm bg-green-500 hover:bg-green-600 text-white border-none">Add</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
  });

  trendingProducts.innerHTML = html;
}

function renderProducts(products) {
  if (!productsContainer) return;

  if (products.length === 0) {
    productsContainer.innerHTML = `
            <div class="col-span-full text-center py-12">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto mb-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p class="text-lg md:text-xl text-gray-500">No products found.</p>
                <button onclick="clearSearch()" class="btn btn-outline btn-success mt-4">View All Products</button>
            </div>
        `;
    return;
  }

  let html = "";
  products.forEach((product) => {
    const stars = generateStars(product.rating.rate);
    const shortTitle =
      product.title.length > 40
        ? product.title.substring(0, 40) + "..."
        : product.title;

    html += `
            <div class="card bg-base-100 shadow-xl product-card">
                <figure class="px-3 pt-3 md:px-4 md:pt-4">
                    <img src="${product.image}" alt="${product.title}" class="product-image rounded-xl" loading="lazy" />
                </figure>
                <div class="card-body p-3 md:p-4">
                    <h3 class="card-title text-sm md:text-base leading-tight">${shortTitle}</h3>
                    <p class="text-xs md:text-sm text-gray-500">${formatCategoryName(product.category)}</p>
                    <div class="flex items-center gap-1">
                        ${stars}
                        <span class="text-xs md:text-sm text-gray-500">(${product.rating.count})</span>
                    </div>
                    <div class="card-actions justify-between items-center mt-2">
                        <span class="text-xl md:text-2xl font-bold text-green-500">$${product.price.toFixed(2)}</span>
                        <div class="flex gap-1 md:gap-2">
                            <button onclick="showProductDetails(${product.id})" class="btn btn-xs md:btn-sm btn-outline btn-success">Details</button>
                            <button onclick="addToCart(${product.id})" class="btn btn-xs md:btn-sm bg-green-500 hover:bg-green-600 text-white border-none">Add</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
  });

  productsContainer.innerHTML = html;
}

// PRODUCT MODAL
function showProductDetails(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) {
    showToast("Product not found.");
    return;
  }

  if (!modalContent || !productModal) return;

  const stars = generateStars(product.rating.rate);

  modalContent.innerHTML = `
        <div class="w-full md:w-1/2 flex items-center justify-center bg-base-200 rounded-lg p-3 md:p-4">
            <img src="${product.image}" alt="${product.title}" class="max-h-60 md:max-h-80 object-contain" />
        </div>
        <div class="w-full md:w-1/2">
            <span class="badge badge-success mb-2">${formatCategoryName(product.category)}</span>
            <h2 class="text-xl md:text-2xl font-bold mb-3 md:mb-4">${product.title}</h2>
            <div class="flex items-center gap-2 mb-3 md:mb-4">
                ${stars}
                <span class="text-xs md:text-sm text-gray-500">(${product.rating.rate} / 5) - ${product.rating.count} reviews</span>
            </div>
            <p class="text-gray-600 mb-3 md:mb-4 text-sm md:text-base">${product.description}</p>
            <div class="text-2xl md:text-3xl font-bold text-green-500 mb-4 md:mb-6">$${product.price.toFixed(2)}</div>
            <button onclick="addToCart(${product.id}); document.getElementById('product-modal').close();" class="btn bg-green-500 hover:bg-green-600 text-white border-none w-full">
                <i class="fa-solid fa-cart-shopping h-5 w-5 mr-2"></i>
                Add to Cart
            </button>
        </div>
    `;

  productModal.showModal();
}

// CART FUNCTIONS
function toggleCartSidebar() {
  if (!cartSidebar || !cartOverlay) return;

  cartSidebar.classList.toggle("open");
  cartOverlay.classList.toggle("hidden");

  if (cartSidebar.classList.contains("open")) {
    cartSidebar.style.transform = "translateX(0)";
  } else {
    cartSidebar.style.transform = "translateX(100%)";
  }
}

function addToCart(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) {
    showToast("Product not found");
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  saveCart();
  updateCartUI();
  showToast("Added to cart!");
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartUI();
  showToast("Removed from cart");
}

function updateQuantity(productId, change) {
  const item = cart.find((item) => item.id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

function updateCartUI() {
  if (!cartCount || !cartSubtotal || !cartTotalItems || !cartItems) return;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  cartTotalItems.textContent = totalItems;

  if (cart.length === 0) {
    cartItems.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fa-solid fa-bag-shopping text-4xl md:text-5xl mx-auto mb-2 block text-center"></i>
                <p class="font-medium text-sm md:text-base">Your cart is empty</p>
                <p class="text-xs md:text-sm">Add some products!</p>
            </div>
        `;
  } else {
    let html = "";
    cart.forEach((item) => {
      html += `
                <div class="flex gap-2 md:gap-3 p-2 md:p-3 bg-base-200 rounded-lg mb-2 md:mb-3">
                    <img src="${item.image}" alt="${item.title}" class="w-14 h-14 md:w-16 md:h-16 object-contain rounded" />
                    <div class="flex-1 min-w-0">
                        <h4 class="text-xs md:text-sm font-medium leading-tight truncate">${item.title.substring(0, 25)}...</h4>
                        <p class="text-green-500 font-bold text-sm">$${item.price.toFixed(2)}</p>
                        <div class="flex items-center gap-1 md:gap-2 mt-1">
                            <button onclick="updateQuantity(${item.id}, -1)" class="qty-btn text-xs md:text-sm">-</button>
                            <span class="text-xs md:text-sm font-medium">${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)" class="qty-btn text-xs md:text-sm">+</button>
                            <button onclick="removeFromCart(${item.id})" class="ml-auto text-red-500 hover:text-red-700">
                                <i class="fa-solid fa-trash text-sm md:text-base"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
    });
    cartItems.innerHTML = html;
  }
}

function saveCart() {
  localStorage.setItem("swiftcart_cart", JSON.stringify(cart));
}

function loadCart() {
  const savedCart = localStorage.getItem("swiftcart_cart");
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartUI();
  }
}

// CHECKOUT & PDF
function checkout() {
  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }

  // Check if jsPDF is available
  if (typeof window.jspdf === "undefined") {
    showToast("PDF generation not available. Please try again.");
    console.error("jsPDF library not loaded");
    return;
  }

  generateInvoicePDF();
}

function generateInvoicePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const orderNumber = "SC-" + Date.now().toString().slice(-8);
  const orderDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.1; // 10% tax
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + tax + shipping;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Header background
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 0, 210, 45, "F");

  // Company Logo/Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.text("SwiftCart", 20, 25);

  // Invoice title
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text("INVOICE", 190, 25, { align: "right" });

  // Order info box
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(15, 52, 85, 30, 3, 3, "F");
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(110, 52, 85, 30, 3, 3, "F");

  // Order details
  doc.setTextColor(107, 114, 128);
  doc.setFontSize(9);
  doc.text("ORDER NUMBER", 20, 60);
  doc.text("ORDER DATE", 20, 73);

  doc.setTextColor(31, 41, 55);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(orderNumber, 20, 66);
  doc.setFont("helvetica", "normal");
  doc.text(orderDate, 20, 79);

  // Bill To
  doc.setTextColor(107, 114, 128);
  doc.setFontSize(9);
  doc.text("BILL TO", 115, 60);
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(11);
  doc.text("Valued Customer", 115, 66);
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text("Thank you for shopping with us!", 115, 73);

  // Table header
  let yPos = 95;
  doc.setFillColor(34, 197, 94);
  doc.rect(15, yPos, 180, 10, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("ITEM", 20, yPos + 7);
  doc.text("QTY", 120, yPos + 7);
  doc.text("PRICE", 145, yPos + 7);
  doc.text("TOTAL", 175, yPos + 7, { align: "right" });

  // Table rows
  yPos += 15;
  doc.setTextColor(31, 41, 55);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  cart.forEach((item, index) => {
    // Alternate row background
    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(15, yPos - 5, 180, 12, "F");
    }

    const itemTotal = item.price * item.quantity;
    const shortTitle =
      item.title.length > 50 ? item.title.substring(0, 50) + "..." : item.title;

    doc.setTextColor(31, 41, 55);
    doc.text(shortTitle, 20, yPos);
    doc.text(item.quantity.toString(), 120, yPos);
    doc.text("$" + item.price.toFixed(2), 145, yPos);
    doc.setTextColor(34, 197, 94);
    doc.setFont("helvetica", "bold");
    doc.text("$" + itemTotal.toFixed(2), 190, yPos, { align: "right" });
    doc.setFont("helvetica", "normal");

    yPos += 12;
  });

  // Totals section
  yPos += 10;
  doc.setDrawColor(229, 231, 235);
  doc.line(120, yPos, 195, yPos);
  yPos += 10;

  // Subtotal
  doc.setTextColor(107, 114, 128);
  doc.text("Subtotal (" + itemCount + " items)", 120, yPos);
  doc.setTextColor(31, 41, 55);
  doc.text("$" + subtotal.toFixed(2), 190, yPos, { align: "right" });

  // Tax
  yPos += 8;
  doc.setTextColor(107, 114, 128);
  doc.text("Tax (10%)", 120, yPos);
  doc.setTextColor(31, 41, 55);
  doc.text("$" + tax.toFixed(2), 190, yPos, { align: "right" });

  // Shipping
  yPos += 8;
  doc.setTextColor(107, 114, 128);
  doc.text("Shipping", 120, yPos);
  doc.setTextColor(31, 41, 55);
  doc.text(shipping === 0 ? "FREE" : "$" + shipping.toFixed(2), 190, yPos, {
    align: "right",
  });

  // Total
  yPos += 12;
  doc.setFillColor(34, 197, 94);
  doc.roundedRect(115, yPos - 5, 80, 15, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL", 120, yPos + 5);
  doc.text("$" + total.toFixed(2), 190, yPos + 5, { align: "right" });

  // Footer
  yPos += 35;
  doc.setDrawColor(229, 231, 235);
  doc.line(15, yPos, 195, yPos);
  yPos += 10;

  doc.setTextColor(107, 114, 128);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Thank you for your purchase!", 105, yPos, { align: "center" });
  yPos += 6;
  doc.text(
    "For any questions, please contact support@swiftcart.com",
    105,
    yPos,
    { align: "center" },
  );
  yPos += 10;
  doc.setTextColor(34, 197, 94);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("www.swiftcart.com", 105, yPos, { align: "center" });

  // Save the PDF
  doc.save("SwiftCart_Invoice_" + orderNumber + ".pdf");

  // Clear cart and show success
  cart = [];
  saveCart();
  updateCartUI();
  toggleCartSidebar();
  showToast("Order placed! Invoice downloaded.");
}

// MOBILE MENU
function setupMobileMenu() {
  // Close mobile menu when clicking a link
  document.querySelectorAll(".mobile-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      document.getElementById("mobile-menu-toggle").checked = false;
    });
  });
}

// FOOTER CATEGORY LINKS
function setupFooterCategoryLinks() {
  document.querySelectorAll(".footer-category").forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const category = this.dataset.category;
      filterByCategory(category);
    });
  });
}

// NEWSLETTER
function setupNewsletterForm() {
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const emailInput = this.querySelector('input[type="email"]');
      if (emailInput && emailInput.value) {
        showToast("Thank you for subscribing!");
        this.reset();
      }
    });
  }
}

// INITIALIZE APP
async function init() {
  loadCart();
  await loadCategories();
  const products = await fetchAllProducts();
  allProducts = products;
  renderTrendingProducts(products);
  renderProducts(products);
  setupMobileMenu();
  setupSearchListeners();
  setupNewsletterForm();
  setupFooterCategoryLinks();
}

document.addEventListener("DOMContentLoaded", init);