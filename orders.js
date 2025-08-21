document.addEventListener('DOMContentLoaded', function() {
    // Initialize UserAuthManager
    const authManager = new UserAuthManager();
    
    // Check if user is logged in
    if (!authManager.currentUser) {
        showLoginRequired();
        return;
    }

    // Initialize orders page
    initializeOrdersPage();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load user orders
    loadUserOrders();
});

function showLoginRequired() {
    const main = document.querySelector('main');
    main.innerHTML = `
        <div class="login-required" style="
            text-align: center;
            padding: 4rem 2rem;
            max-width: 600px;
            margin: 0 auto;
        ">
            <div style="
                background: var(--bg-secondary);
                border-radius: 12px;
                padding: 3rem 2rem;
                box-shadow: 0 4px 12px var(--shadow-light);
                border: 1px solid var(--border-color);
            ">
                <i class="fas fa-user-lock" style="
                    font-size: 4rem;
                    color: var(--accent-primary);
                    margin-bottom: 1rem;
                "></i>
                <h2 style="
                    color: var(--text-primary);
                    margin-bottom: 1rem;
                ">Login Required</h2>
                <p style="
                    color: var(--text-secondary);
                    margin-bottom: 2rem;
                    line-height: 1.6;
                ">You need to be logged in to view your orders. Please login or create an account to continue.</p>
                <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                    <a href="login.html" style="
                        background: var(--accent-primary);
                        color: var(--bg-secondary);
                        padding: 0.75rem 1.5rem;
                        border-radius: 8px;
                        text-decoration: none;
                        font-weight: 600;
                        transition: all 0.3s ease;
                    ">Login</a>
                    <a href="signup.html" style="
                        background: var(--bg-tertiary);
                        color: var(--text-primary);
                        padding: 0.75rem 1.5rem;
                        border-radius: 8px;
                        text-decoration: none;
                        font-weight: 600;
                        border: 1px solid var(--border-color);
                        transition: all 0.3s ease;
                    ">Sign Up</a>
                </div>
            </div>
        </div>
    `;
}

function initializeOrdersPage() {
    const user = window.userAuth.currentUser;
    
    // Update page title
    document.title = `${user.name || 'User'}'s Orders - Delicious Bites`;
    
    // Update orders header
    const ordersHeader = document.querySelector('.orders-header h2');
    if (ordersHeader) {
        ordersHeader.textContent = `${user.name || 'User'}'s Orders`;
    }
}

function setupEventListeners() {
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            
            const filter = btn.dataset.filter;
            filterOrders(filter);
        });
    });
    
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const themeManager = new ThemeManager();
            themeManager.toggleTheme();
        });
    }
}

function loadUserOrders() {
    const user = window.userAuth.currentUser;
    
    // Load user's orders from localStorage
    let userOrders = JSON.parse(localStorage.getItem(`orders_${user.id}`)) || [];
    
    // If no orders exist, create some sample orders for demonstration
    if (userOrders.length === 0) {
        userOrders = createSampleOrders(user.id);
        localStorage.setItem(`orders_${user.id}`, JSON.stringify(userOrders));
    }
    
    displayOrders(userOrders);
}

function createSampleOrders(userId) {
    const sampleOrders = [
        {
            id: 'ORD-1001',
            userId: userId,
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
            status: 'delivered',
            items: [
                {
                    name: 'Paneer Tikka',
                    quantity: 2,
                    price: 250,
                    image: 'https://media.istockphoto.com/id/1186759790/photo/paneer-tikka-at-skewers-in-black-bowl-at-dark-slate-background-paneer-tikka-is-an-indian.webp?a=1&b=1&s=612x612&w=0&k=20&c=OGbvmFCV_JDWB8XqIJKEAjXq88NecVPptuC0lk4IxR0='
                },
                {
                    name: 'Butter Chicken',
                    quantity: 1,
                    price: 350,
                    image: 'https://plus.unsplash.com/premium_photo-1661419883163-bb4df1c10109?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8YnV0dGVyJTIwY2hpY2tlbnxlbnwwfHwwfHx8MA%3D%3D'
                }
            ],
            total: 850,
            deliveryAddress: '123 Main St, City',
            paymentMethod: 'Credit Card',
            estimatedDelivery: '30-45 minutes'
        },
        {
            id: 'ORD-1002',
            userId: userId,
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            status: 'preparing',
            items: [
                {
                    name: 'Veg Biryani',
                    quantity: 1,
                    price: 200,
                    image: 'https://media.istockphoto.com/id/2008142958/photo/veg-biryani-or-veg-pulav-fried-rice-indian-food-vegetable-biryani.webp?a=1&b=1&s=612x612&w=0&k=20&c=CyJz_w6NOl5dSDu1HOAzDDyKF5Arrv5BRF61XjnCYUw='
                },
                {
                    name: 'Mango Lassi',
                    quantity: 2,
                    price: 120,
                    image: 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWFuZ28lMjBsYXNzaXxlbnwwfHwwfHx8MA%3D%3D'
                }
            ],
            total: 440,
            deliveryAddress: '456 Park Ave, City',
            paymentMethod: 'Cash on Delivery',
            estimatedDelivery: '25-40 minutes'
        },
        {
            id: 'ORD-1003',
            userId: userId,
            date: new Date().toISOString(), // Today
            status: 'ready',
            items: [
                {
                    name: 'Masala Dosa',
                    quantity: 1,
                    price: 120,
                    image: 'https://images.unsplash.com/photo-1694849789325-914b71ab4075?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bWFzYWxhJTIwZG9zYXxlbnwwfHwwfHx8MA%3D%3D'
                },
                {
                    name: 'Gulab Jamun',
                    quantity: 1,
                    price: 180,
                    image: 'https://media.istockphoto.com/id/1188000786/photo/gulab-jamun-in-bowl-on-wooden-background-indian-dessert-or-sweet-dish.webp?a=1&b=1&s=612x612&w=0&k=20&c=4kVDa_BP4pypOSvfDSL2mmLNO3SYdoAs1VG-qi4WAtI='
                }
            ],
            total: 300,
            deliveryAddress: '789 Oak St, City',
            paymentMethod: 'Digital Wallet',
            estimatedDelivery: '20-35 minutes'
        }
    ];
    
    return sampleOrders;
}

