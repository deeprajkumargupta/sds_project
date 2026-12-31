import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Users, Download } from 'lucide-react';
import { eventService } from '../services/eventService';
import { analyticsService } from '../../analytics/services/analyticsService';
import { useToast } from '../../../context/ToastContext';
import { formatDate, formatCurrency, getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';

const initialForm = {
  title: '',
  description: '',
  category: '',
  venue: '',
  startTime: '',
  endTime: '',
  registrationDeadline: '',
  maxSeats: 100,
  fee: 0,
  status: 'draft',
  isFeatured: false,
  banner: '',
};

export const AdminEventsPage = () => {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [bannerFile, setBannerFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, catRes] = await Promise.all([
        eventService.getEvents({ includeAll: 'true' }),
        eventService.getCategories(),
      ]);
      setEvents(evRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toLocalInput = (iso) => {
    if (!iso) return '';
    return new Date(iso).toISOString().slice(0, 16);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...initialForm, category: categories[0]?._id || '' });
    setBannerFile(null);
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    setForm({
      title: ev.title,
      description: ev.description,
      category: ev.category?._id || ev.category || '',
      venue: ev.venue,
      startTime: toLocalInput(ev.startTime),
      endTime: toLocalInput(ev.endTime),
      registrationDeadline: toLocalInput(ev.registrationDeadline),
      maxSeats: ev.maxSeats,
      fee: ev.fee,
      status: ev.status,
      isFeatured: Boolean(ev.isFeatured),
      banner: ev.banner || '',
    });
    setBannerFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (bannerFile) fd.append('banner', bannerFile);

      if (editing) {
        await eventService.updateEvent(editing._id, fd);
        toast.success('Event updated successfully');
      } else {
        await eventService.createEvent(fd);
        toast.success('Event created successfully');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (ev, status) => {
    try {
      await eventService.updateStatus(ev._id, status);
      toast.success(`Event marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await eventService.deleteEvent(deleteTarget._id);
      toast.success('Event deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleExportCsv = async (ev) => {
    try {
      const res = await analyticsService.exportParticipantsCsv(ev._id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ev.title.toLowerCase().replace(/\s+/g, '-')}-participants.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading events..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Events</h1>
          <p className="text-sm text-slate-500">Create, edit, publish, complete, or cancel college events</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Seats</th>
                <th className="px-5 py-3">Fee</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{ev.title}</p>
                    <p className="text-xs text-slate-500">{ev.category?.name} • {ev.venue}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{formatDate(ev.startTime)}</td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {ev.registeredCount} / {ev.maxSeats}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{formatCurrency(ev.fee)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={ev.status}
                      onChange={(e) => handleStatusChange(ev, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium capitalize"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <span className="ml-2 hidden xl:inline-block"><Badge variant={ev.status}>{ev.status}</Badge></span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/events/${ev._id}/participants`}
                        title="Participants"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Users className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleExportCsv(ev)}
                        title="Export CSV"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEdit(ev)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(ev)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Event' : 'Create New Event'} maxWidth="max-w-2xl">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Event Title *</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
            <textarea required rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
            <select required className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Venue *</label>
            <input required className="input-field" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Start Time *</label>
            <input required type="datetime-local" className="input-field" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">End Time *</label>
            <input required type="datetime-local" className="input-field" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Registration Deadline *</label>
            <input required type="datetime-local" className="input-field" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Max Seats *</label>
            <input required type="number" min={1} className="input-field" value={form.maxSeats} onChange={(e) => setForm({ ...form, maxSeats: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Fee (₹)</label>
            <input type="number" min={0} className="input-field" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Banner Image (Upload or URL)</label>
            <input type="file" accept="image/*" className="input-field mb-2" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} />
            <input placeholder="Or paste image URL..." className="input-field" value={form.banner} onChange={(e) => setForm({ ...form, banner: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input id="featured" type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            <label htmlFor="featured" className="text-sm text-slate-700">Feature this event on the Student Dashboard</label>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editing ? 'Update Event' : 'Create Event'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Published events with active registrations cannot be deleted.`}
        confirmLabel="Delete Event"
      />
    </div>
  );
};
