import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Ticket, Award, Bell, ArrowRight, Compass } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { eventService } from '../services/eventService';
import { registrationService } from '../../registrations/services/registrationService';
import { notificationService } from '../../notifications/services/notificationService';
import { certificateService } from '../../certificates/services/certificateService';
import { EventCard } from '../components/EventCard';
import { Loader } from '../../../components/ui/Loader';
import { formatDate } from '../../../utils/format';

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [certCount, setCertCount] = useState(0);

  useEffect(() => {
    Promise.all([
      eventService.getEvents({ featured: 'true' }),
      registrationService.getMyRegistrations(),
      notificationService.getMyNotifications(),
      certificateService.getMyCertificates(),
    ])
      .then(([evRes, regRes, notifRes, certRes]) => {
        setEvents(evRes.data.data || []);
        setMyRegs(regRes.data.data || []);
        setNotifications(notifRes.data.data?.notifications || []);
        setUnreadCount(notifRes.data.data?.unreadCount || 0);
        setCertCount((certRes.data.data || []).length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading your dashboard..." />;

  const activeRegs = myRegs.filter((r) => r.status !== 'cancelled');
  const attendedCount = myRegs.filter((r) => r.status === 'attended').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-800 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-indigo-200 text-sm font-medium">Student Portal</p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-slate-200 text-sm mt-1">
            {user?.department || 'Explore campus events, access your QR tickets, and download certificates.'}
          </p>
        </div>
        <Link to="/events" className="btn-primary bg-white text-slate-900 hover:bg-indigo-50 shrink-0">
          <Compass className="w-4 h-4" />
          Explore Events
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Registered Events</p>
            <Ticket className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{activeRegs.length}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Events Attended</p>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{attendedCount}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">My Certificates</p>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{certCount}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
            <Bell className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{unreadCount}</p>
        </div>
      </div>

      {/* Featured Events */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Featured Events</h2>
          <Link to="/events" className="text-sm font-medium text-indigo-600 hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.slice(0, 3).map((ev) => (
            <EventCard key={ev._id} event={ev} />
          ))}
        </div>
      </div>

      {/* Notifications & Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">My Upcoming Registrations</h3>
            <Link to="/student/my-events" className="text-xs font-medium text-indigo-600 hover:underline">
              Manage tickets
            </Link>
          </div>
          {activeRegs.length === 0 ? (
            <p className="text-sm text-slate-500">You haven't registered for any events yet.</p>
          ) : (
            <div className="space-y-3">
              {activeRegs.slice(0, 4).map((r) => (
                <div key={r._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{r.eventId?.title || 'Event'}</p>
                    <p className="text-xs text-slate-500">{formatDate(r.eventId?.startTime)} • {r.ticketId}</p>
                  </div>
                  <span className="text-xs font-medium capitalize text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Recent Notifications</h3>
            <Link to="/student/notifications" className="text-xs font-medium text-indigo-600 hover:underline">
              View inbox
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 4).map((n) => (
                <div key={n._id} className={`p-3 rounded-lg border ${n.isRead ? 'bg-white border-slate-100' : 'bg-indigo-50/50 border-indigo-100'}`}>
                  <p className="text-sm font-medium text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
