import axiosInstance from './axiosInstance';

export const getSubscriptionsApi = () =>
  axiosInstance.get('/api/subscriptions');

export const createSubscriptionApi = (eventType, channel) =>
  axiosInstance.post('/api/subscriptions', { eventType, channel });

export const deleteSubscriptionApi = (id) =>
  axiosInstance.delete(`/api/subscriptions/${id}`);
