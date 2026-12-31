import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, XCircle, Ticket, Calendar, MapPin } from 'lucide-react';
import { registrationService } from '../services/registrationService';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Badge } from '../../../components/ui/Badge';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { TicketModal } from '../components/TicketModal';

export const MyEventsPage = () => {
  const toast = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await registrationService.getMyRegistrations();
      setRegistrations(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await registrationService.cancel(cancelTarget._id);
      toast.success('Registration cancelled');
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader text="Loading your registered events..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Events & QR Tickets</h1>
        <p className="text-sm text-slate-500">Access your event passes, check attendance status, or cancel before start</p>
      </div>

      {registrations.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No event registrations yet"
          description="Explore upcoming workshops, hackathons, and fests to reserve your seat."
          action={<Link to="/events" className="btn-primary">Explore Events</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {registrations.map((reg) => {
            const ev = reg.eventId;
            const canCancel = reg.status === 'registered' && ev && new Date() < new Date(ev.startTime);
            return (
              <div key={reg._id} className="card p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/events/${ev?._id}`} className="text-base font-bold text-slate-900 hover:text-indigo-600">
                      {ev?.title || 'Event'}
                    </Link>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">Ticket: {reg.ticketId}</p>
                  </div>
                  <Badge variant={reg.status}>{reg.status}</Badge>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    {formatDateTime(ev?.startTime)}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    {ev?.venue}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  {reg.status !== 'cancelled' && (
                    <button onClick={() => setSelectedTicket(reg)} className="btn-primary text-xs flex-1">
                      <QrCode className="w-4 h-4" />
                      View QR Ticket
                    </button>
                  )}
                  {canCancel && (
                    <button onClick={() => setCancelTarget(reg)} className="btn-secondary text-xs text-rose-600 hover:bg-rose-50">
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TicketModal open={Boolean(selectedTicket)} onClose={() => setSelectedTicket(null)} registration={selectedTicket} />
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Registration"
        message={`Are you sure you want to cancel your registration for "${cancelTarget?.eventId?.title}"? Your seat will be released.`}
        confirmLabel="Yes, Cancel"
      />
    </div>
  );
};
