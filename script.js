// Theme System
class ThemeManager {
  constructor() {
    this.themeToggle = document.getElementById('themeToggle');
    this.html = document.documentElement;
    this.currentTheme = localStorage.getItem('theme') || 'light';
    
    this.init();
  }

  init() {
    // Set initial theme
    this.setTheme(this.currentTheme);
    
    // Add event listener
    this.themeToggle.addEventListener('click', () => {
      this.toggleTheme();
    });
  }

  setTheme(theme) {
    this.currentTheme = theme;
    this.html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    this.updateThemeIcon();
  }

  toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  updateThemeIcon() {
    const icon = this.themeToggle.querySelector('i');
    if (this.currentTheme === 'dark') {
      icon.className = 'fas fa-sun';
      icon.setAttribute('aria-label', 'Switch to light mode');
    } else {
      icon.className = 'fas fa-moon';
      icon.setAttribute('aria-label', 'Switch to dark mode');
    }
  }
}

// User Database Management
class UserDatabase {
  constructor() {
    this.usersKey = 'registeredUsers';
    this.init();
  }

  init() {
    // Initialize users database if it doesn't exist
    if (!localStorage.getItem(this.usersKey)) {
      localStorage.setItem(this.usersKey, JSON.stringify([]));
    }
  }

  // Get all registered users
  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.usersKey)) || [];
    } catch (error) {
      console.error('Error parsing users:', error);
      return [];
    }
  }

  // Register a new user
  registerUser(userData) {
    const users = this.getUsers();
    
    // Check if user already exists by email
    const existingUserByEmail = users.find(user => user.email === userData.email);
    if (existingUserByEmail) {
      return { success: false, message: 'User with this email already exists' };
    }

    // Check if user already exists by mobile number
    if (userData.mobile) {
      const existingUserByMobile = users.find(user => user.mobile === userData.mobile);
      if (existingUserByMobile) {
        return { success: false, message: 'User with this mobile number already exists' };
      }
    }

    // Add new user
    const newUser = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      lastLogin: null
    };

    users.push(newUser);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    
    return { success: true, message: 'User registered successfully', user: newUser };
  }

  // Validate user login
  validateLogin(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return { success: false, message: 'User not found. Please create an account first.' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Invalid password' };
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    this.updateUser(user);

    return { success: true, message: 'Login successful', user };
  }

  // Update user data
  updateUser(updatedUser) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem(this.usersKey, JSON.stringify(users));
    }
  }

  // Get user by email
  getUserByEmail(email) {
    const users = this.getUsers();
    return users.find(u => u.email === email);
  }

  // Get user by mobile number
  getUserByMobile(mobile) {
    const users = this.getUsers();
    return users.find(u => u.mobile === mobile);
  }

  // Check if user exists by email
  userExists(email) {
    return this.getUserByEmail(email) !== undefined;
  }

  // Check if user exists by mobile number
  mobileExists(mobile) {
    return this.getUserByMobile(mobile) !== undefined;
  }

  // Validate mobile number format
  validateMobileNumber(mobile) {
    // Remove all non-digit characters
    const cleanMobile = mobile.replace(/\D/g, '');
    
    // Check if it's exactly 10 digits and starts with 6, 7, 8, or 9 (Indian mobile numbers)
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(cleanMobile);
  }
}

// User Authentication Management
class UserAuthManager {
  constructor() {
    this.currentUser = null;
    this.userDB = new UserDatabase();
    this.init();
  }

  init() {
    this.checkAuthStatus();
    this.setupLogoutHandler();
    this.updateProfileDisplay();
  }

