// Test script for currency.js functionality

document.addEventListener('DOMContentLoaded', function() {
    console.log('Testing currency.js functionality...');
    
    // Create a test container
    const testContainer = document.createElement('div');
    testContainer.id = 'currency-test-container';
    testContainer.style.position = 'fixed';
    testContainer.style.top = '10px';
    testContainer.style.right = '10px';
    testContainer.style.backgroundColor = '#f0f0f0';
    testContainer.style.padding = '15px';
    testContainer.style.borderRadius = '5px';
    testContainer.style.boxShadow = '0 0 10px rgba(0,0,0,0.1)';
    testContainer.style.zIndex = '9999';
    testContainer.style.maxWidth = '300px';
    
    // Add heading
    const heading = document.createElement('h3');
    heading.textContent = 'Currency.js Test';
    heading.style.marginTop = '0';
    heading.style.marginBottom = '10px';
    testContainer.appendChild(heading);
    
    // Add test price elements
    const prices = [1999, 4999, 9999, 15999];
    
    prices.forEach((price, index) => {
        const priceRow = document.createElement('div');
        priceRow.style.marginBottom = '10px';
        priceRow.style.display = 'flex';
        priceRow.style.justifyContent = 'space-between';
        
        const priceLabel = document.createElement('span');
        priceLabel.textContent = `Price ${index + 1}:`;
        priceLabel.style.fontWeight = 'bold';
        
        const priceValue = document.createElement('span');
        priceValue.classList.add('price');
        priceValue.textContent = price;
        priceValue.setAttribute('data-price', price);
        
        priceRow.appendChild(priceLabel);
        priceRow.appendChild(priceValue);
        testContainer.appendChild(priceRow);
    });
    
    // Add currency selector
    const selectorRow = document.createElement('div');
    selectorRow.style.marginTop = '15px';
    
    const selectorLabel = document.createElement('label');
    selectorLabel.textContent = 'Select Currency: ';
    selectorLabel.style.marginRight = '10px';
    
    const selector = document.createElement('select');
    selector.id = 'currency-selector';
    
    const currencies = [
        { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'GBP', symbol: '£', name: 'British Pound' }
    ];
    
    currencies.forEach(currency => {
        const option = document.createElement('option');
        option.value = currency.code;
        option.textContent = `${currency.code} (${currency.symbol})`;
        selector.appendChild(option);
    });
    
    selectorRow.appendChild(selectorLabel);
    selectorRow.appendChild(selector);
    testContainer.appendChild(selectorRow);
    
    // Add close button
    const closeButton = document.createElement('button');
    closeButton.textContent = 'Close';
    closeButton.style.marginTop = '15px';
    closeButton.style.padding = '5px 10px';
    closeButton.style.backgroundColor = '#e74c3c';
    closeButton.style.color = 'white';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '3px';
    closeButton.style.cursor = 'pointer';
    
    closeButton.addEventListener('click', function() {
        document.body.removeChild(testContainer);
    });
    
    testContainer.appendChild(closeButton);
    
    // Add the test container to the body
    document.body.appendChild(testContainer);
    
    // Set up event listener for currency selector
    selector.addEventListener('change', function() {
        const selectedCurrency = this.value;
        console.log(`Currency changed to ${selectedCurrency}`);
        
        // This should trigger the currency conversion in currency.js
        const event = new CustomEvent('currencyChange', { detail: { currency: selectedCurrency } });
        document.dispatchEvent(event);
    });
});