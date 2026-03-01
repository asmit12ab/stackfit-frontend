// import { getProducts, getComparison } from './api.js';
// Compare Page JavaScript

document.addEventListener('DOMContentLoaded', function() {

    // --- Elements ---
    const dynamicBlock = document.getElementById('dynamic-compare-block');
    const chooseCard = document.getElementById('choose-product-card');
    const productModal = document.getElementById('product-modal');
    const openModalBtn = document.getElementById('open-product-modal-btn');
    const closeModalBtn = document.getElementById('close-product-modal-btn');
    const productGrid = document.getElementById('product-catalog-grid');
    const filterSearch = document.getElementById('filter-search');
    const filterBrand = document.getElementById('filter-brand');
    const filterCategory = document.getElementById('filter-category');

    // --- Show choose card if no product selected ---
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product_id');
    if (productId && dynamicBlock) {
        chooseCard.style.display = 'none';
        fetchProductAndRenderCompare(productId);
    } else {
        if (chooseCard) chooseCard.style.display = 'flex';
        if (dynamicBlock) dynamicBlock.style.display = 'none';
    }

    // --- Modal open/close logic ---
    if (openModalBtn) openModalBtn.onclick = () => { productModal.style.display = 'flex'; fetchAndRenderProductCatalog(); };
    if (closeModalBtn) closeModalBtn.onclick = () => { productModal.style.display = 'none'; };
    window.onclick = function(e) { if (e.target === productModal) productModal.style.display = 'none'; };

    // --- Product catalog state ---
    let allProducts = [];
    let allBrands = [];
    let allCategories = [];

    // --- Fetch and render product catalog for modal ---
    async function fetchAndRenderProductCatalog() {
        // Fetch all products, brands, categories
        try {
            const res = await fetch('http://127.0.0.1:8000/api/products/');
            const data = await res.json();
            allProducts = data;
            // Extract unique brands/categories
            allBrands = [...new Set(data.map(p => p.brand).filter(Boolean))];
            allCategories = [...new Set(data.map(p => p.category && p.category.name).filter(Boolean))];
            // Populate filter dropdowns
            filterBrand.innerHTML = '<option value="">All Brands</option>' + allBrands.map(b => `<option value="${b}">${b}</option>`).join('');
            filterCategory.innerHTML = '<option value="">All Categories</option>' + allCategories.map(c => `<option value="${c}">${c}</option>`).join('');
            renderProductGrid();
        } catch (err) {
            productGrid.innerHTML = '<div style="color:#c00;">Could not load products.</div>';
        }
    }

    // --- Render product grid with filters ---
    function renderProductGrid() {
        let filtered = allProducts;
        const search = filterSearch.value.trim().toLowerCase();
        const brand = filterBrand.value;
        const category = filterCategory.value;
        if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
        if (brand) filtered = filtered.filter(p => p.brand === brand);
        if (category) filtered = filtered.filter(p => p.category && p.category.name === category);
        if (!filtered.length) {
            productGrid.innerHTML = '<div style="color:#888;">No products found.</div>';
            return;
        }
        productGrid.innerHTML = filtered.map(product => `
            <div class="product-card" style="cursor:pointer;" data-product-id="${product.id}">
                <img class="product-img" src="${product.images && product.images[0] ? product.images[0] : '../Images/placeholder.png'}" alt="${product.name}">
                <div class="product-info">
                  <div class="product-title">${product.name}</div>
                  <div class="product-brand">${product.brand}</div>
                  <div class="product-rating">${product.platform_prices && product.platform_prices[0] ? '★'.repeat(Math.round(product.platform_prices[0].rating)) : ''} <span style='color:#888;'>( ${product.platform_prices && product.platform_prices[0] ? product.platform_prices[0].review_count : ''} )</span></div>
                  <div class="product-price">₹${product.platform_prices && product.platform_prices[0] ? product.platform_prices[0].price : 'N/A'}</div>
                </div>
            </div>
        `).join('');
        // Add click listeners
        Array.from(productGrid.querySelectorAll('.product-card')).forEach(card => {
            card.onclick = function() {
                const pid = card.getAttribute('data-product-id');
                productModal.style.display = 'none';
                window.location.search = '?product_id=' + pid;
            };
        });
    }

    // --- Filter events ---
    if (filterSearch) filterSearch.oninput = renderProductGrid;
    if (filterBrand) filterBrand.onchange = renderProductGrid;
    if (filterCategory) filterCategory.onchange = renderProductGrid;

    async function fetchProductAndRenderCompare(productId) {
        try {
            const token = localStorage.getItem('stackfit_token');
            const res = await fetch(`http://127.0.0.1:8000/api/products/${productId}/`, {
                headers: token ? { 'Authorization': `Token ${token}` } : {}
            });
            if (!res.ok) throw new Error('Product not found');
            const data = await res.json();
            renderDynamicCompareBlock(data);
        } catch (err) {
            if (dynamicBlock) {
                dynamicBlock.innerHTML = `<div class="error">Could not load product comparison.</div>`;
                dynamicBlock.style.display = 'block';
            }
        }
    }

    function renderDynamicCompareBlock(data) {
        if (!dynamicBlock) return;
        // Find best price offer
        let bestOffer = null;
        if (data.platform_prices && data.platform_prices.length) {
            bestOffer = data.platform_prices.reduce((min, o) => (o.price < min.price ? o : min), data.platform_prices[0]);
        }
        // Product Card (modernized)
        let img = (data.images && data.images.length) ? data.images[0] : '../Images/placeholder.png';
        let bestPriceSummary = bestOffer ? `<div class="best-price-summary">Best Price: ₹${bestOffer.price} on <b>${bestOffer.platform}</b> <span class='best-price-badge'>Best Deal</span></div>` : '';
        let productCard = `
            <div class="selected-product">
                <div class="selected-product-image"><img src="${img}" alt="${data.name}" style="max-width:120px;"></div>
                <div class="selected-product-info">
                    <h2>${data.name}</h2>
                    <div style="margin-bottom:4px; color:#666;">Brand: <b>${data.brand}</b></div>
                    <div style="margin-bottom:4px; color:#666;">Category: <b>${data.category.name}</b></div>
                    <div style="margin-bottom:4px; color:#666;">${data.description || ''}</div>
                    <div style="margin-bottom:4px; color:#666;">${data.properties || ''}</div>
                    ${bestPriceSummary}
                </div>
            </div>
        `;
        // Platform Table (modernized, highlight best price row)
        let table = `<div class="comparison-table-container"><table class="comparison-table" style="margin-bottom:16px;">
            <thead><tr><th>Platform</th><th>Price</th><th>Original Price</th><th>Rating</th><th>Reviews</th><th>Stock</th><th>Buy</th></tr></thead><tbody>`;
        for (const offer of data.platform_prices) {
            const isBest = bestOffer && offer.platform === bestOffer.platform && offer.price === bestOffer.price;
            table += `<tr${isBest ? ' class="best-price-row"' : ''}>
                <td>${offer.platform}${isBest ? ' <span class="best-price-badge">Best</span>' : ''}</td>
                <td>₹${offer.price}</td>
                <td>₹${offer.original_price}</td>
                <td><i class="fas fa-star" style="color:#f5b50a;"></i> ${offer.rating}</td>
                <td>${offer.review_count}</td>
                <td>${offer.stock_status}</td>
                <td><a href="${offer.url}" class="btn primary-btn" target="_blank">Buy Now</a></td>
            </tr>`;
        }
        table += `</tbody></table></div>`;
        // Price Alert Button (premium only)
        let isPremium = false;
        try {
            const sub = JSON.parse(localStorage.getItem('stackfit_subscription') || '{}');
            isPremium = sub && sub.plan && sub.plan.toLowerCase() === 'premium';
        } catch {}
        let priceAlert = isPremium
            ? `<button class="btn outline-btn" id="set-price-alert-btn">Set Price Alert</button>`
            : `<div style="color:#888; font-size:0.98em; margin-top:8px;">Upgrade to premium to set price alerts.</div>`;
        dynamicBlock.innerHTML = productCard + table + priceAlert;
        dynamicBlock.style.display = 'block';
        // Price alert click
        if (isPremium) {
            document.getElementById('set-price-alert-btn').onclick = function() {
                alert('Price alert set! (Implement backend logic as needed)');
            };
        }
    }
});


    // Initialize
    function init() {
        // Add event listeners
        productSlots.forEach(slot => {
            slot.addEventListener('click', handleSlotClick);
        });

        startCompareBtn.addEventListener('click', startComparison);
        clearSelectionBtn.addEventListener('click', clearSelection);
        backToSelectionBtn.addEventListener('click', backToSelection);
        printComparisonBtn.addEventListener('click', printComparison);
        closeModalBtn.addEventListener('click', closeModal);
        searchButton.addEventListener('click', searchProducts);
        productSearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });

        applyFiltersBtn.addEventListener('click', applyFilters);
        resetFiltersBtn.addEventListener('click', resetFilters);

        // Add event listeners to product items
        productItems.forEach(item => {
            const selectBtn = item.querySelector('.select-product');
            selectBtn.addEventListener('click', () => selectProduct(item));
        });

        // Close modal when clicking outside
        window.addEventListener('click', function(e) {
            if (e.target === productSearchModal) {
                closeModal();
            }
        });

        // Initialize 3D effects for product cards
        initProductCard3DEffects();
    }

    // Handle slot click
    function handleSlotClick(e) {
        const slot = e.currentTarget;
        if (slot.classList.contains('empty')) {
            currentSlot = slot;
            openProductSearchModal();
        }
    }

    // Open product search modal
    function openProductSearchModal() {
        productSearchModal.style.display = 'block';
        productSearchInput.focus();
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    // Close modal
    function closeModal() {
        productSearchModal.style.display = 'none';
        document.body.style.overflow = ''; // Enable scrolling
    }

    // Search products
    function searchProducts() {
        const searchTerm = productSearchInput.value.toLowerCase();
        
        productItems.forEach(item => {
            const productName = item.querySelector('h4').textContent.toLowerCase();
            const isVisible = productName.includes(searchTerm);
            item.style.display = isVisible ? 'block' : 'none';
        });
    }

    // Apply filters
    function applyFilters() {
        const categoryFilter = document.getElementById('category-filter').value;
        const brandFilter = document.getElementById('brand-filter').value;
        const priceFilter = document.getElementById('price-filter').value;

        currentFilters = {
            category: categoryFilter,
            brand: brandFilter,
            price: priceFilter
        };

        filterProducts();
    }

    // Reset filters
    function resetFilters() {
        document.getElementById('category-filter').value = 'all';
        document.getElementById('brand-filter').value = 'all';
        document.getElementById('price-filter').value = 'all';

        currentFilters = {
            category: 'all',
            brand: 'all',
            price: 'all'
        };

        filterProducts();
    }

    // Filter products
    function filterProducts() {
        productItems.forEach(item => {
            const category = item.dataset.category;
            const brand = item.dataset.brand;
            const price = parseFloat(item.dataset.price);

            let isVisible = true;

            if (currentFilters.category !== 'all' && category !== currentFilters.category) {
                isVisible = false;
            }

            if (currentFilters.brand !== 'all' && brand !== currentFilters.brand) {
                isVisible = false;
            }

            if (currentFilters.price !== 'all') {
                const priceRange = currentFilters.price.split('-');
                if (priceRange.length === 2) {
                    const minPrice = parseInt(priceRange[0]);
                    const maxPrice = parseInt(priceRange[1]);
                    if (price < minPrice || price > maxPrice) {
                        isVisible = false;
                    }
                } else if (currentFilters.price === '150+' && price < 150) {
                    isVisible = false;
                }
            }

            item.style.display = isVisible ? 'block' : 'none';
        });
    }

    // Select product
    function selectProduct(item) {
        if (!currentSlot) return;

        const productId = item.dataset.id;
        const product = products.find(p => p.id === productId);

        if (!product) return;

        // Check if product is already selected
        if (selectedProducts.some(p => p.id === productId)) {
            showNotification('This product is already selected for comparison');
            return;
        }

        // Add product to slot
        currentSlot.classList.remove('empty');
        currentSlot.innerHTML = `
            <div class="selected-product">
                <div class="selected-product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="selected-product-info">
                    <h4>${product.name}</h4>
                    <div class="selected-product-meta">
                        <span class="selected-product-price">${product.price}</span>
                        <div class="selected-product-rating">
                            <i class="fas fa-star"></i>
                            <span>${product.rating}</span>
                        </div>
                    </div>
                </div>
                <button class="remove-product" data-slot-id="${currentSlot.id}"><i class="fas fa-times"></i></button>
            </div>
        `;

        // Add remove event listener
        const removeBtn = currentSlot.querySelector('.remove-product');
        removeBtn.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent slot click
            removeProduct(this.dataset.slotId);
        });

        // Add product to selected products array
        selectedProducts.push({
            ...product,
            slotId: currentSlot.id
        });

        // Update buttons state
        updateButtonsState();

        // Close modal
        closeModal();
        currentSlot = null;

        // Show notification
        showNotification('Product added to comparison');
    }

    // Remove product
    function removeProduct(slotId) {
        const slot = document.getElementById(slotId);
        if (!slot) return;

        // Remove product from array
        selectedProducts = selectedProducts.filter(p => p.slotId !== slotId);

        // Reset slot
        slot.classList.add('empty');
        slot.innerHTML = `
            <div class="empty-slot">
                <i class="fas fa-plus"></i>
                <p>Add Product</p>
            </div>
        `;

        // Update buttons state
        updateButtonsState();

        // Show notification
        showNotification('Product removed from comparison');
    }

    // Update buttons state
    function updateButtonsState() {
        const hasProducts = selectedProducts.length > 0;
        startCompareBtn.disabled = !hasProducts;
        clearSelectionBtn.disabled = !hasProducts;

        if (hasProducts) {
            startCompareBtn.classList.remove('disabled');
            clearSelectionBtn.classList.remove('disabled');
        } else {
            startCompareBtn.classList.add('disabled');
            clearSelectionBtn.classList.add('disabled');
        }
    }

    // Clear selection
    function clearSelection() {
        selectedProducts = [];

        // Reset all slots
        productSlots.forEach(slot => {
            slot.classList.add('empty');
            slot.innerHTML = `
                <div class="empty-slot">
                    <i class="fas fa-plus"></i>
                    <p>Add Product</p>
                </div>
            `;
        });

        // Update buttons state
        updateButtonsState();

        // Show notification
        showNotification('All products removed from comparison');
    }

    // Start comparison
    function startComparison() {
        if (selectedProducts.length === 0) return;

        // Fill comparison table
        fillComparisonTable();

        // Show comparison results
        comparisonResults.style.display = 'block';

        // Scroll to results
        comparisonResults.scrollIntoView({ behavior: 'smooth' });
    }

    // Fill comparison table
    function fillComparisonTable() {
        const table = document.querySelector('.comparison-table');
        const columns = table.querySelectorAll('.product-column');

        // Reset columns
        columns.forEach(column => {
            column.innerHTML = '';
            column.classList.remove('highlight');
        });

        // Fill columns with product data
        selectedProducts.forEach((product, index) => {
            if (index >= columns.length) return;

            // Image row
            const imageCell = table.querySelector('.image-row .product-column:nth-child(' + (index + 2) + ')');
            imageCell.innerHTML = `<img src="${product.image}" alt="${product.name}">`;

            // Name row
            const nameCell = table.querySelector('tr:nth-child(2) .product-column:nth-child(' + (index + 2) + ')');
            nameCell.textContent = product.name;

            // Brand row
            const brandCell = table.querySelector('tr:nth-child(3) .product-column:nth-child(' + (index + 2) + ')');
            brandCell.textContent = product.brand.charAt(0).toUpperCase() + product.brand.slice(1);

            // Price row
            const priceCell = table.querySelector('tr:nth-child(4) .product-column:nth-child(' + (index + 2) + ')');
            priceCell.textContent = product.price;
            priceCell.classList.add('currency');

            // Rating row
            const ratingCell = table.querySelector('tr:nth-child(5) .product-column:nth-child(' + (index + 2) + ')');
            ratingCell.innerHTML = `<i class="fas fa-star"></i> ${product.rating}`;

            // Category row
            const categoryCell = table.querySelector('tr:nth-child(6) .product-column:nth-child(' + (index + 2) + ')');
            categoryCell.textContent = product.category.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

            // Color Options row
            const colorCell = table.querySelector('tr:nth-child(7) .product-column:nth-child(' + (index + 2) + ')');
            colorCell.textContent = product.colorOptions.join(', ');

            // Size Options row
            const sizeCell = table.querySelector('tr:nth-child(8) .product-column:nth-child(' + (index + 2) + ')');
            sizeCell.textContent = product.sizeOptions.join(', ');

            // Material row
            const materialCell = table.querySelector('tr:nth-child(9) .product-column:nth-child(' + (index + 2) + ')');
            materialCell.textContent = product.material;

            // Features row
            const featuresCell = table.querySelector('tr:nth-child(10) .product-column:nth-child(' + (index + 2) + ')');
            featuresCell.textContent = product.features;
        });

        // Highlight best values
        highlightBestValues();
    }

    // Back to selection
    function backToSelection() {
        comparisonResults.style.display = 'none';
    }

    // Print comparison
    function printComparison() {
        window.print();
    }

    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Initialize 3D effects for product cards
    function initProductCard3DEffects() {
        const cards = document.querySelectorAll('.product-card');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', handleCardHover);
            card.addEventListener('mouseleave', resetCard);
        });
    }

    // Handle card hover effect
    function handleCardHover(e) {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const angleY = -(x - centerX) / 20;
        const angleX = (y - centerY) / 20;

        card.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg)`;
    }

    // Reset card position
    function resetCard(e) {
        const card = e.currentTarget;
        card.style.transform = 'rotateX(0) rotateY(0)';
    }

    // Highlight best values
    function highlightBestValues() {
        if (selectedProducts.length <= 1) return;

        // Highlight lowest price
        const prices = selectedProducts.map(p => parseFloat(p.price.replace('₹', '').replace(',', '')));
        const minPrice = Math.min(...prices);
        prices.forEach((price, index) => {
            if (price === minPrice) {
                const priceCell = document.querySelector(`tr:nth-child(4) .product-column:nth-child(${index + 2})`);
                priceCell.classList.add('highlight');
            }
        });

        // Highlight highest rating
        // (No longer needed, old code removed)
    }
// End of file. No further code needed for removed layout.