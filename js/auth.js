// Authentication JavaScript for StackFit
// import { login, register } from './api.js';

function updateAccountSectionVisibility() {
    const accountSection = document.querySelector('.account-section');
    const username = localStorage.getItem('stackfit_username');

    if (accountSection) {
        accountSection.style.display = username ? 'block' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize authentication components
    initializeAuthTabs();
    initializePasswordToggles();
    initializePasswordStrength();
    initializeFormValidation();

    // Update account section visibility
    updateAccountSectionVisibility();
});

// Tab switching functionality
function initializeAuthTabs() {
    const tabs = document.querySelectorAll('.auth-tab');
    const forms = document.querySelectorAll('.auth-form');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs and forms
            tabs.forEach(t => t.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show corresponding form
            const formId = this.getAttribute('data-tab') + '-form';
            document.getElementById(formId).classList.add('active');
        });
    });
}

// Password visibility toggle
function initializePasswordToggles() {
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const passwordInput = this.previousElementSibling;
            
            // Toggle password visibility
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.classList.remove('fa-eye');
                this.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                this.classList.remove('fa-eye-slash');
                this.classList.add('fa-eye');
            }
        });
    });
}

// Password strength meter
function initializePasswordStrength() {
    const passwordInput = document.getElementById('register-password');
    const strengthIndicator = document.querySelector('.strength-indicator');
    const strengthText = document.querySelector('.strength-text');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            
            // Update strength indicator width and color
            strengthIndicator.style.width = strength.percentage + '%';
            strengthIndicator.style.backgroundColor = strength.color;
            
            // Update strength text
            strengthText.textContent = strength.text;
            strengthText.style.color = strength.color;
        });
    }
}

// Calculate password strength
function calculatePasswordStrength(password) {
    // Initialize result object
    const result = {
        percentage: 0,
        color: '#dc3545', // Default: red (weak)
        text: 'Password strength'
    };
    
    if (!password) {
        return result;
    }
    
    // Calculate score based on various criteria
    let score = 0;
    
    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Complexity checks
    if (/[a-z]/.test(password)) score += 1; // Lowercase letters
    if (/[A-Z]/.test(password)) score += 1; // Uppercase letters
    if (/[0-9]/.test(password)) score += 1; // Numbers
    if (/[^a-zA-Z0-9]/.test(password)) score += 1; // Special characters
    
    // Set result based on score
    if (score === 0) {
        result.percentage = 5;
        result.text = 'Very weak';
        result.color = '#dc3545'; // Red
    } else if (score <= 2) {
        result.percentage = 25;
        result.text = 'Weak';
        result.color = '#dc3545'; // Red
    } else if (score <= 4) {
        result.percentage = 50;
        result.text = 'Medium';
        result.color = '#ffc107'; // Yellow
    } else if (score <= 5) {
        result.percentage = 75;
        result.text = 'Strong';
        result.color = '#28a745'; // Green
    } else {
        result.percentage = 100;
        result.text = 'Very strong';
        result.color = '#28a745'; // Green
    }
    
    return result;
}

