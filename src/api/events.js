import axiosInstance from './axiosInstance';

export const publishEventApi = (payload) =>
  axiosInstance.post('/api/events/publish', payload);

export const getEventLogsApi = (page = 0, size = 10) =>
  axiosInstance.get('/api/events', { params: { page, size } });

export const getEventByIdApi = (eventId) =>
  axiosInstance.get(`/api/events/${eventId}`);
