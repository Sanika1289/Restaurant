// Load cart items from localStorage
let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
const DELIVERY_FEE = 40;
const TAX_RATE = 0.05;

// Initialize checkout page
document.addEventListener('DOMContentLoaded', () => {
  renderOrderSummary();
  updateTotals();
  setupFormValidation();
  setupMobileValidation();
  prefillUserData();
});

// Setup mobile number validation
function setupMobileValidation() {
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function() {
      validateMobileNumber(this.value);
    });
    
    // Also validate on blur
    phoneInput.addEventListener('blur', function() {
      validateMobileNumber(this.value);
    });
  }
}

// Validate mobile number
function validateMobileNumber(mobile) {
  const mobileValidation = document.querySelector('.mobile-validation');
  const phoneInput = document.getElementById('phone');
  
  // Remove existing classes
  phoneInput.classList.remove('valid', 'invalid', 'warning');
  
  if (!mobile) {
    mobileValidation.textContent = 'Format: 10-digit number (e.g., 9876543210)';
    mobileValidation.style.color = 'var(--text-secondary)';
    return false;
  }

  // Remove all non-digit characters
  const cleanMobile = mobile.replace(/\D/g, '');
  
  if (cleanMobile.length === 0) {
    mobileValidation.textContent = 'Please enter only numbers';
    mobileValidation.style.color = '#f44336';
    phoneInput.classList.add('invalid');
    return false;
  } else if (cleanMobile.length < 10) {
    mobileValidation.textContent = `Need ${10 - cleanMobile.length} more digits`;
    mobileValidation.style.color = '#ff9800';
    phoneInput.classList.add('warning');
    return false;
  } else if (cleanMobile.length === 10) {
    if (isValidMobileNumber(cleanMobile)) {
      mobileValidation.textContent = '✓ Valid mobile number';
      mobileValidation.style.color = '#4caf50';
      phoneInput.classList.add('valid');
      return true;
    } else {
      mobileValidation.textContent = 'Invalid mobile number format';
      mobileValidation.style.color = '#f44336';
      phoneInput.classList.add('invalid');
      return false;
    }
  } else {
    mobileValidation.textContent = 'Mobile number should be exactly 10 digits';
    mobileValidation.style.color = '#f44336';
    phoneInput.classList.add('invalid');
    return false;
  }
}

// Check if mobile number is valid
function isValidMobileNumber(mobile) {
  // Remove all non-digit characters
  const cleanMobile = mobile.replace(/\D/g, '');
  
  // Check if it's exactly 10 digits and starts with 6, 7, 8, or 9 (Indian mobile numbers)
  const mobileRegex = /^[6-9]\d{9}$/;
  return mobileRegex.test(cleanMobile);
}

// Render order summary items
function renderOrderSummary() {
  const summaryItems = document.querySelector('.summary-items');
  summaryItems.innerHTML = '';

  if (cartItems.length === 0) {
    summaryItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    return;
  }

  cartItems.forEach(item => {
    const itemElement = document.createElement('div');
    itemElement.className = 'summary-item';
    itemElement.innerHTML = `
      <div class="summary-item-details">
        <div class="summary-item-name">${item.name}</div>
        <div class="summary-item-quantity">Quantity: ${item.quantity}</div>
      </div>
      <div class="summary-item-price">₹${(item.price * item.quantity).toFixed(2)}</div>
    `;
    summaryItems.appendChild(itemElement);
  });
}

// Update totals
function updateTotals() {
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxes = subtotal * TAX_RATE;
  const total = subtotal + taxes + DELIVERY_FEE;

  document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
  document.getElementById('taxes').textContent = `₹${taxes.toFixed(2)}`;
  document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
}

// Setup form validation
function setupFormValidation() {
  const form = document.getElementById('delivery-form');
  const placeOrderBtn = document.getElementById('place-order-btn');

  form.addEventListener('input', () => {
    const isValid = form.checkValidity() && validateFormFields();
    placeOrderBtn.disabled = !isValid || cartItems.length === 0;
  });

  placeOrderBtn.addEventListener('click', handlePlaceOrder);
}

