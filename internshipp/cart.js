function updateCartBadge(count) {
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = count;
  }
}

function getCart() {
  return JSON.parse(localStorage.getItem('cart_items')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart_items', JSON.stringify(cart));
}

function updateBillSummary(cart) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const itemsCountEl = document.getElementById('summary-items-count');
  const subtotalEl = document.getElementById('summary-subtotal');
  const grandTotalEl = document.getElementById('summary-grand-total');

  if (itemsCountEl) itemsCountEl.textContent = totalItems;
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (grandTotalEl) grandTotalEl.textContent = `$${subtotal.toFixed(2)}`;
}

function renderCart() {
  const cart = getCart();
  const emptyBox = document.getElementById('empty-cart');
  const cartContent = document.getElementById('cart-content');
  const container = document.getElementById('cart-items-container');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  updateCartBadge(totalItems);
  updateBillSummary(cart);

  if (cart.length === 0) {
    if (emptyBox) emptyBox.style.display = 'block';
    if (cartContent) cartContent.style.display = 'none';
    return;
  }

  if (emptyBox) emptyBox.style.display = 'none';
  if (cartContent) cartContent.style.display = 'grid';

  if (!container) return;
  container.innerHTML = '';

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    const row = document.createElement('div');
    row.className = 'cart-item-row';

    row.innerHTML = `
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.title}">
      </div>
      <div class="cart-item-info">
        <h4><a href="product.html?id=${item.id}">${item.title}</a></h4>
        <p class="unit-price">$${item.price.toFixed(2)} each</p>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
      </div>
      <div class="cart-item-total">
        $${itemTotal.toFixed(2)}
      </div>
      <div class="cart-item-remove">
        <button class="remove-btn" onclick="deleteItem(${index})" title="Remove item">&times;</button>
      </div>
    `;

    container.appendChild(row);
  });
}

function changeQty(index, change) {
  let cart = getCart();
  if (cart[index]) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    saveCart(cart);
    renderCart();
  }
}

function deleteItem(index) {
  let cart = getCart();
  if (cart[index]) {
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
});
