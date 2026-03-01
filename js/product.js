// Product Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize product image gallery
    initProductGallery();
    
    // Initialize image zoom functionality
    initImageZoom();
    
    // Initialize quantity controls
    initQuantityControls();
    
    // Initialize product tabs
    initProductTabs();
    
    // Initialize color and size selection
    initAttributeSelection();
    
    // Initialize review system
    initReviewSystem();
    
    // Initialize size guide modal
    initSizeGuideModal();
    
    // Initialize 3D effects for product cards
    init3DEffects();
    
    // Initialize back to top button
    initBackToTop();
});

// Product Gallery
function initProductGallery() {
    const mainImage = document.getElementById('main-product-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Update main image source
            const imgSrc = this.getAttribute('data-img');
            mainImage.src = imgSrc;
            
            // Update active thumbnail
            thumbnails.forEach(thumb => thumb.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Image Zoom Functionality
function initImageZoom() {
    const mainImage = document.getElementById('main-product-image');
    const lens = document.querySelector('.image-zoom-lens');
    const result = document.querySelector('.image-zoom-result');
    
    if (!mainImage || !lens || !result) return;
    
    let active = false;
    
    // Set up the lens and result initially
    mainImage.addEventListener('mouseenter', function() {
        active = true;
        lens.style.display = 'block';
        result.style.display = 'block';
        updateZoom(event);
    });
    
    mainImage.addEventListener('mouseleave', function() {
        active = false;
        lens.style.display = 'none';
        result.style.display = 'none';
    });
    
    mainImage.addEventListener('mousemove', function(e) {
        if (active) {
            updateZoom(e);
        }
    });
    
    function updateZoom(e) {
        // Get cursor position
        const pos = getCursorPos(e);
        
        // Calculate position of lens
        let x = pos.x - (lens.offsetWidth / 2);
        let y = pos.y - (lens.offsetHeight / 2);
        
        // Prevent lens from going outside the image
        if (x > mainImage.width - lens.offsetWidth) { x = mainImage.width - lens.offsetWidth; }
        if (x < 0) { x = 0; }
        if (y > mainImage.height - lens.offsetHeight) { y = mainImage.height - lens.offsetHeight; }
        if (y < 0) { y = 0; }
        
        // Set lens position
        lens.style.left = x + 'px';
        lens.style.top = y + 'px';
        
        // Calculate ratio between result div and lens
        const cx = result.offsetWidth / lens.offsetWidth;
        const cy = result.offsetHeight / lens.offsetHeight;
        
        // Set background properties for the result div
        result.style.backgroundImage = `url('${mainImage.src}')`;
        result.style.backgroundSize = (mainImage.width * cx) + 'px ' + (mainImage.height * cy) + 'px';
        result.style.backgroundPosition = '-' + (x * cx) + 'px -' + (y * cy) + 'px';
    }
    
    function getCursorPos(e) {
        let a, x = 0, y = 0;
        e = e || window.event;
        a = mainImage.getBoundingClientRect();
        x = e.pageX - a.left - window.pageXOffset;
        y = e.pageY - a.top - window.pageYOffset;
        return { x, y };
    }
}

// Quantity Controls
function initQuantityControls() {
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    const quantityInput = document.querySelector('.quantity-input');
    
    if (!minusBtn || !plusBtn || !quantityInput) return;
    
    minusBtn.addEventListener('click', function() {
        let value = parseInt(quantityInput.value);
        if (value > 1) {
            quantityInput.value = value - 1;
        }
    });
    
    plusBtn.addEventListener('click', function() {
        let value = parseInt(quantityInput.value);
        let max = parseInt(quantityInput.getAttribute('max'));
        if (value < max) {
            quantityInput.value = value + 1;
        } else {
            showNotification('Maximum quantity reached', 'warning');
        }
    });
    
    quantityInput.addEventListener('change', function() {
        let value = parseInt(this.value);
        let min = parseInt(this.getAttribute('min'));
        let max = parseInt(this.getAttribute('max'));
        
        if (value < min) {
            this.value = min;
        } else if (value > max) {
            this.value = max;
            showNotification('Maximum quantity reached', 'warning');
        }
    });
}

// Product Tabs
function initProductTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    if (!tabBtns.length || !tabContents.length) return;
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons and contents
            tabBtns.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to current button
            this.classList.add('active');
            
            // Show corresponding content
            const target = this.getAttribute('data-tab');
            document.getElementById(target).classList.add('active');
        });
    });
}

// Color and Size Selection
function initAttributeSelection() {
    // Color selection
    const colorOptions = document.querySelectorAll('.color-option');
    const selectedColor = document.getElementById('selected-color');
    
    if (colorOptions.length && selectedColor) {
        colorOptions.forEach(option => {
            option.addEventListener('click', function() {
                colorOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                selectedColor.textContent = this.getAttribute('data-color');
            });
        });
    }
    
    // Size selection
    const sizeOptions = document.querySelectorAll('.size-option:not(.out-of-stock)');
    const selectedSize = document.getElementById('selected-size');
    
    if (sizeOptions.length && selectedSize) {
        sizeOptions.forEach(option => {
            option.addEventListener('click', function() {
                sizeOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                selectedSize.textContent = this.textContent.trim();
            });
        });
    }
}

