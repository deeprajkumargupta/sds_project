import { Calendar, MapPin } from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';
import { formatDateTime } from '../../../utils/format';

export const TicketModal = ({ open, onClose, registration }) => {
  if (!registration) return null;
  const event = registration.eventId;

  return (
    <Modal open={open} onClose={onClose} title="Event QR Ticket" maxWidth="max-w-sm">
      <div className="text-center space-y-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <p className="text-base font-bold text-slate-900">{event?.title || 'Event'}</p>
          <div className="mt-2 space-y-1 text-xs text-slate-600">
            <p className="flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              {formatDateTime(event?.startTime)}
            </p>
            <p className="flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              {event?.venue}
            </p>
          </div>
        </div>

        {registration.qrDataUrl ? (
          <div className="inline-block rounded-xl border-2 border-indigo-100 bg-white p-3 shadow-sm">
            <img src={registration.qrDataUrl} alt="QR Ticket" className="w-52 h-52 mx-auto" />
          </div>
        ) : (
          <p className="text-sm text-rose-600">QR ticket unavailable for cancelled registrations.</p>
        )}

        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">Ticket ID</p>
          <p className="text-lg font-mono font-bold text-indigo-700 mt-0.5">{registration.ticketId}</p>
        </div>

        <p className="text-xs text-slate-400">
          Present this QR code at the event entrance for fast check-in.
        </p>
      </div>
    </Modal>
  );
};
