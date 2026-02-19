
(function(){
    // Get DOM elements
    const form = document.getElementById('registerForm');
    const nameInput = document.getElementById('regName');
    const emailInput = document.getElementById('regEmail');
    const passInput = document.getElementById('regPass');
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const successAlert = document.getElementById('successAlert');
    const errorAlert = document.getElementById('errorAlert');
    const strengthMeter = document.getElementById('strengthMeter');
    const strengthText = document.getElementById('strengthText');

    // Password requirement elements
    const requirements = {
        length: document.getElementById('lengthReq'),
        upper: document.getElementById('upperReq'),
        lower: document.getElementById('lowerReq'),
        number: document.getElementById('numberReq'),
        special: document.getElementById('specialReq')
    };

    // Password validation patterns
    const patterns = {
        length: /.{8,}/,
        upper: /[A-Z]/,
        lower: /[a-z]/,
        number: /[0-9]/,
        special: /[^A-Za-z0-9]/
    };

    // Check password strength
    function checkPasswordStrength(password) {
        let score = 0;
        let checkedPatterns = 0;

        // Check each requirement
        for (const [key, pattern] of Object.entries(patterns)) {
            const isValid = pattern.test(password);
            const req = requirements[key];
            
            if (isValid) {
                score += 20;
                checkedPatterns++;
                if (req) {
                    req.classList.add('met');
                    // Update SVG to checkmark
                    const svg = req.querySelector('svg');
                    if (svg) {
                        svg.innerHTML = '<path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" fill="none"/>';
                    }
                }
            } else {
                if (req) {
                    req.classList.remove('met');
                    // Update SVG to circle
                    const svg = req.querySelector('svg');
                    if (svg) {
                        svg.innerHTML = '<circle cx="12" cy="12" r="10"/>';
                    }
                }
            }
        }

        // Update strength meter
        if (strengthMeter) {
            strengthMeter.style.width = score + '%';
            
            // Set color based on score
            if (score < 40) {
                strengthMeter.style.background = 'var(--danger)';
                if (strengthText) strengthText.textContent = 'Password strength: Too weak';
            } else if (score < 60) {
                strengthMeter.style.background = 'var(--warning)';
                if (strengthText) strengthText.textContent = 'Password strength: Medium';
            } else if (score < 80) {
                strengthMeter.style.background = '#60a5fa';
                if (strengthText) strengthText.textContent = 'Password strength: Strong';
            } else {
                strengthMeter.style.background = 'var(--success)';
                if (strengthText) strengthText.textContent = 'Password strength: Very strong';
            }
        }

        return checkedPatterns === 5;
    }

    // Email validation
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Show error message
    function showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
    }

    // Hide error message
    function hideError(element) {
        element.style.display = 'none';
    }

    // Show alert
    function showAlert(element, message) {
        element.textContent = message;
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }

    // Handle password input
    passInput.addEventListener('input', (e) => {
        const password = e.target.value;
        checkPasswordStrength(password);
        hideError(passwordError);
    });

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Reset errors
        hideError(nameError);
        hideError(emailError);
        hideError(passwordError);
        errorAlert.style.display = 'none';

        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const pass = passInput.value;
        let hasError = false;

        // Validate name
        if (!name) {
            showError(nameError, 'Name is required');
            hasError = true;
        } else if (name.length < 2) {
            showError(nameError, 'Name must be at least 2 characters long');
            hasError = true;
        }

        // Validate email
        if (!email) {
            showError(emailError, 'Email is required');
            hasError = true;
        } else if (!isValidEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            hasError = true;
        }

        // Validate password
        if (!pass) {
            showError(passwordError, 'Password is required');
            hasError = true;
        } else if (!checkPasswordStrength(pass)) {
            showError(passwordError, 'Please meet all password requirements');
            hasError = true;
        }

        if (hasError) return;

        try {
            // Get users from localStorage
            const users = JSON.parse(localStorage.getItem('kostickets_users_v1') || '[]');

            // Check if email already exists
            const existingUser = users.find(u => u.email.toLowerCase() === email);
            if (existingUser) {
                showError(emailError, 'This email is already registered');
                return;
            }

            // Validate password strength one more time
            if (!checkPasswordStrength(pass)) {
                showError(passwordError, 'Password does not meet all requirements');
                return;
            }

            // Create new user with enhanced data
            const newUser = {
                id: 'USER' + Date.now().toString(36).toUpperCase(),
                name: name.trim(),
                email: email.toLowerCase(),
                password: pass, // In production, this should be hashed
                created: new Date().toISOString(),
                isActive: true,
                role: 'user',
                preferences: {
                    notifications: true,
                    marketing: false
                },
                lastLogin: null
            };

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Add user to storage
            users.push(newUser);
            localStorage.setItem('kostickets_users_v1', JSON.stringify(users));

            // Create user session for immediate login
            const session = {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('kostickets_loggedin_v1', JSON.stringify(session));

            // Show success and redirect
            showAlert(successAlert, 'Registration successful! Welcome to KosTickets!');
            setTimeout(() => {
                window.location.href = 'user-dashboard.html';
            }, 2000);

        } catch (error) {
            console.error('Registration error:', error);
            showAlert(errorAlert, 'An error occurred during registration. Please try again.');
        }
    });

    // Handle social signup buttons
    document.querySelectorAll('.social-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const provider = btn.getAttribute('aria-label') || 'Social provider';
            showAlert(errorAlert, `${provider} sign up is not available at the moment. Please use email registration.`);
        });
    });

    // Clear errors on input
    nameInput.addEventListener('input', () => hideError(nameError));
    emailInput.addEventListener('input', () => hideError(emailError));
})();