// Form validation - CORRECTED
function initializeFormValidation() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    // --- LOGIN FORM SUBMISSION ---
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Get form values
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            if (loginForm) {
                loginForm.addEventListener('submit', function(e) {
                    e.preventDefault();
                    // Get form values
                    var loginEmail = document.getElementById('login-email').value;
                    var loginPassword = document.getElementById('login-password').value;
                    // Validate email and password
                    if (!validateEmail(loginEmail)) {
                        showFormError('login-email', 'Please enter a valid email address');
                        return;
                    }
                    if (!loginPassword) {
                        showFormError('login-password', 'Please enter your password');
                        return;
                    }
                    const loginButton = document.querySelector('#login-form .auth-btn');
                    const originalText = loginButton.textContent;
                    loginButton.textContent = 'Logging in...';
                    loginButton.disabled = true;

                    // First get username by email
                    fetch('http://127.0.0.1:8000/api/users/?email=' + encodeURIComponent(loginEmail))
                    .then(res => res.json())
                    .then(users => {
                        if (users && users.length > 0) {
                            const username = users[0].username;
                            // Now login with username and password
                            return fetch('http://127.0.0.1:8000/api/login/', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json'
                                },
                                body: JSON.stringify({
                                    username: username,
                                    password: loginPassword
                                })
                            })
                            .then(response => response.json());
                        } else {
                            throw new Error('Email not found. Please register first.');
                        }
                    })
                    .then(result => {
                        loginButton.textContent = originalText;
                        loginButton.disabled = false;
                        if (result && result.token) {
                            // Store the token and user info
                            localStorage.setItem('token', result.token);
                            localStorage.setItem('user_id', result.user_id);
                            localStorage.setItem('email', result.email);
                            localStorage.setItem('username', result.username);
                            localStorage.setItem('stackfit_username', result.username);
                            // Update account section visibility
                            updateAccountSectionVisibility();
                            alert('Login successful! Redirecting to your account...');
                            window.location.href = '../index.html';
                        } else {
                            let errorMsg = '';
                            if (result && typeof result === 'object') {
                                for (const key in result) {
                                    errorMsg += key + ': ' + result[key] + '\n';
                                }
                            } else if (result && result.body) {
                                errorMsg = result.body;
                            } else {
                                errorMsg = 'Unknown error.';
                            }
                            alert('Login failed:\n' + errorMsg);
                        }
                    })
                    .catch(error => {
                        loginButton.textContent = originalText;
                        loginButton.disabled = false;
                        alert('Login failed: ' + error.message);
                    });
                });
            }

            // Validate form fields
            let isValid = true;
            if (!name) {
                showFormError('register-name', 'Please enter your full name');
                isValid = false;
            }
            if (!validateEmail(email)) {
                showFormError('register-email', 'Please enter a valid email address');
                isValid = false;
            }
            if (password.length < 8) {
                showFormError('register-password', 'Password must be at least 8 characters long');
                isValid = false;
            }
            if (password !== confirmPassword) {
                showFormError('register-confirm-password', 'Passwords do not match');
                isValid = false;
            }
            if (!termsChecked) {
                alert('Please agree to the Terms of Service and Privacy Policy');
                isValid = false;
            }

            // If validation passes, send registration data to backend
            if (isValid) {
                const registerButton = document.querySelector('#register-form .auth-btn');
                const originalText = registerButton.textContent;
                registerButton.textContent = 'Creating Account...';
                registerButton.disabled = true;

                fetch('http://127.0.0.1:8000/api/register/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: name, email, password })
                })
                .then(response => response.json().then(data => ({ status: response.status, body: data })))
                .then(result => {
                    registerButton.textContent = originalText;
                    registerButton.disabled = false;
                    if (result.status === 201) {
                        alert('Account created successfully! Please log in.');
                        // Switch to login tab
                        document.querySelector('[data-tab="login"]').click();
                    } else {
                        let errorMsg = 'An unknown error occurred.';
                        if (result.body && typeof result.body === 'object') {
                            errorMsg = Object.entries(result.body).map(([key, value]) => `${key}: ${value}`).join('\n');
                        }
                        alert('Registration failed:\n' + errorMsg);
                    }
                })
                .catch(error => {
                    registerButton.textContent = originalText;
                    registerButton.disabled = false;
                    alert('Registration failed: ' + error);
                });
            }
        });
    }

    // Add input event listeners to clear errors on input
    document.querySelectorAll('.auth-form input').forEach(input => {
        input.addEventListener('input', function() {
            clearFormError(this.id);
        });
    });
}

// Validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

// Show form error
function showFormError(inputId, message) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const errorElementId = inputId + '-error';
    let errorElement = document.getElementById(errorElementId);
    
    input.classList.add('error');
    
    // Create error element if it doesn't exist
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.id = errorElementId;
        errorElement.className = 'form-error';
        errorElement.style.color = '#dc3545';
        errorElement.style.fontSize = '0.85rem';
        errorElement.style.marginTop = '5px';
        
        // Insert after the input's parent container (assuming a structure like .form-group > input)
        input.parentElement.insertAdjacentElement('afterend', errorElement);
    }
    errorElement.textContent = message;
}

// Clear form error
function clearFormError(inputId) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(inputId + '-error');
    
    if (input) {
        input.classList.remove('error');
    }
    
    if (errorElement) {
        errorElement.remove();
    }
}