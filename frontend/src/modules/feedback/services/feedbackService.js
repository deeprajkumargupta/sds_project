import api from '../../../utils/api';

export const feedbackService = {
  submitFeedback: (payload) => api.post('/feedback', payload),
  getEventFeedback: (eventId) => api.get(`/feedback/event/${eventId}`),
};