  checkAuthStatus() {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        this.currentUser = JSON.parse(userData);
        console.log('User logged in:', this.currentUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.logout();
      }
    }
  }

  updateProfileDisplay() {
    const guestOptions = document.querySelector('.guest-options');
    const loggedInOptions = document.querySelector('.logged-in-options');
    const userProfile = document.querySelector('.user-profile');
    const userName = document.querySelector('.user-name');
    const userEmail = document.querySelector('.user-email');

    if (this.currentUser) {
      // User is logged in
      if (guestOptions) guestOptions.style.display = 'none';
      if (loggedInOptions) loggedInOptions.style.display = 'block';
      if (userProfile) userProfile.classList.add('logged-in');
      
      // Update user info
      if (userName) {
        userName.textContent = `Welcome, ${this.currentUser.name || this.currentUser.email.split('@')[0]}!`;
      }
      if (userEmail) {
        userEmail.textContent = this.currentUser.email;
      }
    } else {
      // User is not logged in
      if (guestOptions) guestOptions.style.display = 'block';
      if (loggedInOptions) loggedInOptions.style.display = 'none';
      if (userProfile) userProfile.classList.remove('logged-in');
    }
  }

  setupLogoutHandler() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();
      });
    }
  }

  logout() {
    // Clear user data
    localStorage.removeItem('user');
    this.currentUser = null;
    
    // Update display
    this.updateProfileDisplay();
    
    // Show logout message
    this.showNotification('Logged out successfully!', 'success');
    
    // Redirect to home page if not already there
    if (window.location.pathname !== '/index.html' && !window.location.pathname.endsWith('/')) {
      window.location.href = 'index.html';
    }
    
    console.log('User logged out');
  }

  showNotification(message, type = 'info') {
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

  // Method to be called when user logs in (from login page)
  login(userData) {
    this.currentUser = userData;
    localStorage.setItem('user', JSON.stringify(userData));
    this.updateProfileDisplay();
    this.showNotification('Welcome back!', 'success');
  }

  // Method to register a new user
  registerUser(userData) {
    const result = this.userDB.registerUser(userData);
    if (result.success) {
      this.showNotification('Account created successfully!', 'success');
    } else {
      this.showNotification(result.message, 'error');
    }
    return result;
  }

  // Method to validate login credentials
  validateLogin(email, password) {
    return this.userDB.validateLogin(email, password);
  }

  // Get user database instance
  getUserDB() {
    return this.userDB;
  }
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Initialize theme manager
  new ThemeManager();
  
  // Initialize user authentication manager
  const userAuth = new UserAuthManager();
  
  // Make userAuth globally available for login page
  window.userAuth = userAuth;
  
  // Initialize mobile menu
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navContainer = document.querySelector('.nav-container');
  
  if (mobileMenuBtn && navContainer) {
    mobileMenuBtn.addEventListener('click', () => {
      navContainer.classList.toggle('active');
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navContainer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        navContainer.classList.remove('active');
      }
    });
  }
  
  // Initialize menu filtering and search
  initializeMenuFunctionality();
  
  // Initialize quantity selectors
  initializeQuantitySelectors();
  
  // Initialize quick view functionality
  initializeQuickView();
  
  // Initialize chat functionality
  initializeChat();
  
  // Check restaurant status
  checkOpenStatus();
});

// Menu functionality initialization
function initializeMenuFunctionality() {
  const menuItems = document.querySelectorAll('.menu-item, .food-item');
  const categoryBtns = document.querySelectorAll('.category-btn');
  const searchInput = document.getElementById('menu-search');

  console.log('Menu functionality initialized:', {
    menuItems: menuItems.length,
    categoryBtns: categoryBtns.length,
    searchInput: !!searchInput
  });

  // Category filtering
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons
      categoryBtns.forEach(b => b.classList.remove('active'));
      // Add active class to clicked button
      btn.classList.add('active');

      const category = btn.dataset.category;
      
      menuItems.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();

      menuItems.forEach(item => {
        const title = item.querySelector('h3').textContent.toLowerCase();
        const description = item.querySelector('.description')?.textContent.toLowerCase() || '';
        
        if (title.includes(searchTerm) || description.includes(searchTerm)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  }
}

// Quantity selector initialization
function initializeQuantitySelectors() {
  const quantityBtns = document.querySelectorAll('.quantity-btn');

  quantityBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      let value = parseInt(input.value);

      if (btn.classList.contains('plus')) {
        value = Math.min(value + 1, 10);
      } else {
        value = Math.max(value - 1, 1);
      }

      input.value = value;
    });
  });
}

// Quick view initialization
function initializeQuickView() {
  const quickViewBtns = document.querySelectorAll('.quick-view-btn');

  quickViewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const menuItem = btn.closest('.menu-item');
      const title = menuItem.querySelector('h3').textContent;
      const description = menuItem.querySelector('.description').textContent;
      const price = menuItem.querySelector('.price').textContent;
      const image = menuItem.querySelector('img').src;
      
      showQuickViewModal(title, description, price, image);
    });
  });
}

// Chat functionality initialization
function initializeChat() {
  const chatButton = document.querySelector('.chat-button');
  const sendBtn = document.querySelector('.send-btn');
  const chatForm = document.querySelector('.chat-input');
  
  if (chatButton) {
    chatButton.addEventListener('click', toggleChat);
  }
  
  if (sendBtn) {
    sendBtn.addEventListener('click', sendChat);
  }
  
  if (chatForm) {
    chatForm.addEventListener('submit', sendChat);
  }
}

// Existing order functionality
let orderItems = [];
let total = 0;

function addToOrder(name, price) {
  // Get cart from localStorage
  let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
  // Check if item already exists
  const existingItem = cartItems.find(item => item.name === name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartItems.push({ name, price, quantity: 1 });
  }
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  // Update cart count in nav
  const cartCount = document.querySelector('.cart-count');
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCount) cartCount.textContent = totalCount;
  // Redirect to cart page
  window.location.href = 'cart.html';
}

function updateOrderList() {
  const orderList = document.getElementById('order-list');
  const totalElement = document.getElementById('total');
  const placeOrderBtn = document.getElementById('place-order-btn');

  orderList.innerHTML = '';
  orderItems.forEach((item, index) => {
    const li = document.createElement('li');
    li.innerHTML = `      ${item.name} - ₹${item.price}
      <button onclick="removeItem(${index})" class="remove-btn">
        <i class="fas fa-times"></i>
      </button>
    `;
    orderList.appendChild(li);
  });

  totalElement.textContent = `Total: ₹${total}`;
  placeOrderBtn.disabled = orderItems.length === 0;
}

