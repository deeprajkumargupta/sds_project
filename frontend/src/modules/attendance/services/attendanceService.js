import api from '../../../utils/api';

export const attendanceService = {
  scanTicket: (ticketId, eventId) => api.post('/attendance/scan', { ticketId, eventId }),
  getEventAttendance: (eventId) => api.get(`/attendance/event/${eventId}`),
};
