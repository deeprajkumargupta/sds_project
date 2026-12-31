import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { registrationService } from '../services/registrationService';
import { analyticsService } from '../../analytics/services/analyticsService';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';
import { Badge } from '../../../components/ui/Badge';

export const EventParticipantsPage = () => {
  const { eventId } = useParams();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    registrationService
      .getEventRegistrations(eventId)
      .then(({ data }) => setRows(data.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [eventId, toast]);

  const handleExport = async () => {
    try {
      const res = await analyticsService.exportParticipantsCsv(eventId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `event-${eventId}-participants.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading participants..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link to="/admin/events" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 mb-1">
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Registered Participants ({rows.length})</h1>
        </div>
        <button onClick={handleExport} className="btn-primary">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Roll / Dept</th>
                <th className="px-5 py-3">Ticket ID</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Check-in Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r._id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900">{r.studentId?.name}</p>
                    <p className="text-xs text-slate-500">{r.studentId?.email}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {r.studentId?.rollNumber || '—'} • {r.studentId?.department || '—'}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-indigo-700">{r.ticketId}</td>
                  <td className="px-5 py-3"><Badge variant={r.status}>{r.status}</Badge></td>
                  <td className="px-5 py-3 text-xs text-slate-500">{r.checkInTime ? formatDateTime(r.checkInTime) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