// Validate all form fields including mobile number
function validateFormFields() {
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();
  const deliveryTime = document.getElementById('delivery-time').value;

  // Check if all required fields are filled
  if (!name || !phone || !address || !deliveryTime) {
    return false;
  }

  // Validate mobile number
  if (!isValidMobileNumber(phone)) {
    return false;
  }

  return true;
}

// Handle place order
async function handlePlaceOrder(e) {
  e.preventDefault();

  if (cartItems.length === 0) {
    showNotification('Your cart is empty!', 'error');
    return;
  }

  const form = document.getElementById('delivery-form');
  const formData = new FormData(form);
  
  // Validate all fields
  const name = formData.get('name').trim();
  const phone = formData.get('phone').trim();
  const address = formData.get('address').trim();
  const deliveryTime = formData.get('delivery-time');

  if (!name || !phone || !address || !deliveryTime) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }

  if (!isValidMobileNumber(phone)) {
    showNotification('Please enter a valid 10-digit mobile number', 'error');
    return;
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxes = subtotal * TAX_RATE;
  const total = subtotal + taxes + DELIVERY_FEE;

  const orderData = {
    orderId: 'ORD' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    date: new Date().toISOString(),
    status: 'preparing',
    estimatedDelivery: `${deliveryTime} minutes`,
    deliveryAddress: address,
    customer: {
      name: name,
      phone: phone,
      email: '' // Could be added if user is logged in
    },
    payment: formData.get('payment'),
    items: cartItems,
    orderSummary: {
      subtotal: subtotal.toFixed(2),
      deliveryFee: DELIVERY_FEE.toFixed(2),
      taxes: taxes.toFixed(2),
      total: total.toFixed(2)
    }
  };

  try {
    // Try sending to backend
    const currentUser = JSON.parse(localStorage.getItem('user')) || null;
    const payload = {
      userId: currentUser ? currentUser.id : null,
      deliveryAddress: address,
      paymentMethod: formData.get('payment'),
      items: cartItems
    };

    const resp = await fetch('api/orders.php?action=create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    let backendOk = false;
    let backendData = null;
    try {
      backendData = await resp.json();
    } catch (_) {}
    if (resp.ok && backendData && backendData.success) {
      backendOk = true;
      // Attach backend order info
      orderData.orderId = backendData.order.orderNumber;
      orderData.status = 'pending';
    }

    // Store order locally regardless, as a UX fallback
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.unshift(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('orderDetails', JSON.stringify(orderData));
    localStorage.removeItem('cartItems');
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) cartCount.textContent = '0';

    showNotification(backendOk ? 'Order placed successfully! Redirecting...' : 'Order placed locally (offline). Redirecting...', backendOk ? 'success' : 'info');
    setTimeout(() => { window.location.href = 'confirmation.html'; }, 1500);
  } catch (error) {
    console.error('Error placing order:', error);
    showNotification('There was an error placing your order. Please try again.', 'error');
  }
}

// Show notification
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  // Style the notification
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    color: white;
    font-weight: 600;
    z-index: 10000;
    animation: slideInRight 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    max-width: 300px;
    word-wrap: break-word;
  `;
  
  // Set background color based on type
  if (type === 'success') {
    notification.style.backgroundColor = '#4caf50';
  } else if (type === 'error') {
    notification.style.backgroundColor = '#f44336';
  } else {
    notification.style.backgroundColor = '#2196f3';
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Handle payment method selection
document.querySelectorAll('input[name="payment"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    if (e.target.value === 'card') {
      showNotification('Card payment integration coming soon!', 'info');
    } else if (e.target.value === 'upi') {
      showNotification('UPI payment integration coming soon!', 'info');
    }
  });
});

// Pre-fill form with user data if logged in
function prefillUserData() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    
    if (nameInput && user.name) {
      nameInput.value = user.name;
    }
    
    if (phoneInput && user.mobile) {
      phoneInput.value = user.mobile;
      validateMobileNumber(user.mobile);
    }
  }
}
