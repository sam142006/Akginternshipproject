const API_URL = 'https://dummyjson.com/products?limit=194';
let allProducts = [];
let selectedCategory = 'all';
let searchQuery = '';

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart_items')) || [];
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = total;
  }
}

async function getProducts() {
  const loading = document.getElementById('loading');

  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (loading) loading.style.display = 'none';
    allProducts = data.products;
    setupCategories(allProducts);
    setupSearch();
    filterAndDisplayProducts();
  } catch (err) {
    console.log('Error fetching products:', err);
    if (loading) {
      loading.innerHTML = '<p style="color: #ef4444; font-weight: 600;">Unable to load items. Please refresh.</p>';
    }
  }
}

function setupCategories(products) {
  const container = document.getElementById('category-container');
  if (!container) return;

  const categories = ['all', ...new Set(products.map(p => p.category))];
  container.innerHTML = '';

  categories.slice(0, 12).forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `cat-btn ${cat === selectedCategory ? 'active' : ''}`;
    btn.textContent = cat === 'all' ? 'All Items' : cat.replace('-', ' ');
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedCategory = cat;
      filterAndDisplayProducts();
    });
    container.appendChild(btn);
  });
}

function setupSearch() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      filterAndDisplayProducts();
    });
  }
}

function filterAndDisplayProducts() {
  let filtered = allProducts;

  if (selectedCategory !== 'all') {
    filtered = filtered.filter(p => p.category === selectedCategory);
  }

  if (searchQuery) {
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(searchQuery) || 
      (p.brand && p.brand.toLowerCase().includes(searchQuery))
    );
  }

  displayProducts(filtered);
}

function displayProducts(products) {
  const container = document.getElementById('product-container');
  if (!container) return;

  container.innerHTML = '';

  if (products.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
        <h3 style="font-size: 1.2rem; margin-bottom: 6px;">No products matching your search</h3>
        <p>Try clearing your search filters.</p>
      </div>
    `;
    return;
  }

  products.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';

    card.innerHTML = `
      ${product.discountPercentage ? `<span class="card-discount-pill">-${Math.round(product.discountPercentage)}%</span>` : ''}
      <div class="card-img-container">
        <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
      </div>
      <div class="card-body">
        <div class="card-meta-row">
          <span class="card-category-text">${product.category.replace('-', ' ')}</span>
          <span class="card-rating-text">⭐ ${(product.rating || 0).toFixed(1)}</span>
        </div>
        <h3 class="card-title">${product.title}</h3>
        <div class="card-footer-row">
          <span class="card-price">$${product.price.toFixed(2)}</span>
          <button class="card-btn">View</button>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      localStorage.setItem('selected_id', product.id);
      window.location.href = `product.html?id=${product.id}`;
    });

    container.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  getProducts();
});
