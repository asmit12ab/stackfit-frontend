// Main JavaScript for StackFit website

document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initializeDropdowns();
    initializeProductActions();
    initializeScrollAnimations();
    initialize3DEffects();
    initializeSearchAutosuggest();
});

// Live Search Autosuggest for Home Page
function initializeSearchAutosuggest() {
    const searchBar = document.querySelector('.search-bar input');
    const searchBtn = document.querySelector('.search-bar button');
    if (!searchBar) return;
    // Create suggestion box
    let suggestionBox = document.createElement('div');
    suggestionBox.className = 'search-suggestions';
    suggestionBox.style.display = 'none';
    searchBar.parentNode.appendChild(suggestionBox);

    let allProducts = [];
    let debounceTimeout = null;

    // Fetch all products once for suggestions
    async function fetchProducts() {
        if (allProducts.length) return allProducts;
        try {
            const res = await fetch('http://127.0.0.1:8000/api/products/');
            allProducts = await res.json();
        } catch {}
        return allProducts;
    }

    // Render suggestions
    function renderSuggestions(list) {
        if (!list.length) {
            suggestionBox.innerHTML = '<div class="no-suggestion">No results found</div>';
            suggestionBox.style.display = 'block';
            return;
        }
        suggestionBox.innerHTML = list.map((p, idx) => `
            <div class="suggestion-item" data-id="${p.id}" tabindex="0" data-idx="${idx}">
                <img src="${p.images && p.images[0] ? p.images[0] : './Images/placeholder.png'}" alt="${p.name}" class="suggestion-img">
                <div class="suggestion-info">
                    <div class="suggestion-title">${p.name}</div>
                    <div class="suggestion-brand">${p.brand || ''}</div>
                </div>
            </div>
        `).join('');
        suggestionBox.style.display = 'block';
        setTimeout(() => suggestionBox.classList.add('show'), 10);
        // Click event
        Array.from(suggestionBox.querySelectorAll('.suggestion-item')).forEach(item => {
            item.onmousedown = function(e) {
                e.preventDefault();
                const pid = item.getAttribute('data-id');
                window.location.replace(`pages/compare.html?product_id=${pid}`);
            };
        });
        // Keyboard navigation
        let idx = -1;
        searchBar.onkeydown = function(e) {
            const items = Array.from(suggestionBox.querySelectorAll('.suggestion-item'));
            if (!items.length) return;
            if (e.key === 'ArrowDown') {
                idx = (idx + 1) % items.length;
                items.forEach((it, i) => it.classList.toggle('active', i === idx));
                items[idx].focus();
                e.preventDefault();
            } else if (e.key === 'ArrowUp') {
                idx = (idx - 1 + items.length) % items.length;
                items.forEach((it, i) => it.classList.toggle('active', i === idx));
                items[idx].focus();
                e.preventDefault();
            } else if (e.key === 'Enter' && idx >= 0) {
                items[idx].onmousedown(new MouseEvent('mousedown'));
            }
        };
    }

    // Handle input
    searchBar.addEventListener('input', async function() {
        clearTimeout(debounceTimeout);
        const val = searchBar.value.trim().toLowerCase();
        if (!val) {
            suggestionBox.style.display = 'none';
            return;
        }
        debounceTimeout = setTimeout(async () => {
            const products = await fetchProducts();
            const filtered = products.filter(p => p.name.toLowerCase().includes(val) || (p.brand && p.brand.toLowerCase().includes(val)));
            renderSuggestions(filtered.slice(0, 8));
        }, 180);
    });

    // Hide suggestions on blur
    searchBar.addEventListener('blur', function() {
        setTimeout(() => { suggestionBox.style.display = 'none'; }, 180);
    });

    // Show suggestions on focus if input has value
    searchBar.addEventListener('focus', async function() {
        if (searchBar.value.trim()) {
            const products = await fetchProducts();
            const val = searchBar.value.trim().toLowerCase();
            const filtered = products.filter(p => p.name.toLowerCase().includes(val) || (p.brand && p.brand.toLowerCase().includes(val)));
            renderSuggestions(filtered.slice(0, 8));
        }
    });

    // Search button click: go to first suggestion or show all
    if (searchBtn) {
        searchBtn.onclick = async function(e) {
            e.preventDefault();
            const val = searchBar.value.trim().toLowerCase();
            if (!val) return;
            const products = await fetchProducts();
            const filtered = products.filter(p => p.name.toLowerCase().includes(val) || (p.brand && p.brand.toLowerCase().includes(val)));
            if (filtered.length) {
                window.location.href = `pages/compare.html?product_id=${filtered[0].id}`;
            } else {
                showNotification('No matching product found.');
            }
        };
    }
}

// Dropdown Menu Functionality
function initializeDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');
    
    // For mobile devices, make dropdown toggleable on click
    if (window.innerWidth <= 768) {
        dropdowns.forEach(dropdown => {
            const link = dropdown.querySelector('a');
            const content = dropdown.querySelector('.dropdown-content');
            
            link.addEventListener('click', function(e) {
                e.preventDefault();
                content.style.display = content.style.display === 'block' ? 'none' : 'block';
            });
        });
    }
}

