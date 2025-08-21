class ChatWidget {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.createWidget());
        } else {
            this.createWidget();
        }
    }

    createWidget() {
        // Check if widget already exists
        if (document.querySelector('.chat-button')) {
            return;
        }

        // Create chat button
        const chatButton = document.createElement('button');
        chatButton.className = 'chat-button';
        chatButton.setAttribute('aria-label', 'Open chat');
        chatButton.innerHTML = '<i class="fas fa-comments"></i> Chat with us';
        document.body.appendChild(chatButton);

        // Create chat widget container
        const widget = document.createElement('div');
        widget.className = 'chat-widget';
        widget.setAttribute('aria-label', 'Chat widget');
        widget.innerHTML = `
            <div class="chat-header">
                <h3><i class="fas fa-comments"></i> Live Chat</h3>
                <button class="minimize-btn" aria-label="Close chat">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="chat-messages">
                <div class="message bot">
                    <p>👋 Hi! Welcome to Delicious Bites. How can I help you today?</p>
                </div>
            </div>
            <div class="chat-input">
                <input type="text" placeholder="Type your message..." aria-label="Chat message input">
                <button class="send-btn" aria-label="Send message">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;
        document.body.appendChild(widget);

        this.setupEventListeners();
    }

    setupEventListeners() {
        const chatButton = document.querySelector('.chat-button');
        const widget = document.querySelector('.chat-widget');
        const minimizeBtn = widget.querySelector('.minimize-btn');
        const sendBtn = widget.querySelector('.send-btn');
        const input = widget.querySelector('input');

        // Chat button click
        chatButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleChat();
        });

        // Minimize button click
        minimizeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleChat();
        });

        // Send button click
        sendBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.sendMessage();
        });

        // Enter key press
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.toggleChat();
            }
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (this.isOpen && !widget.contains(e.target) && !chatButton.contains(e.target)) {
                this.toggleChat();
            }
        });
    }

    toggleChat() {
        const widget = document.querySelector('.chat-widget');
        const chatButton = document.querySelector('.chat-button');
        
        if (!widget || !chatButton) return;
        
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            widget.classList.add('open');
            chatButton.style.display = 'none';
            // Focus on input when opening
            setTimeout(() => {
                const input = widget.querySelector('input');
                if (input) input.focus();
            }, 300);
        } else {
            widget.classList.remove('open');
            chatButton.style.display = 'flex';
        }
    }

    sendMessage() {
        const input = document.querySelector('.chat-input input');
        if (!input) return;
        
        const message = input.value.trim();
        
        if (message) {
            this.addMessage(message, 'user');
            input.value = '';
            
            // Simulate bot response
            setTimeout(() => {
                this.addMessage(this.getBotResponse(message), 'bot');
            }, 1000);
        }
    }

    addMessage(text, sender) {
        const messages = document.querySelector('.chat-messages');
        if (!messages) return;
        
        const message = document.createElement('div');
        message.className = `message ${sender}`;
        
        // Don't escape HTML for bot messages (to allow links), but escape for user messages
        if (sender === 'bot') {
            message.innerHTML = `<p>${text}</p>`;
        } else {
            message.innerHTML = `<p>${this.escapeHtml(text)}</p>`;
        }
        
        messages.appendChild(message);
        
        // Scroll to bottom
        messages.scrollTop = messages.scrollHeight;
        
        // Add to messages array
        this.messages.push({ text, sender, timestamp: new Date() });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getBotResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Greeting responses
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return 'Hello! 👋 Welcome to Delicious Bites. How can I help you today? You can ask me about our menu, delivery, orders, or any other questions!';
        }
        
        // Menu related responses
        else if (lowerMessage.includes('menu') || lowerMessage.includes('food') || lowerMessage.includes('dishes') || lowerMessage.includes('what do you serve')) {
            return '🍽️ Check out our delicious menu! <a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline; font-weight: 600;">View Full Menu</a><br><br>We have starters, main course, drinks, and desserts. Popular items include Paneer Tikka, Butter Chicken, and Veg Biryani!';
        }
        
        // Order related responses
        else if (lowerMessage.includes('order') || lowerMessage.includes('place order') || lowerMessage.includes('how to order')) {
            return '📋 To place an order:<br>1. <a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Browse our menu</a><br>2. Add items to cart<br>3. <a href="cart.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Checkout</a><br>4. Fill delivery details and pay!';
        }
        
        // Cart related responses
        else if (lowerMessage.includes('cart') || lowerMessage.includes('shopping cart')) {
            return '🛒 <a href="cart.html" target="_blank" style="color: #ff6b6b; text-decoration: underline; font-weight: 600;">View your cart</a> to see your selected items and proceed to checkout!';
        }
        
        // Profile related responses
        else if (lowerMessage.includes('profile') || lowerMessage.includes('account') || lowerMessage.includes('login') || lowerMessage.includes('sign up')) {
            return '👤 Manage your account:<br>• <a href="login.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Login</a> to your account<br>• <a href="signup.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Sign up</a> for a new account<br>• <a href="profile.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">View profile</a> and update details';
        }
        
        // Orders history responses
        else if (lowerMessage.includes('my orders') || lowerMessage.includes('order history') || lowerMessage.includes('past orders') || lowerMessage.includes('track order')) {
            return '📦 <a href="orders.html" target="_blank" style="color: #ff6b6b; text-decoration: underline; font-weight: 600;">View your order history</a> to see all your past orders and their status!<br><br>You can also <a href="track_order.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">track your current order</a> here.';
        }
        
        // Delivery related responses
        else if (lowerMessage.includes('delivery') || lowerMessage.includes('deliver') || lowerMessage.includes('delivery time') || lowerMessage.includes('how long')) {
            return '🚚 Delivery Information:<br>• Delivery time: 30-45 minutes<br>• Delivery radius: 5km<br>• Delivery fee: ₹40<br>• Free delivery on orders above ₹500<br><br>You can select delivery time during checkout!';
        }
        
        // Payment related responses
        else if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('cash') || lowerMessage.includes('card') || lowerMessage.includes('upi')) {
            return '💳 We accept multiple payment methods:<br>• Cash on Delivery<br>• Credit/Debit Cards<br>• UPI<br>• Digital wallets<br><br>Choose your preferred method during checkout!';
        }
        
        // Hours and timing responses
        else if (lowerMessage.includes('hours') || lowerMessage.includes('timing') || lowerMessage.includes('open') || lowerMessage.includes('close') || lowerMessage.includes('when')) {
            return '🕐 Opening Hours:<br>• Monday to Sunday<br>• 10:00 AM - 11:00 PM<br><br>We\'re open every day for your convenience!';
        }
        
        // Contact information responses
        else if (lowerMessage.includes('contact') || lowerMessage.includes('phone') || lowerMessage.includes('call') || lowerMessage.includes('email') || lowerMessage.includes('address')) {
            return '📞 Contact Information:<br>• Phone: +91 98765 43210<br>• Email: info@deliciousbites.com<br>• Address: 123 Main Street, Your City<br><br><a href="contact.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Visit our contact page</a> for more details!';
        }
        
        // About restaurant responses
        else if (lowerMessage.includes('about') || lowerMessage.includes('restaurant') || lowerMessage.includes('story') || lowerMessage.includes('who')) {
            return '🏪 <a href="about.html" target="_blank" style="color: #ff6b6b; text-decoration: underline; font-weight: 600;">Learn more about Delicious Bites</a><br><br>We serve authentic Indian cuisine with the finest ingredients and excellent service!';
        }
        
        // Price related responses
        else if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('expensive') || lowerMessage.includes('cheap')) {
            return '💰 Our prices are competitive and reasonable:<br>• Starters: ₹60 - ₹250<br>• Main Course: ₹120 - ₹350<br>• Drinks: ₹60 - ₹120<br>• Desserts: ₹160 - ₹180<br><br><a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Check our menu</a> for exact prices!';
        }
        
        // Vegetarian options responses
        else if (lowerMessage.includes('vegetarian') || lowerMessage.includes('veg') || lowerMessage.includes('non-veg') || lowerMessage.includes('vegan')) {
            return '🥬 We have excellent vegetarian options:<br>• Paneer Tikka<br>• Veg Biryani<br>• Hara Bhara Kebab<br>• Masala Dosa<br>• And many more!<br><br><a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Browse our menu</a> to see all options!';
        }
        
        // Reservation responses
        else if (lowerMessage.includes('reservation') || lowerMessage.includes('book') || lowerMessage.includes('table') || lowerMessage.includes('dine in')) {
            return '🍽️ For table reservations:<br>• Call us at +91 98765 43210<br>• We recommend booking in advance<br>• Walk-ins are also welcome<br><br>Currently, we focus on delivery and takeaway orders!';
        }
        
        // Help responses
        else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('assist')) {
            return '🤝 I\'m here to help! Here are some useful links:<br>• <a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Menu</a> - Browse our dishes<br>• <a href="orders.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">My Orders</a> - Check order status<br>• <a href="contact.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Contact</a> - Get in touch<br>• <a href="about.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">About</a> - Learn about us<br><br>What specific help do you need?';
        }
        
        // Thank you responses
        else if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
            return 'You\'re welcome! 😊 Is there anything else I can help you with? Feel free to ask about our menu, delivery, or any other questions!';
        }
        
        // Default response with helpful links
        else {
            return 'Thanks for your message! 💬 Here are some helpful links:<br>• <a href="menu.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Menu</a> - Browse our dishes<br>• <a href="orders.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">My Orders</a> - Check your orders<br>• <a href="contact.html" target="_blank" style="color: #ff6b6b; text-decoration: underline;">Contact</a> - Get in touch<br><br>Our team will also get back to you shortly if needed!';
        }
    }
}

// Initialize chat widget
const chatWidget = new ChatWidget();