function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    const emptyOrders = document.getElementById('emptyOrders');
    
    if (orders.length === 0) {
        ordersList.style.display = 'none';
        emptyOrders.style.display = 'block';
        return;
    }
    
    ordersList.style.display = 'block';
    emptyOrders.style.display = 'none';
    
    // Sort orders by date (newest first)
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    ordersList.innerHTML = orders.map(order => createOrderCard(order)).join('');
}

function createOrderCard(order) {
    const orderDate = new Date(order.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const statusClass = `status-${order.status}`;
    const statusText = order.status.charAt(0).toUpperCase() + order.status.slice(1);
    
    const itemsHtml = order.items.map(item => `
        <div class="order-item">
            <div class="item-details">
                <img src="${item.image}" alt="${item.name}" class="item-image">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <div class="item-quantity">Quantity: ${item.quantity}</div>
                </div>
            </div>
            <div class="item-price">₹${item.price * item.quantity}</div>
        </div>
    `).join('');
    
    return `
        <div class="order-card" data-status="${order.status}">
            <div class="order-header">
                <div>
                    <div class="order-id">${order.id}</div>
                    <div class="order-date">${orderDate}</div>
                </div>
                <div class="order-status ${statusClass}">${statusText}</div>
            </div>
            
            <div class="order-content">
                <div class="order-items">
                    ${itemsHtml}
                </div>
                
                <div class="order-details">
                    <div class="detail-row">
                        <span class="detail-label">Delivery Address:</span>
                        <span class="detail-value">${order.deliveryAddress}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Payment Method:</span>
                        <span class="detail-value">${order.paymentMethod}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Estimated Delivery:</span>
                        <span class="detail-value">${order.estimatedDelivery}</span>
                    </div>
                </div>
            </div>
            
            <div class="order-summary">
                <div class="order-total">Total: ₹${order.total}</div>
                <div class="order-actions">
                    <button class="action-btn track-btn" onclick="trackOrder('${order.id}')">
                        <i class="fas fa-map-marker-alt"></i> Track Order
                    </button>
                    <button class="action-btn reorder-btn" onclick="reorderItems('${order.id}')">
                        <i class="fas fa-redo"></i> Reorder
                    </button>
                </div>
            </div>
        </div>
    `;
}

function filterOrders(filter) {
    const orderCards = document.querySelectorAll('.order-card');
    
    orderCards.forEach(card => {
        const status = card.dataset.status;
        
        if (filter === 'all' || status === filter) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
    
    // Check if any orders are visible
    const visibleOrders = document.querySelectorAll('.order-card[style*="display: block"]');
    const emptyOrders = document.getElementById('emptyOrders');
    
    if (visibleOrders.length === 0) {
        emptyOrders.style.display = 'block';
        emptyOrders.innerHTML = `
            <i class="fas fa-filter"></i>
            <p>No orders found with the selected filter</p>
            <button class="browse-menu-btn" onclick="clearFilters()">Show All Orders</button>
        `;
    } else {
        emptyOrders.style.display = 'none';
    }
}

// Global functions for order actions
window.trackOrder = function(orderId) {
    // Store the order ID for tracking
    localStorage.setItem('trackingOrderId', orderId);
    // Redirect to track order page
    window.location.href = 'track_order.html';
};

window.reorderItems = function(orderId) {
    const user = window.userAuth.currentUser;
    const userOrders = JSON.parse(localStorage.getItem(`orders_${user.id}`)) || [];
    const order = userOrders.find(o => o.id === orderId);
    
    if (order) {
        // Add items to cart
        let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        
        order.items.forEach(item => {
            const existingItem = cartItems.find(cartItem => cartItem.name === item.name);
            if (existingItem) {
                existingItem.quantity += item.quantity;
            } else {
                cartItems.push({
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                });
            }
        });
        
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        
        // Update cart count
        const cartCount = document.querySelector('.cart-count');
        const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) cartCount.textContent = totalCount;
        
        // Show success message
        showNotification('Items added to cart! Redirecting to cart...', 'success');
        
        // Redirect to cart page
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 1500);
    }
};

window.clearFilters = function() {
    // Reset filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => btn.classList.remove('active'));
    filterBtns[0].classList.add('active'); // "All Orders" button
    
    // Show all orders
    filterOrders('all');
};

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