import api from '../../../utils/api';

export const certificateService = {
  uploadTemplate: (formData) =>
    api.post('/certificates/templates', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getTemplates: () => api.get('/certificates/templates'),
  updateTemplate: (id, payload) => api.put(`/certificates/templates/${id}`, payload),
  generateForEvent: (eventId, payload) => api.post(`/certificates/generate/${eventId}`, payload),
  getEventCertificates: (eventId) => api.get(`/certificates/event/${eventId}`),
  approve: (id) => api.patch(`/certificates/${id}/approve`),
  reject: (id) => api.patch(`/certificates/${id}/reject`),
  publish: (id) => api.patch(`/certificates/${id}/publish`),
  revoke: (id) => api.patch(`/certificates/${id}/revoke`),
  getMyCertificates: () => api.get('/certificates/my'),
  downloadCertificate: (id) => api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
  verify: (certificateId) => api.get(`/certificates/verify/${certificateId}`),
};