// Product Actions (Add to Cart, Wishlist, Compare)
function initializeProductActions() {
    const actionButtons = document.querySelectorAll('.action-btn');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const href = this.getAttribute('href') || this.closest('a')?.getAttribute('href');
            if (href && href.includes("cart.html")) {
                return; // Let default cart behavior occur
            }
            e.preventDefault();

            const action = this.querySelector('i').className;
            const productCard = this.closest('.product-card');
            const productName = productCard?.querySelector('h3')?.textContent;

            if (action.includes('fa-heart')) {
                alert(`Added "${productName}" to wishlist.`);
            } else if (action.includes('fa-shopping-cart')) {
                alert(`Added "${productName}" to cart.`);
            } else if (action.includes('fa-eye')) {
                alert(`Quick view for "${productName}".`);
            }
        });
    });
}



// Show notification
function showNotification(message) {
    // Check if notification container exists, if not create it
    let notificationContainer = document.querySelector('.notification-container');
    
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.className = 'notification-container';
        document.body.appendChild(notificationContainer);
        
        // Style the notification container
        notificationContainer.style.position = 'fixed';
        notificationContainer.style.top = '20px';
        notificationContainer.style.right = '20px';
        notificationContainer.style.zIndex = '1000';
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Style the notification
    notification.style.backgroundColor = 'var(--primary-color)';
    notification.style.color = 'white';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = '4px';
    notification.style.marginBottom = '10px';
    notification.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    notification.style.transform = 'translateX(100%)';
    notification.style.opacity = '0';
    notification.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    
    // Add to container
    notificationContainer.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        notification.style.opacity = '1';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        
        // Remove from DOM after animation completes
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Animate cart icon when adding product to cart
function animateCartIcon() {
    const cartIcon = document.querySelector('.nav-icons .fa-shopping-cart');
    
    if (cartIcon) {
        // Add animation class
        cartIcon.classList.add('cart-animation');
        
        // Add animation styles if not already in stylesheet
        if (!document.querySelector('#cart-animation-style')) {
            const style = document.createElement('style');
            style.id = 'cart-animation-style';
            style.textContent = `
                @keyframes cartBounce {
                    0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
                    40% {transform: translateY(-10px);}
                    60% {transform: translateY(-5px);}
                }
                .cart-animation {
                    animation: cartBounce 0.8s ease;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Remove animation class after animation completes
        setTimeout(() => {
            cartIcon.classList.remove('cart-animation');
        }, 800);
    }
}

// Scroll Animations
function initializeScrollAnimations() {
    const elements = document.querySelectorAll('.section-title, .product-card, .category-card, .brand-card, .testimonial-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(element => {
        // Add initial styles
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        
        // Observe element
        observer.observe(element);
    });
    
    // Add CSS for the animation
    const style = document.createElement('style');
    style.textContent = `
        .animate {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);
}

// 3D Effects for Product Cards
function initialize3DEffects() {
    const cards = document.querySelectorAll('.product-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element
            const y = e.clientY - rect.top; // y position within the element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const deltaX = (x - centerX) / centerX * 10; // max 10 degrees
            const deltaY = (y - centerY) / centerY * 10; // max 10 degrees
            
            this.style.transform = `perspective(1000px) rotateX(${-deltaY}deg) rotateY(${deltaX}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
}

// Responsive Navigation
window.addEventListener('resize', function() {
    initializeDropdowns();
});

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        
        if (targetId !== '#') {
            e.preventDefault();
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100, // Offset for header
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Back to Top Button
window.addEventListener('scroll', function() {
    const backToTopBtn = document.querySelector('.back-to-top');
    
    if (!backToTopBtn) {
        // Create back to top button if it doesn't exist
        const btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        document.body.appendChild(btn);
        
        // Style the button
        btn.style.position = 'fixed';
        btn.style.bottom = '30px';
        btn.style.right = '30px';
        btn.style.width = '50px';
        btn.style.height = '50px';
        btn.style.borderRadius = '50%';
        btn.style.backgroundColor = 'var(--primary-color)';
        btn.style.color = 'white';
        btn.style.border = 'none';
        btn.style.boxShadow = '0 4px 10px rgba(0, 0, 0, 0.2)';
        btn.style.cursor = 'pointer';
        btn.style.display = 'flex';
        btn.style.alignItems = 'center';
        btn.style.justifyContent = 'center';
        btn.style.fontSize = '1.2rem';
        btn.style.opacity = '0';
        btn.style.transition = 'opacity 0.3s ease';
        btn.style.zIndex = '99';
        
        // Add click event
        btn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // Show/hide button based on scroll position
    const backToTop = document.querySelector('.back-to-top');
    if (window.scrollY > 300) {
        backToTop.style.opacity = '1';
    } else {
        backToTop.style.opacity = '0';
    }
});