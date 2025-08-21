document.addEventListener('DOMContentLoaded', function() {
    // Get order details from localStorage
    const orderDetails = JSON.parse(localStorage.getItem('orderDetails')) || {};
    
    // Update order ID and delivery time
    document.getElementById('order-id').textContent = orderDetails.orderId || 'ORD' + Math.random().toString(36).substr(2, 9).toUpperCase();
    document.getElementById('delivery-time').textContent = orderDetails.estimatedDelivery || '30-45 minutes';
    
    // Update delivery address
    const addressElement = document.getElementById('delivery-address');
    if (orderDetails.deliveryAddress) {
        addressElement.textContent = orderDetails.deliveryAddress;
    } else {
        addressElement.textContent = '123 Main Street, City, State 12345';
    }
    
    // Update order items
    const orderItemsContainer = document.getElementById('order-items');
    if (orderDetails.items && orderDetails.items.length > 0) {
        orderDetails.items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'summary-item';
            itemElement.innerHTML = `
                <div class="summary-item-details">
                    <div class="summary-item-name">${item.name}</div>
                    <div class="summary-item-quantity">Quantity: ${item.quantity}</div>
                </div>
                <div class="summary-item-price">₹${(item.price * item.quantity).toFixed(2)}</div>
            `;
            orderItemsContainer.appendChild(itemElement);
        });
    } else {
        orderItemsContainer.innerHTML = '<p>No items in order</p>';
    }
    
    // Update order summary
    let subtotal = 0, taxes = 0, total = 0, deliveryFee = 40;
    if (orderDetails.orderSummary) {
        subtotal = parseFloat(orderDetails.orderSummary.subtotal) || 0;
        taxes = parseFloat(orderDetails.orderSummary.taxes) || 0;
        total = parseFloat(orderDetails.orderSummary.total) || 0;
        deliveryFee = parseFloat(orderDetails.orderSummary.deliveryFee) || 40;
    } else if (orderDetails.items && orderDetails.items.length > 0) {
        subtotal = orderDetails.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        taxes = subtotal * 0.05;
        deliveryFee = 40;
        total = subtotal + taxes + deliveryFee;
    }
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('taxes').textContent = `₹${taxes.toFixed(2)}`;
    document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
    // Delivery fee is a static span, so update if possible
    const deliveryFeeSpan = document.querySelector('.summary-totals .summary-row:nth-child(2) span:last-child');
    if (deliveryFeeSpan) deliveryFeeSpan.textContent = `₹${deliveryFee.toFixed(2)}`;
    
    // Handle track order button
    const trackOrderBtn = document.getElementById('track-order-btn');
    trackOrderBtn.addEventListener('click', function() {
        // Here you would typically redirect to a tracking page
        // For now, we'll just show an alert
        alert('Order tracking feature coming soon!');
    });
    
    // Simulate order status updates
    let currentStep = 0;
    const statusSteps = document.querySelectorAll('.status-step');
    
    function updateOrderStatus() {
        statusSteps.forEach((step, index) => {
            if (index <= currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
        
        if (currentStep < statusSteps.length - 1) {
            currentStep++;
            setTimeout(updateOrderStatus, 5000); // Update status every 5 seconds
        }
    }
    
    // Start the status updates
    updateOrderStatus();
});