function updateCartCount() {
  const cartCount = document.querySelector('.cart-count');
  cartCount.textContent = orderItems.length;
}

function removeItem(index) {
  total -= orderItems[index].price;
  orderItems.splice(index, 1);
  updateOrderList();
  updateCartCount();
}

function placeOrder() {
  // Redirect to cart page after clicking Place Order
  window.location.href = 'cart.html';
}

// Carousel functionality
const carousel = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.carousel-slide');
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');

let currentIndex = 0;
const slideWidth = slides[0].offsetWidth + 32; // Including gap

function updateCarousel() {
  carousel.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
}

function nextSlide() {
  if (currentIndex < slides.length - 1) {
    currentIndex++;
    updateCarousel();
  }
}

function prevSlide() {
  if (currentIndex > 0) {
    currentIndex--;
    updateCarousel();
  }
}

// Add event listeners for carousel buttons
if (prevBtn && nextBtn) {
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);
}

// Auto-advance carousel every 5 seconds
if (carousel) {
  setInterval(() => {
    if (currentIndex < slides.length - 1) {
      nextSlide();
    } else {
      currentIndex = 0;
      updateCarousel();
    }
  }, 5000);
}

// Status banner functionality
function checkOpenStatus() {
  const now = new Date();
  const hour = now.getHours();
  const statusBanner = document.getElementById('statusBanner');
  
  if (statusBanner) {
    if (hour >= 10 && hour < 23) {
      statusBanner.textContent = '🟢 We are open! Order now for quick delivery.';
      statusBanner.classList.remove('closed');
    } else {
      statusBanner.textContent = '🔴 We are currently closed. We open at 10:00 AM.';
      statusBanner.classList.add('closed');
    }
  }
}

// Check status on page load
document.addEventListener('DOMContentLoaded', checkOpenStatus);

// Update status every minute
setInterval(checkOpenStatus, 60000);

function showQuickViewModal(title, description, price, image) {
  // Create modal HTML
  const modalHTML = `
    <div class="quick-view-modal" id="quickViewModal">
      <div class="modal-overlay"></div>
      <div class="modal-content">
        <button class="modal-close" onclick="closeQuickViewModal()">
          <i class="fas fa-times"></i>
        </button>
        <div class="modal-image">
          <img src="${image}" alt="${title}">
        </div>
        <div class="modal-details">
          <h3>${title}</h3>
          <p class="description">${description}</p>
          <div class="price">${price}</div>
          <div class="quantity-selector">
            <button class="quantity-btn minus" onclick="decreaseQuantity()">-</button>
            <input type="number" value="1" min="1" max="10" id="modalQuantity">
            <button class="quantity-btn plus" onclick="increaseQuantity()">+</button>
          </div>
          <button class="add-to-cart-btn" onclick="addToCartFromModal('${title}', ${price.replace('₹', '')})">
            <i class="fas fa-shopping-cart"></i> Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Add modal to body
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  
  // Show modal with animation
  setTimeout(() => {
    document.getElementById('quickViewModal').classList.add('show');
  }, 10);
}

function closeQuickViewModal() {
  const modal = document.getElementById('quickViewModal');
  if (modal) {
    modal.classList.remove('show');
    setTimeout(() => {
      modal.remove();
    }, 300);
  }
}

function decreaseQuantity() {
  const input = document.getElementById('modalQuantity');
  let value = parseInt(input.value);
  if (value > 1) {
    input.value = value - 1;
  }
}

function increaseQuantity() {
  const input = document.getElementById('modalQuantity');
  let value = parseInt(input.value);
  if (value < 10) {
    input.value = value + 1;
  }
}

function addToCartFromModal(name, price) {
  const quantity = parseInt(document.getElementById('modalQuantity').value);
  for (let i = 0; i < quantity; i++) {
    addToOrder(name, price);
  }
  closeQuickViewModal();
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
  const modal = document.getElementById('quickViewModal');
  if (modal && e.target.classList.contains('modal-overlay')) {
    closeQuickViewModal();
  }
});

// Chat functionality
function toggleChat() {
  const chatWidget = document.querySelector('.chat-widget');
  if (chatWidget) {
    chatWidget.classList.toggle('open');
  }
}

function sendChat(e) {
  e.preventDefault();
  const input = document.querySelector('.chat-input input');
  const message = input.value.trim();
  
  if (message) {
    addChatMessage('user', message);
    input.value = '';
    
    // Simulate bot response
    setTimeout(() => {
      const responses = [
        "Thank you for your message! Our team will get back to you soon.",
        "Great question! Let me help you with that.",
        "I understand your concern. Let me assist you.",
        "Thanks for reaching out! How can I help you today?"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      addChatMessage('bot', randomResponse);
    }, 1000);
  }
}

function addChatMessage(sender, message) {
  const chatMessages = document.querySelector('.chat-messages');
  if (chatMessages) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}
