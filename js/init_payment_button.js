document.addEventListener('DOMContentLoaded', function() {
  const upgradeBtn = document.getElementById('upgrade-plan-btn');
  if (upgradeBtn) {
    upgradeBtn.addEventListener('click', function() {
      // Example: Rs. 499 for upgrade
      if (typeof handleRazorpayPayment === 'function') {
        handleRazorpayPayment(49900); // Amount in paise for Razorpay
      } else {
        alert('Payment function not loaded.');
      }
    });
  }
});
