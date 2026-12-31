import api from '../../../utils/api';

export const notificationService = {
  getMyNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  createAnnouncement: (payload) => api.post('/announcements', payload),
  getEventAnnouncements: (eventId) => api.get(`/announcements/event/${eventId}`),
};
