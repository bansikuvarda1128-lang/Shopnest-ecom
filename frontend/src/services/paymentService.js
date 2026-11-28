import api from './api';

export const createRazorpayOrder = (amount) => api.post('/payment/order', { amount });
export const verifyPayment = (data) => api.post('/payment/verify', data);