// Review System
function initReviewSystem() {
    // Write review button
    const writeReviewBtn = document.querySelector('.write-review-btn');
    const reviewForm = document.querySelector('.write-review-form');
    const cancelBtn = document.querySelector('.cancel-btn');
    
    if (writeReviewBtn && reviewForm) {
        writeReviewBtn.addEventListener('click', function() {
            reviewForm.classList.add('active');
            // Scroll to form
            reviewForm.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    if (cancelBtn && reviewForm) {
        cancelBtn.addEventListener('click', function() {
            reviewForm.classList.remove('active');
        });
    }
    
    // Rating selection
    const ratingStars = document.querySelectorAll('.rating-input i');
    
    if (ratingStars.length) {
        ratingStars.forEach((star, index) => {
            star.addEventListener('click', function() {
                // Reset all stars
                ratingStars.forEach(s => s.classList.remove('active'));
                
                // Set active stars up to the clicked one
                for (let i = 0; i <= index; i++) {
                    ratingStars[i].classList.add('active');
                }
            });
        });
    }
    
    // Review filters
    const filterOptions = document.querySelectorAll('.filter-option');
    
    if (filterOptions.length) {
        filterOptions.forEach(option => {
            option.addEventListener('click', function() {
                const filterGroup = this.closest('.filter-options');
                filterGroup.querySelectorAll('.filter-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                this.classList.add('active');
                
                // Here you would typically filter the reviews based on the selected option
                // For demo purposes, we'll just show a notification
                showNotification(`Filtered by ${this.textContent.trim()}`, 'info');
            });
        });
    }
    
    // Helpful buttons
    const helpfulBtns = document.querySelectorAll('.helpful-btn');
    
    if (helpfulBtns.length) {
        helpfulBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                this.classList.toggle('active');
                const count = this.querySelector('span');
                let value = parseInt(count.textContent);
                
                if (this.classList.contains('active')) {
                    count.textContent = value + 1;
                    showNotification('Thank you for your feedback!', 'success');
                } else {
                    count.textContent = value - 1;
                }
            });
        });
    }
    
    // Review submission
    const submitReviewBtn = document.querySelector('.submit-review-btn');
    const reviewTitleInput = document.querySelector('input[name="review_title"]');
    const reviewTextarea = document.querySelector('textarea[name="review_text"]');
    
    if (submitReviewBtn && reviewTitleInput && reviewTextarea) {
        submitReviewBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Simple validation
            if (!reviewTitleInput.value.trim()) {
                showNotification('Please enter a review title', 'error');
                reviewTitleInput.focus();
                return;
            }
            
            if (!reviewTextarea.value.trim()) {
                showNotification('Please enter your review', 'error');
                reviewTextarea.focus();
                return;
            }
            
            // Check if rating is selected
            const activeStars = document.querySelectorAll('.rating-input i.active');
            if (!activeStars.length) {
                showNotification('Please select a rating', 'error');
                return;
            }
            
            // Here you would typically submit the review to the server
            // For demo purposes, we'll just show a success message and reset the form
            showNotification('Your review has been submitted successfully!', 'success');
            
            // Reset form
            reviewTitleInput.value = '';
            reviewTextarea.value = '';
            ratingStars.forEach(star => star.classList.remove('active'));
            reviewForm.classList.remove('active');
            
            // Scroll back to reviews section
            document.querySelector('.reviews-content').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// Size Guide Modal
function initSizeGuideModal() {
    const sizeGuideLink = document.querySelector('.size-guide-link');
    const modal = document.querySelector('.modal');
    const closeModal = document.querySelector('.close-modal');
    
    if (!sizeGuideLink || !modal || !closeModal) return;
    
    sizeGuideLink.addEventListener('click', function(e) {
        e.preventDefault();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    closeModal.addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    // Close modal when clicking outside the content
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Size guide tabs
    const sizeTabs = document.querySelectorAll('.size-guide-tab');
    const sizeContents = document.querySelectorAll('.size-guide-content');
    
    if (sizeTabs.length && sizeContents.length) {
        sizeTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                sizeTabs.forEach(t => t.classList.remove('active'));
                sizeContents.forEach(c => c.classList.remove('active'));
                
                this.classList.add('active');
                const target = this.getAttribute('data-tab');
                document.getElementById(target).classList.add('active');
            });
        });
    }
}

// 3D Effects for Product Cards
function init3DEffects() {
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
            
            this.style.transform = `translateY(-10px) rotateX(${-deltaY}deg) rotateY(${deltaX}deg)`;
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
            setTimeout(() => {
                this.style.transition = '';
            }, 300);
        });
        
        card.addEventListener('mouseenter', function() {
            this.style.transition = 'transform 0.3s';
        });
    });
}

