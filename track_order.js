document.addEventListener('DOMContentLoaded', function() {
    // Get order details from localStorage
    const orderDetails = JSON.parse(localStorage.getItem('orderDetails')) || {};
    
    // Update order ID
    document.getElementById('order-id').textContent = orderDetails.orderId || 'ORD' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    // Update delivery information
    if (orderDetails.customer) {
        document.getElementById('delivery-name').textContent = orderDetails.customer.name;
        document.getElementById('delivery-phone').textContent = orderDetails.customer.phone;
        document.getElementById('delivery-address').textContent = orderDetails.deliveryAddress;
    }
    
    // Update delivery time
    document.getElementById('delivery-time').textContent = orderDetails.estimatedDelivery || '30-45 minutes';
    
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

// Contact delivery person
function contactDelivery() {
    const phone = document.getElementById('delivery-phone').textContent;
    window.location.href = `tel:${phone}`;
}

// Cancel order
function cancelOrder() {
    if (confirm('Are you sure you want to cancel this order?')) {
        // Here you would typically make an API call to cancel the order
        alert('Order cancelled successfully');
        window.location.href = 'index.html';
    }
}