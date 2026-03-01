// const API_BASE_URL = 'http://127.0.0.1:8000/api/'; // Change to your deployed backend URL

// // User Authentication (JWT)
// window.login = async function(username, password) {
//   const res = await fetch(`${API_BASE_URL}auth/login/`, {
//     method: 'POST',
//     headers: {'Content-Type': 'application/json'},
//     body: JSON.stringify({username, password})
//   });
//   return res.json();
// }

// window.register = async function(username, email, password, phone) {
//   const res = await fetch(`${API_BASE_URL}auth/register/`, {
//     method: 'POST',
//     headers: {'Content-Type': 'application/json'},
//     body: JSON.stringify({username, email, password, phone})
//   });
//   return res.json();
// }

// // Get Products
// window.getProducts = async function() {
//   const res = await fetch(`${API_BASE_URL}products/`);
//   return res.json();
// }

// // Get Product Comparison Data
// window.getComparison = async function(productId, token) {
//     const res = await fetch(`${API_BASE_URL}compare/?product_id=${productId}`, {
//         headers: { 'Authorization': `Token ${token}` }
//     });
//     return res.json();
// }

// // Get Subscription Info
// window.getSubscription = async function(token) {
//     const res = await fetch(`${API_BASE_URL}subscription/`, {
//         headers: { 'Authorization': `Token ${token}` }
//     });
//     return res.json();
// }

// // Make Payment (Razorpay) - CORRECTED
// window.createPayment = async function(amount, token) {
//     if (!token) {
//         alert('You are not logged in. Redirecting to login page...');
//         window.location.href = '/pages/login.html';
//         throw new Error('No token found');
//     }
//     const res = await fetch(`${API_BASE_URL}razorpay-payment/`, {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Token ${token}`
//         },
//         body: JSON.stringify({amount})
//     });
//     if (!res.ok) {
//         const text = await res.text();
//         if (res.status === 403 && text.includes('Authentication credentials')) {
//             alert('Session expired or not logged in. Please log in again.');
//         } else {
//             alert('Payment initiation failed. [' + res.status + '] ' + text);
//         }
//         console.error('Payment API error:', res.status, text);
//         throw new Error('Payment API error: ' + res.status);
//     }
//     return res.json();
// }

// // Set Price Alert
// window.setPriceAlert = async function(productId, targetPrice, token) {
//     const res = await fetch(`${API_BASE_URL}alerts/`, {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Token ${token}`
//         },
//         body: JSON.stringify({product: productId, target_price: targetPrice})
//     });
//     return res.json();
// }

// // Error and Loading State Example
// window.safeApiCall = async function(apiFunc, ...args) {
//   try {
//     const data = await apiFunc(...args);
//     return { data, error: null };
//   } catch (error) {
//     return { data: null, error: error.message };
//   }
// }




const API_BASE_URL = 'http://127.0.0.1:8000/api/'; // Change to your deployed backend URL

// User Authentication (JWT)
async function login(username, password) {
  const res = await fetch(`${API_BASE_URL}auth/login/`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password})
  });
  return res.json();
}

async function register(username, email, password, phone) {
  const res = await fetch(`${API_BASE_URL}auth/register/`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, email, password, phone})
  });
  return res.json();
}

// Get Products with optional category filter
async function getProducts(category = null) {
  let url = `${API_BASE_URL}products/`;
  if (category) {
    url += `?category=${encodeURIComponent(category)}`;
  }
  const res = await fetch(url);
  return res.json();
}

// Get Product Comparison Data
async function getComparison(productId, token) {
  const res = await fetch(`${API_BASE_URL}compare/?product_id=${productId}`, {
    headers: { 'Authorization': `Token ${token}` }
  });
  return res.json();
}

// Get Subscription Info
async function getSubscription(token) {
  const res = await fetch(`${API_BASE_URL}subscription/`, {
    headers: { 'Authorization': `Token ${token}` }
  });
  return res.json();
}

// Make Payment (Razorpay)
window.createPayment = async function(amount, token) {
  if (!token) {
    alert('You are not logged in. Redirecting to login page...');
    window.location.href = '/pages/login.html';
    throw new Error('No token found');
  }
  const res = await fetch(`${API_BASE_URL}razorpay-payment/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({amount})
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 403 && text.includes('Authentication credentials')) {
      alert('Session expired or not logged in. Please log in again.');
    } else {
      alert('Payment initiation failed. [' + res.status + '] ' + text);
    }
    console.error('Payment API error:', res.status, text);
    throw new Error('Payment API error: ' + res.status);
  }
  return res.json();
}

// Set Price Alert
async function setPriceAlert(productId, targetPrice, token) {
  const res = await fetch(`${API_BASE_URL}alerts/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({product: productId, target_price: targetPrice})
  });
  return res.json();
}

// Error and Loading State Helper
async function safeApiCall(apiFunc, ...args) {
  try {
    const data = await apiFunc(...args);
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
}
