import api from '../../../utils/api';

export const analyticsService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getReports: () => api.get('/admin/reports'),
  exportParticipantsCsv: (eventId) => api.get(`/admin/export/${eventId}`, { responseType: 'blob' }),
  listUsers: (params) => api.get('/users', { params }),
  toggleUserStatus: (id) => api.patch(`/users/${id}/toggle-status`),
};
