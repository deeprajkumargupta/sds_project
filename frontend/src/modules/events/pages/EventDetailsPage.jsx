import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock, Star, ArrowLeft, CheckCircle2, Ticket, MessageSquare } from 'lucide-react';
import { eventService } from '../services/eventService';
import { registrationService } from '../../registrations/services/registrationService';
import { feedbackService } from '../../feedback/services/feedbackService';
import { notificationService } from '../../notifications/services/notificationService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, formatCurrency, getErrorMessage } from '../../../utils/format';
import { getBackendUrl } from '../../../utils/api';
import { Loader } from '../../../components/ui/Loader';
import { Badge } from '../../../components/ui/Badge';
import { FeedbackModal } from '../../feedback/components/FeedbackModal';

export const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent } = useAuth();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [feedbackData, setFeedbackData] = useState({ averageRating: 0, count: 0, feedback: [] });
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, fbRes, annRes] = await Promise.all([
        eventService.getEventById(id),
        feedbackService.getEventFeedback(id),
        notificationService.getEventAnnouncements(id),
      ]);
      setEvent(evRes.data.data);
      setFeedbackData(fbRes.data.data);
      setAnnouncements(annRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
      navigate('/events');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setRegistering(true);
    try {
      await registrationService.register(event._id);
      toast.success('Registration confirmed! Your QR ticket is ready in My Events.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <Loader text="Loading event details..." />;
  if (!event) return null;

  const seatsLeft = Math.max(0, event.maxSeats - event.registeredCount);
  const myReg = event.myRegistration;
  const deadlinePassed = new Date() > new Date(event.registrationDeadline);
  const canRegister = isStudent && event.status === 'published' && !myReg && seatsLeft > 0 && !deadlinePassed;
  const canLeaveFeedback = isStudent && event.status === 'completed' && myReg?.status === 'attended';
  const bannerUrl = event.banner
    ? getBackendUrl(event.banner)
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </Link>

      <div className="card overflow-hidden">
        <div className="relative h-64 sm:h-80 w-full bg-slate-200">
          <img src={bannerUrl} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {event.category?.name && (
                <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold">
                  {event.category.name}
                </span>
              )}
              <Badge variant={event.status} className="bg-white/95">{event.status}</Badge>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold">{event.title}</h1>
            <p className="text-sm text-slate-200 mt-1">{event.collegeId?.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">About This Event</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{event.description}</p>
            </div>

            {announcements.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Announcements</h2>
                <div className="space-y-3">
                  {announcements.map((a) => (
                    <div key={a._id} className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                      <p className="text-sm font-semibold text-indigo-900">{a.title}</p>
                      <p className="text-xs text-slate-600 mt-1">{a.message}</p>
                      <p className="text-[11px] text-slate-400 mt-2">{formatDateTime(a.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-indigo-600" />
                  Feedback & Ratings
                  {feedbackData.count > 0 && (
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600 ml-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      {feedbackData.averageRating} ({feedbackData.count})
                    </span>
                  )}
                </h2>
                {canLeaveFeedback && (
                  <button onClick={() => setFeedbackOpen(true)} className="btn-secondary text-xs">
                    Submit Feedback
                  </button>
                )}
              </div>

              {feedbackData.feedback.length === 0 ? (
                <p className="text-sm text-slate-500">No feedback submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {feedbackData.feedback.map((f) => (
                    <div key={f._id} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800">{f.studentId?.name || 'Student'}</p>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${n <= f.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                      {f.comment && <p className="text-xs text-slate-600 mt-1.5">{f.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Info Card */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase">Registration Fee</span>
                <span className="text-xl font-bold text-slate-900">{formatCurrency(event.fee)}</span>
              </div>

              <div className="space-y-3 text-sm text-slate-700 border-t border-slate-200 pt-4">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">Starts</p>
                    <p className="font-medium">{formatDateTime(event.startTime)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">Registration Deadline</p>
                    <p className="font-medium">{formatDateTime(event.registrationDeadline)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">Venue</p>
                    <p className="font-medium">{event.venue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500">Seats</p>
                    <p className="font-medium">{event.registeredCount} / {event.maxSeats} registered ({seatsLeft} left)</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                {myReg ? (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-center space-y-2">
                    <p className="text-sm font-semibold text-emerald-800 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {myReg.status === 'attended' ? 'Attended' : 'Already Registered'}
                    </p>
                    <p className="text-xs text-emerald-700">Ticket: <code>{myReg.ticketId}</code></p>
                    <Link to="/student/my-events" className="btn-secondary w-full text-xs">
                      <Ticket className="w-3.5 h-3.5" />
                      View QR Ticket
                    </Link>
                  </div>
                ) : canRegister ? (
                  <button onClick={handleRegister} disabled={registering} className="btn-primary w-full py-2.5">
                    {registering ? 'Registering...' : 'Register for Event'}
                  </button>
                ) : !isAuthenticated ? (
                  <Link to="/login" className="btn-primary w-full py-2.5">
                    Sign in to Register
                  </Link>
                ) : (
                  <button disabled className="btn-secondary w-full py-2.5">
                    {seatsLeft === 0
                      ? 'Event Full'
                      : deadlinePassed
                      ? 'Deadline Passed'
                      : event.status !== 'published'
                      ? `Event ${event.status}`
                      : 'Admin Preview'}
                  </button>
                )}
              </div>

              <div className="text-xs text-slate-500 border-t border-slate-200 pt-3">
                <p className="font-medium text-slate-700">Organizer</p>
                <p>{event.organizerName || 'College Event Committee'}</p>
                {event.organizerEmail && <p>{event.organizerEmail}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        eventId={event._id}
        eventTitle={event.title}
        onSubmitted={loadAll}
      />
    </div>
  );
};
