// Currency conversion functionality for StackFit

// Exchange rates (relative to USD)
const exchangeRates = {
    INR: 1
};

// Currency symbols
const currencySymbols = {
    INR: '₹'
};

// Store original USD prices
const originalPrices = new Map();

document.addEventListener('DOMContentLoaded', function() {
    // Store original prices (assumed to be in USD)
    storePrices();
    
    // Initialize with user's preferred currency or default to INR
    const userPreferences = window.userPreferences || { currency: 'INR' };
    convertPrices(userPreferences.currency);
    
    // Listen for currency change events from user_preferences.js
    document.addEventListener('currencyChange', function(event) {
        if (event.detail && event.detail.currency) {
            convertPrices(event.detail.currency);
        }
    });
});

/**
 * Store original USD prices for later conversion
 */
function storePrices() {
    // Find all elements with price information
    const priceElements = document.querySelectorAll('.product-price .current-price, .original-price, .price, .product-card .price');
    
    priceElements.forEach((element, index) => {
        // Get the current text content
        const priceText = element.textContent.trim();
        
        // Extract the numeric value from the price text (remove $ and any commas)
        const numericValue = parseFloat(priceText.replace(/[$,₹€£]/g, ''));
        
        if (!isNaN(numericValue)) {
            // Store the original price with a unique identifier
            const id = element.id || `price-${index}`;
            if (!element.id) element.id = id;
            
            // Assume price is in USD if it has $ symbol, otherwise convert back to USD
            if (priceText.includes('$')) {
                originalPrices.set(id, numericValue);
            } else if (priceText.includes('₹')) {
                originalPrices.set(id, numericValue / exchangeRates.INR);
            } else if (priceText.includes('€')) {
                originalPrices.set(id, numericValue / exchangeRates.EUR);
            } else if (priceText.includes('£')) {
                originalPrices.set(id, numericValue / exchangeRates.GBP);
            } else {
                // If no currency symbol, assume USD
                originalPrices.set(id, numericValue);
            }
        }
    });
}

/**
 * Convert all prices to the specified currency
 * @param {string} currency - The target currency code (USD, INR, EUR, GBP)
 */
function convertPrices(currency = 'INR') {
    if (!exchangeRates[currency]) {
        console.error(`Unsupported currency: ${currency}`);
        return;
    }
    
    // Find all elements with price information
    const priceElements = document.querySelectorAll('.product-price .current-price, .original-price, .price, .product-card .price');
    
    priceElements.forEach((element, index) => {
        const id = element.id || `price-${index}`;
        
        // Get the original USD price
        const originalPrice = originalPrices.get(id);
        
        if (originalPrice !== undefined) {
            // Convert to target currency
            const convertedValue = originalPrice * exchangeRates[currency];
            
            // Format the price with the appropriate currency symbol and thousands separators
            const formattedPrice = formatCurrency(convertedValue, currency);
            
            // Update the element's text content
            element.textContent = formattedPrice;
        }
    });
    
    console.log(`Price conversion to ${currency} completed`);
}

/**
 * Format a number as currency
 * @param {number} amount - The amount to format
 * @param {string} currency - The currency code
 * @returns {string} - Formatted amount with currency symbol
 */
function formatCurrency(amount, currency = 'INR') {
    const symbol = currencySymbols[currency] || '';
    return symbol + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}