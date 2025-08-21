// Cart state
let cartItems = [];
const DELIVERY_CHARGE = 40;
const TAX_RATE = 0.05;

// Load cart items from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
  const savedCart = localStorage.getItem('cartItems');
  if (savedCart) {
    cartItems = JSON.parse(savedCart);
    renderCart();
  }
});

function addToCart(item, price, quantity = 1) {
  const existingItem = cartItems.find(cartItem => cartItem.name === item);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cartItems.push({
      name: item,
      price: price,
      quantity: quantity
    });
  }
  
  saveCart();
  renderCart();
}

function removeFromCart(index) {
  cartItems.splice(index, 1);
  saveCart();
  renderCart();
}

function updateQuantity(index, newQuantity) {
  if (newQuantity > 0) {
    cartItems[index].quantity = newQuantity;
    saveCart();
    renderCart();
  }
}

function saveCart() {
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
}

function renderCart() {
  const cartList = document.getElementById('cart-items-list');
  const subtotalElement = document.getElementById('subtotal');
  const taxesElement = document.getElementById('taxes');
  const totalElement = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Clear existing cart items
  cartList.innerHTML = '';

  if (cartItems.length === 0) {
    cartList.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    checkoutBtn.disabled = true;
    return;
  }

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxes = subtotal * TAX_RATE;
  const total = subtotal + taxes + DELIVERY_CHARGE;

  // Update summary
  subtotalElement.textContent = `₹${subtotal}`;
  taxesElement.textContent = `₹${taxes.toFixed(2)}`;
  totalElement.textContent = `₹${total.toFixed(2)}`;
  checkoutBtn.disabled = false;

  // Render cart items
  cartItems.forEach((item, index) => {
    const cartItemElement = document.createElement('div');
    cartItemElement.className = 'cart-item';
    cartItemElement.innerHTML = `
      <div class="cart-item-details">
        <h3>${item.name}</h3>
        <div class="cart-item-price">₹${item.price}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn minus" onclick="updateQuantity(${index}, ${item.quantity - 1})">-</button>
        <input type="number" value="${item.quantity}" min="1" max="10" 
               onchange="updateQuantity(${index}, this.value)" 
               aria-label="Quantity of ${item.name}">
        <button class="quantity-btn plus" onclick="updateQuantity(${index}, ${item.quantity + 1})">+</button>
      </div>
      <div class="cart-item-total">₹${(item.price * item.quantity).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart(${index})" aria-label="Remove ${item.name}">
        <i class="fas fa-trash"></i>
      </button>
    `;
    cartList.appendChild(cartItemElement);
  });
}

// Promo code handling
document.getElementById('apply-promo').addEventListener('click', () => {
  const promoCode = document.getElementById('promo-code').value.trim();
  if (promoCode === 'WELCOME10') {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = subtotal * 0.1; // 10% discount
    const total = subtotal + (subtotal * TAX_RATE) + DELIVERY_CHARGE - discount;
    
    document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
    alert('Promo code applied successfully!');
  } else {
    alert('Invalid promo code');
  }
});