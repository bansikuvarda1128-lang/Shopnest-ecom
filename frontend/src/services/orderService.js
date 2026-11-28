import api from './api';

export const createOrder = (data) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders/myorders');
export const deleteMyOrder = (id) => api.delete(`/orders/${id}`);
export const cancelMyOrder = (id) => api.put(`/orders/${id}/cancel`);
export const returnMyOrder = (id) => api.put(`/orders/${id}/return`);
export const getAllOrders = () => api.get('/orders');
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });
