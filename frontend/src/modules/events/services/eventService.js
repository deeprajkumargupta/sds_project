import api from '../../../utils/api';

export const eventService = {
  getEvents: (params) => api.get('/events', { params }),
  getEventById: (id) => api.get(`/events/${id}`),
  createEvent: (formData) =>
    api.post('/events', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateEvent: (id, formData) =>
    api.put(`/events/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateStatus: (id, status) => api.patch(`/events/${id}/status`, { status }),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  getCategories: () => api.get('/events/categories'),
  createCategory: (payload) => api.post('/events/categories', payload),
  deleteCategory: (id) => api.delete(`/events/categories/${id}`),
};
