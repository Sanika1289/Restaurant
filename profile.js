// profile.js

document.addEventListener('DOMContentLoaded', function() {
    // Initialize UserAuthManager
    const authManager = new UserAuthManager();
    
    // Check if user is logged in
    if (!authManager.currentUser) {
        showLoginRequired();
        return;
    }

    // Initialize profile with user data
    initializeProfile();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load user data
    loadUserData();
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
                ">You need to be logged in to view your profile. Please login or create an account to continue.</p>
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

function initializeProfile() {
    const user = window.userAuth.currentUser;
    
    // Update profile form with user data
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profileMobile = document.getElementById('profileMobile');
    const profileAvatar = document.getElementById('profileAvatar');
    
    if (profileName) profileName.value = user.name || '';
    if (profileEmail) profileEmail.value = user.email || '';
    if (profileMobile) profileMobile.value = user.mobile || '';
    
    // Generate avatar based on user name
    if (profileAvatar) {
        const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';
        profileAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=ff6b6b&color=fff&size=80&bold=true`;
        profileAvatar.alt = `${user.name || 'User'}'s Avatar`;
    }
    
    // Update page title
    document.title = `${user.name || 'User'}'s Profile - Delicious Bites`;
    
    // Update profile section title
    const profileTitle = document.querySelector('.profile-info h2');
    if (profileTitle) {
        profileTitle.textContent = `${user.name || 'User'}'s Profile`;
    }
}

function setupEventListeners() {
    // Profile form submission
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Mobile number validation
    const profileMobile = document.getElementById('profileMobile');
    if (profileMobile) {
        profileMobile.addEventListener('input', function() {
            validateProfileMobileNumber(this.value);
        });
    }
    
    // Address management
    const addAddressBtn = document.querySelector('button[onclick="addAddress()"]');
    if (addAddressBtn) {
        addAddressBtn.removeAttribute('onclick');
        addAddressBtn.addEventListener('click', addNewAddress);
    }
    
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const themeManager = new ThemeManager();
            themeManager.toggleTheme();
        });
    }
}

