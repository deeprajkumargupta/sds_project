import { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../../utils/format';
import { Loader } from '../../../components/ui/Loader';
import { EmptyState } from '../../../components/ui/EmptyState';

export const NotificationsPage = () => {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await notificationService.getMyNotifications();
      setNotifications(data.data?.notifications || []);
      setUnreadCount(data.data?.unreadCount || 0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead();
      toast.success('All notifications marked as read');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading notifications..." />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500">{unreadCount} unread notification(s)</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAll} className="btn-secondary text-xs">
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="Event updates, announcements, and certificate alerts will appear here." />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`card p-4 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white' : 'bg-indigo-50/60 border-indigo-200'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                  <h3 className="text-sm font-semibold text-slate-900">{n.title}</h3>
                </div>
                <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {n.eventId?.title ? `${n.eventId.title} • ` : ''}
                  {formatDateTime(n.createdAt)}
                </p>
              </div>
              {!n.isRead && (
                <button onClick={() => handleMarkRead(n._id)} className="text-xs font-medium text-indigo-600 hover:underline shrink-0">
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
