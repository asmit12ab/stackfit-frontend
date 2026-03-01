import { setPriceAlert } from './api.js';

export async function handlePriceAlert(productId, targetPrice) {
  const token = localStorage.getItem('stackfit_token');
  const result = await setPriceAlert(productId, targetPrice, token);
  if (result.id) {
    alert('Price alert set successfully!');
  } else {
    alert(result.error || 'Failed to set price alert.');
  }
}
