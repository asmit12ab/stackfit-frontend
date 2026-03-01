// Chatbot Functionality for StackFit

document.addEventListener('DOMContentLoaded', function() {
    initializeChatbot();
});

function initializeChatbot() {
    const chatbotIcon = document.getElementById('chatbot-icon');
    const chatbotWindow = document.getElementById('chatbot-window');
    const closeButton = document.getElementById('close-chatbot');
    const sendButton = document.getElementById('send-message');
    const userInput = document.getElementById('user-input');
    const messagesContainer = document.getElementById('chatbot-messages');
    // Add null checks before adding event listeners
    if (chatbotIcon && chatbotWindow && userInput) {
        chatbotIcon.addEventListener('click', function() {
            chatbotWindow.style.display = chatbotWindow.style.display === 'flex' ? 'none' : 'flex';
            if (chatbotWindow.style.display === 'flex') {
                userInput.focus();
            }
        });
    }
    if (closeButton && chatbotWindow) {
        closeButton.addEventListener('click', function() {
            chatbotWindow.style.display = 'none';
        });
    }
    if (sendButton) {
        sendButton.addEventListener('click', function() {
            sendMessage();
        });
    }
    if (userInput) {
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    // Function to send user message and get bot response (async for API)
    async function sendMessage() {
        const message = userInput.value.trim();
        if (message !== '') {
            addMessage(message, 'user');
            userInput.value = '';
            showTypingIndicator();
            // Simulate response delay
            setTimeout(async () => {
                let botResponse = await getBotResponse(message);
                removeTypingIndicator();
                addMessage(botResponse, 'bot');
            }, 900);
        }
    }
    
    // Add message to chat
    function addMessage(message, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message');
        messageElement.classList.add(sender + '-message');
        
        const messageText = document.createElement('p');
        messageText.textContent = message;
        
        messageElement.appendChild(messageText);
        messagesContainer.appendChild(messageElement);
        
        // Scroll to bottom of chat
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // Show typing indicator
    function showTypingIndicator() {
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('message', 'bot-message', 'typing-indicator');
        typingIndicator.innerHTML = '<span></span><span></span><span></span>';
        
        // Add typing indicator styles
        const style = document.createElement('style');
        style.textContent = `
            .typing-indicator {
                display: flex;
                align-items: center;
                padding: 10px 15px;
            }
            
            .typing-indicator span {
                height: 8px;
                width: 8px;
                background-color: #777;
                border-radius: 50%;
                display: inline-block;
                margin-right: 5px;
                animation: typing 1s infinite ease-in-out;
            }
            
            .typing-indicator span:nth-child(1) {
                animation-delay: 0s;
            }
            
            .typing-indicator span:nth-child(2) {
                animation-delay: 0.2s;
            }
            
            .typing-indicator span:nth-child(3) {
                animation-delay: 0.4s;
                margin-right: 0;
            }
            
            @keyframes typing {
                0% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
                100% { transform: translateY(0px); }
            }
        `;
        document.head.appendChild(style);
        
        messagesContainer.appendChild(typingIndicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // Remove typing indicator
    function removeTypingIndicator() {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    // Get bot response based on user input
    function getBotResponse(userMessage) {
    const message = userMessage.toLowerCase();
    // Trending shoes
    if (message.includes('trending') && message.includes('shoe')) {
        return getTrendingShoes();
    }
    // Best price/best site
    if ((message.includes('best') && message.includes('price')) || (message.includes('lowest') && message.includes('price'))) {
        return getBestPriceSites();
    }
    // General e-commerce help
    if (message.includes('compare') || message.includes('comparison')) {
        return 'Our product comparison tool allows you to compare products side by side. You can compare prices, features, ratings, and more. Would you like to start comparing products?';
    } else if (message.includes('features') || message.includes('specifications')) {
        return 'You can view detailed features and specifications of products in the comparison table. Would you like assistance with comparing specific products?';
    } else if (message.includes('price') || message.includes('cost')) {
        return 'Our comparison tool displays product prices side by side for easy comparison. Would you like to compare prices of specific products?';
    } else if (message.includes('rating') || message.includes('reviews')) {
        return 'Ratings and reviews are displayed in the comparison table for each product. Would you like to compare ratings of specific products?';
    } else if (message.includes('availability') || message.includes('stock')) {
        return 'Product availability can be checked in the comparison tool. Would you like to compare availability of specific products?';
    } else if (message.includes('brand') || message.includes('manufacturer')) {
        return 'You can compare products by brand or manufacturer in the comparison tool. Would you like to compare products from specific brands?';
    } else if (message.includes('help') || message.includes('guide')) {
        return 'I can help you find trending products, best prices, and guide you through our site. Try asking: "What are the trending shoes today?" or "Where is the lowest price for Nike Air Max?"';
    } else {
        return 'I\'m here to assist with product comparisons, trending products, and best deals. Try asking about trending shoes, best prices, or how to use the site!';
    }
}

// --- Trending Shoes Logic ---
async function getTrendingShoes() {
    try {
        const res = await fetch('http://127.0.0.1:8000/api/products/');
        const products = await res.json();
        // Sort by review_count or rating, pick top 3
        const trending = products
            .filter(p => p.category && p.category.name && p.category.name.toLowerCase().includes('shoe'))
            .sort((a, b) => ((b.platform_prices?.[0]?.review_count || 0) - (a.platform_prices?.[0]?.review_count || 0)))
            .slice(0, 3);
        if (!trending.length) return 'No trending shoes found right now.';
        return 'Trending Shoes Today:\n' + trending.map(p => `• ${p.name} (${p.brand})`).join('\n');
    } catch {
        return 'Sorry, I could not fetch trending shoes at the moment.';
    }
}

// --- Best Price Sites Logic ---
async function getBestPriceSites() {
    try {
        const res = await fetch('http://127.0.0.1:8000/api/products/');
        const products = await res.json();
        // Find product with lowest price and its site
        let best = null;
        products.forEach(p => {
            if (p.platform_prices && p.platform_prices.length) {
                p.platform_prices.forEach(offer => {
                    if (!best || offer.price < best.price) {
                        best = { name: p.name, brand: p.brand, price: offer.price, platform: offer.platform };
                    }
                });
            }
        });
        if (!best) return 'No price data available right now.';
        return `Best price right now: ${best.name} (${best.brand}) for ₹${best.price} on ${best.platform}.`;
    } catch {
        return 'Sorry, I could not fetch best price info at the moment.';
    }
}
}
