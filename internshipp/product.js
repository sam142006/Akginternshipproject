const API_URL = 'https://dummyjson.com/products/';
let currentProduct = null;

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart_items')) || [];
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = total;
  }
}

function getProductId() {
  const params = new URLSearchParams(window.location.search);
  let id = params.get('id');
  if (!id) {
    id = localStorage.getItem('selected_id');
  }
  return id;
}

async function loadProductDetails() {
  const id = getProductId();
  const loading = document.getElementById('loading');
  const wrapper = document.getElementById('product-detail-wrapper');

  if (!id) {
    if (loading) loading.innerHTML = '<p style="text-align:center;">No product selected. <a href="index.html">Go Home</a></p>';
    return;
  }

  try {
    const res = await fetch(API_URL + id);
    if (!res.ok) throw new Error('Product not found');
    const data = await res.json();
    currentProduct = data;

    if (loading) loading.style.display = 'none';
    if (wrapper) wrapper.style.display = 'block';

    showProductData(data);
  } catch (err) {
    console.log('Error loading product:', err);
    if (loading) loading.innerHTML = '<p style="color: #ef4444; font-weight: 600;">Error loading product details.</p>';
  }
}

function showProductData(product) {
  if (!product) return;

  document.title = (product.title || 'Product') + ' — NovaShop';

  const mainImg = document.getElementById('product-image');
  if (mainImg) mainImg.src = product.thumbnail || product.images?.[0] || '';

  const titleEl = document.getElementById('product-title');
  if (titleEl) titleEl.textContent = product.title || '';

  const brandEl = document.getElementById('product-brand');
  if (brandEl) brandEl.textContent = product.brand || 'Generic';

  const priceEl = document.getElementById('product-price');
  if (priceEl) priceEl.textContent = `$${(product.price || 0).toFixed(2)}`;

  const ratingEl = document.getElementById('product-rating');
  if (ratingEl) ratingEl.textContent = `⭐ ${(product.rating || 0).toFixed(1)}`;

  const descEl = document.getElementById('product-description');
  if (descEl) descEl.textContent = product.description || '';

  const stockTag = document.getElementById('product-stock-tag');
  if (stockTag) {
    const stockQty = product.stock ?? 0;
    stockTag.textContent = product.availabilityStatus || (stockQty > 0 ? 'In Stock' : 'Out of Stock');
  }

  const thumbContainer = document.getElementById('thumbnail-list');
  if (thumbContainer && product.images && product.images.length > 1) {
    thumbContainer.innerHTML = '';
    product.images.slice(0, 4).forEach((imgUrl) => {
      const img = document.createElement('img');
      img.src = imgUrl;
      img.className = `thumb ${imgUrl === product.thumbnail ? 'active' : ''}`;
      img.addEventListener('click', () => {
        document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        img.classList.add('active');
        if (mainImg) mainImg.src = imgUrl;
      });
      thumbContainer.appendChild(img);
    });
  }

  const specsGrid = document.getElementById('product-specs-grid');
  if (specsGrid) {
    specsGrid.innerHTML = '';

    let formattedWeight = 'N/A';
    if (product.weight) {
      const cat = (product.category || '').toLowerCase();
      if (cat.includes('laptop') || cat.includes('furniture') || cat.includes('vehicle') || cat.includes('motorcycle')) {
        formattedWeight = `${product.weight} kg`;
      } else {
        formattedWeight = `${product.weight} g`;
      }
    }

    const specs = [
      { label: 'SKU', value: product.sku || 'N/A' },
      { label: 'Warranty', value: product.warrantyInformation || '1 Year' },
      { label: 'Shipping', value: product.shippingInformation || 'Standard' },
      { label: 'Returns', value: product.returnPolicy || '30 Days' },
      { label: 'Min Qty', value: `${product.minimumOrderQuantity || 1} item(s)` },
      { label: 'Weight', value: formattedWeight }
    ];

    specs.forEach(spec => {
      const item = document.createElement('div');
      item.className = 'spec-item';
      item.innerHTML = `
        <span class="spec-lbl">${spec.label}</span>
        <span class="spec-val">${spec.value}</span>
      `;
      specsGrid.appendChild(item);
    });
  }

  const reviewsSection = document.getElementById('reviews-section');
  const reviewsGrid = document.getElementById('reviews-grid');

  if (reviewsSection && reviewsGrid) {
    if (product.reviews && product.reviews.length > 0) {
      reviewsSection.style.display = 'block';
      reviewsGrid.innerHTML = '';

      product.reviews.forEach(review => {
        const card = document.createElement('div');
        card.className = 'rev-card';

        const rCount = Math.min(5, Math.max(0, Math.round(review.rating || 5)));
        const stars = '★'.repeat(rCount) + '☆'.repeat(5 - rCount);

        card.innerHTML = `
          <div class="rev-user">${review.reviewerName || 'Verified Buyer'}</div>
          <div class="rev-stars">${stars}</div>
          <p class="rev-text">"${review.comment || 'Satisfied with purchase.'}"</p>
        `;

        reviewsGrid.appendChild(card);
      });
    }
  }
}

function addToCart() {
  if (!currentProduct) return;

  const qtyInput = document.getElementById('quantity');
  const qty = parseInt(qtyInput?.value) || 1;

  let cart = JSON.parse(localStorage.getItem('cart_items')) || [];

  const index = cart.findIndex(item => item.id === currentProduct.id);
  if (index > -1) {
    cart[index].quantity += qty;
  } else {
    cart.push({
      id: currentProduct.id,
      title: currentProduct.title,
      price: currentProduct.price,
      image: currentProduct.thumbnail,
      quantity: qty
    });
  }

  localStorage.setItem('cart_items', JSON.stringify(cart));
  updateCartBadge();

  const toast = document.getElementById('toast-message');
  if (toast) {
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  loadProductDetails();

  const btn = document.getElementById('add-to-cart-btn');
  if (btn) {
    btn.addEventListener('click', addToCart);
  }
});
