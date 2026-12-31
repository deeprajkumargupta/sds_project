import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { eventService } from '../../events/services/eventService';
import { notificationService } from '../services/notificationService';
import { useToast } from '../../../context/ToastContext';
import { getErrorMessage } from '../../../utils/format';

export const AdminAnnouncementsPage = () => {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ eventId: '', title: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    eventService.getEvents({ includeAll: 'true' }).then(({ data }) => {
      const list = data.data || [];
      setEvents(list);
      if (list.length > 0) setForm((f) => ({ ...f, eventId: list[0]._id }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await notificationService.createAnnouncement(form);
      toast.success(data.message);
      setForm((f) => ({ ...f, title: '', message: '' }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Send Event Announcement</h1>
        <p className="text-sm text-slate-500">Deliver an instant in-app notification to all registered participants of an event</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Target Event</label>
          <select
            required
            className="input-field"
            value={form.eventId}
            onChange={(e) => setForm({ ...form, eventId: e.target.value })}
          >
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>{ev.title} ({ev.registeredCount} registered)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Announcement Title</label>
          <input
            required
            className="input-field"
            placeholder="e.g. Reporting Time Updated"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
          <textarea
            required
            rows={5}
            className="input-field"
            placeholder="Write the announcement details for students..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
        </div>
        <button type="submit" disabled={sending} className="btn-primary">
          <Send className="w-4 h-4" />
          {sending ? 'Sending...' : 'Publish Announcement'}
        </button>
      </form>
    </div>
  );
};
