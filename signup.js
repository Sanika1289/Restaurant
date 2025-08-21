document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const mobileInput = document.getElementById('mobile');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    // Initialize UserAuthManager
    const authManager = new UserAuthManager();

    // Check if user is already logged in
    if (authManager.currentUser) {
        showMessage('You are already logged in!', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }

    // Mobile number validation
    mobileInput.addEventListener('input', function() {
        validateMobileNumber(this.value);
    });

    // Password strength indicator
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        const strength = getPasswordStrength(password);
        updatePasswordStrengthIndicator(strength);
    });

    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const mobile = mobileInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // Clear previous messages
        clearMessages();

        // Validate inputs
        if (!name || !email || !mobile || !password || !confirmPassword) {
            showMessage('Please fill in all fields', 'error');
            return;
        }

        if (name.length < 2) {
            showMessage('Name must be at least 2 characters long', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showMessage('Please enter a valid email address', 'error');
            return;
        }

        if (!isValidMobileNumber(mobile)) {
            showMessage('Please enter a valid 10-digit mobile number', 'error');
            return;
        }

        if (password.length < 6) {
            showMessage('Password must be at least 6 characters long', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showMessage('Passwords do not match', 'error');
            return;
        }

        // Show loading state
        const submitBtn = signupForm.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
            submitBtn.textContent = 'Creating account...';
            submitBtn.disabled = true;
        }

        try {
            const response = await fetch('api/auth.php?action=signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, mobile, password })
            });
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Signup failed');
            }

            showMessage('Account created successfully! Redirecting to login...', 'success');
            signupForm.reset();
            setTimeout(() => { window.location.href = 'login.html'; }, 1600);
        } catch (err) {
            showMessage(err.message, 'error');
        } finally {
            if (submitBtn) {
                submitBtn.textContent = originalText || 'Create Account';
                submitBtn.disabled = false;
            }
        }
    });

    function validateMobileNumber(mobile) {
        const mobileValidation = document.querySelector('.mobile-validation');
        const mobileInput = document.getElementById('mobile');
        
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

    function showMessage(message, type) {
        clearMessages();
        
        if (type === 'error') {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
            errorMessage.style.animation = 'shake 0.5s ease-in-out';
        } else {
            successMessage.textContent = message;
            successMessage.style.display = 'block';
        }
    }

    function clearMessages() {
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';
        errorMessage.style.animation = '';
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function isValidMobileNumber(mobile) {
        // Remove all non-digit characters
        const cleanMobile = mobile.replace(/\D/g, '');
        
        // Check if it's exactly 10 digits and starts with 6, 7, 8, or 9 (Indian mobile numbers)
        const mobileRegex = /^[6-9]\d{9}$/;
        return mobileRegex.test(cleanMobile);
    }

    // Add shake animation for error messages
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);

    function getPasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 6) score++;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        if (score <= 2) return 'weak';
        if (score <= 4) return 'medium';
        return 'strong';
    }

    function updatePasswordStrengthIndicator(strength) {
        // Remove existing indicator
        const existingIndicator = document.querySelector('.password-strength');
        if (existingIndicator) {
            existingIndicator.remove();
        }

        // Create new indicator
        const indicator = document.createElement('div');
        indicator.className = 'password-strength';
        indicator.style.cssText = `
            margin-top: 0.5rem;
            font-size: 0.875rem;
            font-weight: 500;
        `;

        let color, text;
        switch (strength) {
            case 'weak':
                color = '#f44336';
                text = 'Weak password';
                break;
            case 'medium':
                color = '#ff9800';
                text = 'Medium strength password';
                break;
            case 'strong':
                color = '#4caf50';
                text = 'Strong password';
                break;
        }

        indicator.style.color = color;
        indicator.textContent = text;

        passwordInput.parentNode.appendChild(indicator);
    }
});