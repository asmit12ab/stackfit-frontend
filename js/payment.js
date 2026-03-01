// Expose as global function for inline script usage
window.handleRazorpayPayment = async function(amount) {
  const token = localStorage.getItem('token');
  console.log('Token used for payment:', token);
  if (!token) {
    alert('You are not logged in. Please log in to continue.');
    return;
  }
  if (typeof createPayment !== 'function') return;
  const paymentData = await createPayment(amount, token);
  if (!paymentData.razorpay_order_id) {
    alert('Payment initiation failed.');
    return;
  }
  const options = {
    key: paymentData.razorpay_key_id,
    amount: paymentData.amount,
    currency: 'INR',
    name: 'StackFit',
    description: 'Subscription Payment',
    order_id: paymentData.razorpay_order_id,
    handler: function (response) {
      alert('Payment successful!');
      // Optionally, notify backend of payment success
    },
    prefill: {
      email: paymentData.user_email,
    },
    theme: {
      color: '#3399cc'
    }
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
}