// Back to Top Button
function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (!backToTopBtn) return;
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopBtn.style.display = 'flex';
            setTimeout(() => {
                backToTopBtn.style.opacity = '1';
            }, 10);
        } else {
            backToTopBtn.style.opacity = '0';
            setTimeout(() => {
                backToTopBtn.style.display = 'none';
            }, 300);
        }
    });
    
    // Scroll to top when button is clicked
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Product Actions
document.addEventListener('DOMContentLoaded', function() {
    // Add to Cart Button
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            const productTitle = document.querySelector('.product-title').textContent;
            const quantity = parseInt(document.querySelector('.quantity-input').value);
            const color = document.getElementById('selected-color').textContent;
            const size = document.getElementById('selected-size').textContent;
            
            // Here you would typically add the product to the cart via AJAX
            // For demo purposes, we'll just show a notification
            showNotification(`Added ${quantity} ${productTitle} (${color}, ${size}) to cart`, 'success');
            
            // Update cart count
            updateCartCount(quantity);
            
            // Add animation to cart icon
            animateCartIcon();
        });
    }
    
    // Buy Now Button
    const buyNowBtn = document.querySelector('.buy-now-btn');
    if (buyNowBtn) {
        buyNowBtn.addEventListener('click', function() {
            const productTitle = document.querySelector('.product-title').textContent;
            const quantity = parseInt(document.querySelector('.quantity-input').value);
            const color = document.getElementById('selected-color').textContent;
            const size = document.getElementById('selected-size').textContent;
            
            // Here you would typically add the product to the cart and redirect to checkout
            // For demo purposes, we'll just show a notification
            showNotification(`Proceeding to checkout with ${quantity} ${productTitle} (${color}, ${size})`, 'info');
            
            // Simulate redirect to checkout page
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 1500);
        });
    }
    
    // Wishlist Button
    const wishlistBtn = document.querySelector('.wishlist-btn');
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', function() {
            this.classList.toggle('active');
            
            if (this.classList.contains('active')) {
                // Change icon to filled heart
                this.querySelector('i').classList.remove('far');
                this.querySelector('i').classList.add('fas');
                
                showNotification('Added to wishlist', 'success');
                updateWishlistCount(1);
            } else {
                // Change icon back to outline heart
                this.querySelector('i').classList.remove('fas');
                this.querySelector('i').classList.add('far');
                
                showNotification('Removed from wishlist', 'info');
                updateWishlistCount(-1);
            }
        });
    }
    
    // Compare Button
    const compareBtn = document.querySelector('.compare-btn');
    if (compareBtn) {
        compareBtn.addEventListener('click', function() {
            const productTitle = document.querySelector('.product-title').textContent;
            
            // Here you would typically add the product to the compare list
            // For demo purposes, we'll just show a notification
            showNotification(`Added ${productTitle} to compare list`, 'success');
            
            // Simulate redirect to compare page
            setTimeout(() => {
                window.location.href = 'compare.html';
            }, 1500);
        });
    }
    
    // Check Store Availability
    const checkAvailabilityBtn = document.querySelector('.check-availability-btn');
    if (checkAvailabilityBtn) {
        checkAvailabilityBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const zipcode = document.querySelector('.store-availability-input').value.trim();
            
            if (!zipcode) {
                showNotification('Please enter a zipcode or city', 'error');
                return;
            }
            
            // Here you would typically check store availability via AJAX
            // For demo purposes, we'll just show a notification
            showNotification(`Checking availability in ${zipcode}...`, 'info');
            
            // Simulate API call
            setTimeout(() => {
                showNotification('Product is available in 3 stores near you!', 'success');
                
                // Redirect to stores page
                setTimeout(() => {
                    window.location.href = 'stores.html';
                }, 1500);
            }, 1500);
        });
    }
});

// Helper Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Add icon based on type
    let icon = '';
    switch (type) {
        case 'success':
            icon = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle"></i>';
            break;
        default:
            icon = '<i class="fas fa-info-circle"></i>';
    }
    
    notification.innerHTML = `
        <div class="notification-content">
            ${icon}
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Add active class after a small delay (for animation)
    setTimeout(() => {
        notification.classList.add('active');
    }, 10);
    
    // Add close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', function() {
        closeNotification(notification);
    });
    
    // Auto close after 5 seconds
    setTimeout(() => {
        closeNotification(notification);
    }, 5000);
}

function closeNotification(notification) {
    notification.classList.remove('active');
    
    // Remove from DOM after animation completes
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

function updateCartCount(quantity) {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        let currentCount = parseInt(cartCount.textContent);
        cartCount.textContent = currentCount + quantity;
    }
}

function updateWishlistCount(change) {
    const wishlistCount = document.querySelector('.wishlist-count');
    if (wishlistCount) {
        let currentCount = parseInt(wishlistCount.textContent);
        wishlistCount.textContent = currentCount + change;
    }
}

function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.classList.add('animate');
        
        setTimeout(() => {
            cartIcon.classList.remove('animate');
        }, 500);
    }
}