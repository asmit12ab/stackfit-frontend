// Display subscription info in the modal
window.showSubscriptionInfo = async function() {
  const token = localStorage.getItem('token');
  if (!token) return;
  if (typeof getSubscription !== 'function') return;
  const data = await getSubscription(token);
  if (data && data.length > 0) {
    const plan = data[0];
    document.getElementById('current-plan').textContent = plan.name;
    document.getElementById('plan-status').textContent = 'Active';
    document.getElementById('next-billing').textContent = plan.next_billing || 'N/A';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  const subscriptionLink = document.getElementById('subscription-plan');
  if (subscriptionLink) {
    subscriptionLink.addEventListener('click', window.showSubscriptionInfo);
  }
});
