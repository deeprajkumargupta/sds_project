import api from '../../../utils/api';

export const registrationService = {
  register: (eventId) => api.post(`/registrations/${eventId}`),
  getMyRegistrations: () => api.get('/registrations/my'),
  getEventRegistrations: (eventId) => api.get(`/registrations/event/${eventId}`),
  cancel: (id) => api.patch(`/registrations/${id}/cancel`),
};
