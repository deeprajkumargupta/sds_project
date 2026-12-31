import { useState, useEffect, useRef, useCallback } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, CheckCircle2, Camera, CameraOff, Search } from 'lucide-react';
import { eventService } from '../../events/services/eventService';
import { attendanceService } from '../services/attendanceService';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../../utils/format';
import { Badge } from '../../../components/ui/Badge';

export const AdminAttendancePage = () => {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [manualTicketId, setManualTicketId] = useState('');
  const [attendance, setAttendance] = useState({ summary: { totalRegistered: 0, totalAttended: 0, pending: 0, attendanceRate: 0 }, records: [] });
  const [scannerActive, setScannerActive] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    eventService.getEvents({ includeAll: 'true' }).then(({ data }) => {
      const list = data.data || [];
      setEvents(list);
      if (list.length > 0) setSelectedEventId(list[0]._id);
    });
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!selectedEventId) return;
    try {
      const { data } = await attendanceService.getEventAttendance(selectedEventId);
      setAttendance(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [selectedEventId, toast]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const handleCheckIn = useCallback(
    async (ticketId) => {
      if (!selectedEventId || !ticketId) return;
      try {
        const { data } = await attendanceService.scanTicket(ticketId, selectedEventId);
        toast.success(data.message);
        setLastScan({ ok: true, message: data.message, student: data.data?.studentId?.name });
        setManualTicketId('');
        loadAttendance();
      } catch (err) {
        const msg = getErrorMessage(err);
        toast.error(msg);
        setLastScan({ ok: false, message: msg });
      }
    },
    [selectedEventId, loadAttendance, toast]
  );

  useEffect(() => {
    if (!scannerActive || !selectedEventId) return;

    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 240, height: 240 } }, false);
    scanner.render(
      (decodedText) => {
        handleCheckIn(decodedText);
        scanner.pause(true);
        setTimeout(() => {
          try { scanner.resume(); } catch {}
        }, 2000);
      },
      () => {}
    );
    scannerRef.current = scanner;

    return () => {
      scanner.clear().catch(() => {});
      scannerRef.current = null;
    };
  }, [scannerActive, selectedEventId, handleCheckIn]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleCheckIn(manualTicketId.trim());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">QR Attendance Scanner</h1>
          <p className="text-sm text-slate-500">Scan student QR tickets or enter ticket IDs manually to mark attendance</p>
        </div>
        <select
          className="input-field max-w-xs"
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
        >
          {events.map((ev) => (
            <option key={ev._id} value={ev._id}>{ev.title}</option>
          ))}
        </select>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Registered</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{attendance.summary.totalRegistered}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Attended</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{attendance.summary.totalAttended}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{attendance.summary.pending}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Attendance Rate</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{attendance.summary.attendanceRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner & Manual Input */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-indigo-600" />
              Check-In Terminal
            </h2>
            <button
              onClick={() => setScannerActive((v) => !v)}
              className={scannerActive ? 'btn-danger text-xs' : 'btn-primary text-xs'}
            >
              {scannerActive ? <><CameraOff className="w-4 h-4" /> Stop Camera</> : <><Camera className="w-4 h-4" /> Start QR Camera</>}
            </button>
          </div>

          {scannerActive && <div id="qr-reader" className="rounded-lg overflow-hidden border border-slate-200" />}

          <form onSubmit={handleManualSubmit} className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700">Manual Ticket-ID Fallback</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  className="input-field pl-9 font-mono"
                  placeholder="Enter Ticket ID (e.g. TKT-A1B2C3...)"
                  value={manualTicketId}
                  onChange={(e) => setManualTicketId(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">Verify & Check In</button>
            </div>
          </form>

          {lastScan && (
            <div
              className={`rounded-lg p-3 text-sm border flex items-center gap-2 ${
                lastScan.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{lastScan.message}</span>
            </div>
          )}
        </div>

        {/* Live Attendance Table */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Participant Check-in Log</h2>
          </div>
          <div className="overflow-y-auto max-h-96 divide-y divide-slate-100">
            {attendance.records.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No active registrations for this event.</p>
            ) : (
              attendance.records.map((r) => (
                <div key={r._id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{r.studentId?.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{r.ticketId}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={r.status}>{r.status}</Badge>
                    {r.checkInTime && (
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(r.checkInTime)}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