function handleProfileUpdate(e) {
    e.preventDefault();
    
    const user = window.userAuth.currentUser;
    const newName = document.getElementById('profileName').value.trim();
    const newEmail = document.getElementById('profileEmail').value.trim();
    const newMobile = document.getElementById('profileMobile').value.trim();
    
    // Validate inputs
    if (!newName || !newEmail || !newMobile) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    if (newName.length < 2) {
        showNotification('Name must be at least 2 characters long', 'error');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    if (!isValidMobileNumber(newMobile)) {
        showNotification('Please enter a valid 10-digit mobile number', 'error');
        return;
    }
    
    // Check if email is being changed and if it already exists
    if (newEmail !== user.email) {
        const userDB = window.userAuth.getUserDB();
        if (userDB.userExists(newEmail)) {
            showNotification('Email already exists. Please use a different email.', 'error');
            return;
        }
    }
    
    // Check if mobile is being changed and if it already exists
    if (newMobile !== user.mobile) {
        const userDB = window.userAuth.getUserDB();
        if (userDB.mobileExists(newMobile)) {
            showNotification('Mobile number already exists. Please use a different number.', 'error');
            return;
        }
    }
    
    // Update user data
    const updatedUser = {
        ...user,
        name: newName,
        email: newEmail,
        mobile: newMobile,
        lastUpdated: new Date().toISOString()
    };
    
    // Update in database
    const userDB = window.userAuth.getUserDB();
    userDB.updateUser(updatedUser);
    
    // Update current session
    window.userAuth.currentUser = updatedUser;
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    // Update profile display
    initializeProfile();
    
    // Show success message
    showNotification('Profile updated successfully!', 'success');
}

function validateProfileMobileNumber(mobile) {
    const mobileValidation = document.querySelector('.mobile-validation');
    const mobileInput = document.getElementById('profileMobile');
    
    if (!mobile) {
        mobileValidation.textContent = 'Format: 10-digit number (e.g., 9876543210)';
        mobileValidation.style.color = 'var(--text-secondary)';
        mobileInput.style.borderColor = 'var(--border-color)';
        return;
    }

    // Remove all non-digit characters
    const cleanMobile = mobile.replace(/\D/g, '');
    
    if (cleanMobile.length === 0) {
        mobileValidation.textContent = 'Please enter only numbers';
        mobileValidation.style.color = '#f44336';
        mobileInput.style.borderColor = '#f44336';
    } else if (cleanMobile.length < 10) {
        mobileValidation.textContent = `Need ${10 - cleanMobile.length} more digits`;
        mobileValidation.style.color = '#ff9800';
        mobileInput.style.borderColor = '#ff9800';
    } else if (cleanMobile.length === 10) {
        if (isValidMobileNumber(cleanMobile)) {
            mobileValidation.textContent = '✓ Valid mobile number';
            mobileValidation.style.color = '#4caf50';
            mobileInput.style.borderColor = '#4caf50';
        } else {
            mobileValidation.textContent = 'Invalid mobile number format';
            mobileValidation.style.color = '#f44336';
            mobileInput.style.borderColor = '#f44336';
        }
    } else {
        mobileValidation.textContent = 'Mobile number should be exactly 10 digits';
        mobileValidation.style.color = '#f44336';
        mobileInput.style.borderColor = '#f44336';
    }
}

function isValidMobileNumber(mobile) {
    // Remove all non-digit characters
    const cleanMobile = mobile.replace(/\D/g, '');
    
    // Check if it's exactly 10 digits and starts with 6, 7, 8, or 9 (Indian mobile numbers)
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(cleanMobile);
}

function loadUserData() {
    loadUserOrders();
    loadUserAddresses();
    loadUserFavorites();
}

function loadUserOrders() {
    // Load user's order history from localStorage
    const userOrders = JSON.parse(localStorage.getItem(`orders_${window.userAuth.currentUser.id}`)) || [];
    const ordersList = document.getElementById('ordersList');
    
    if (ordersList) {
        if (userOrders.length === 0) {
            ordersList.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                        <i class="fas fa-shopping-bag" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                        No orders yet. <a href="menu.html" style="color: var(--accent-primary);">Start ordering!</a>
                    </td>
                </tr>
            `;
        } else {
            ordersList.innerHTML = userOrders.map((order, index) => `
                <tr>
                    <td>${order.id}</td>
                    <td>${new Date(order.date).toLocaleDateString()}</td>
                    <td>${order.items.join(', ')} 
                        <button class="fav-btn" onclick="toggleFavorite('${order.items[0]}', this)">
                            <i class="far fa-heart"></i>
                        </button>
                    </td>
                    <td><span class="order-status status-${order.status.toLowerCase()}">${order.status}</span></td>
                </tr>
            `).join('');
        }
    }
}

function loadUserAddresses() {
    // Load user's saved addresses from localStorage
    const userAddresses = JSON.parse(localStorage.getItem(`addresses_${window.userAuth.currentUser.id}`)) || [
        '123 Main St, City',
        '456 Park Ave, City'
    ];
    
    const addressList = document.getElementById('addressList');
    if (addressList) {
        addressList.innerHTML = userAddresses.map(address => `
            <li>
                ${address}
                <span class="address-actions">
                    <button onclick="editAddress(this)" title="Edit"><i class="fas fa-edit"></i></button>
                    <button onclick="deleteAddress(this)" title="Delete"><i class="fas fa-trash"></i></button>
                </span>
            </li>
        `).join('');
    }
}

function loadUserFavorites() {
    // Load user's favorite items
    const favorites = JSON.parse(localStorage.getItem(`favorites_${window.userAuth.currentUser.id}`)) || [];
    
    // Update favorite buttons
    document.querySelectorAll('.fav-btn').forEach(btn => {
        const itemName = btn.getAttribute('data-item') || btn.closest('td').textContent.split(',')[0].trim();
        if (favorites.includes(itemName)) {
            btn.classList.add('favorited');
            btn.innerHTML = '<i class="fas fa-heart"></i>';
        }
    });
}

function addNewAddress() {
    const address = prompt('Enter new address:');
    if (address && address.trim()) {
        const user = window.userAuth.currentUser;
        const userAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`)) || [];
        userAddresses.push(address.trim());
        localStorage.setItem(`addresses_${user.id}`, JSON.stringify(userAddresses));
        
        loadUserAddresses();
        showNotification('Address added successfully!', 'success');
    }
}

// Global functions for address management
window.editAddress = function(btn) {
    const li = btn.closest('li');
    const current = li.childNodes[0].textContent.trim();
    const updated = prompt('Edit address:', current);
    
    if (updated && updated.trim()) {
        const user = window.userAuth.currentUser;
        const userAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`)) || [];
        const index = userAddresses.indexOf(current);
        
        if (index !== -1) {
            userAddresses[index] = updated.trim();
            localStorage.setItem(`addresses_${user.id}`, JSON.stringify(userAddresses));
            loadUserAddresses();
            showNotification('Address updated successfully!', 'success');
        }
    }
};

window.deleteAddress = function(btn) {
    if (confirm('Delete this address?')) {
        const li = btn.closest('li');
        const address = li.childNodes[0].textContent.trim();
        
        const user = window.userAuth.currentUser;
        const userAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`)) || [];
        const filteredAddresses = userAddresses.filter(addr => addr !== address);
        
        localStorage.setItem(`addresses_${user.id}`, JSON.stringify(filteredAddresses));
        loadUserAddresses();
        showNotification('Address deleted successfully!', 'success');
    }
};

window.toggleFavorite = function(item, btn) {
    const user = window.userAuth.currentUser;
    let favorites = JSON.parse(localStorage.getItem(`favorites_${user.id}`)) || [];
    
    if (favorites.includes(item)) {
        favorites = favorites.filter(f => f !== item);
        btn.classList.remove('favorited');
        btn.innerHTML = '<i class="far fa-heart"></i>';
        showNotification('Removed from favorites', 'info');
    } else {
        favorites.push(item);
        btn.classList.add('favorited');
        btn.innerHTML = '<i class="fas fa-heart"></i>';
        showNotification('Added to favorites', 'success');
    }
    
    localStorage.setItem(`favorites_${user.id}`, JSON.stringify(favorites));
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