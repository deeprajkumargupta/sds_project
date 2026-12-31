import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Star } from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/format';
import { getBackendUrl } from '../../../utils/api';
import { Badge } from '../../../components/ui/Badge';

export const EventCard = ({ event }) => {
  const seatsLeft = Math.max(0, (event.maxSeats || 0) - (event.registeredCount || 0));
  const bannerUrl = event.banner
    ? getBackendUrl(event.banner)
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80';

  return (
    <Link
      to={`/events/${event._id}`}
      className="card group overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="relative h-44 w-full overflow-hidden bg-slate-200">
        <img
          src={bannerUrl}
          alt={event.title}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {event.category?.name && (
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm"
              style={{ backgroundColor: event.category.color || '#4f46e5' }}
            >
              {event.category.name}
            </span>
          )}
          {event.isFeatured && (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
              Featured
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <Badge variant={event.status} className="bg-white/95 backdrop-blur-xs">
            {event.status}
          </Badge>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition line-clamp-1">
            {event.title}
          </h3>
          {event.averageRating > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {event.averageRating}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 flex-1">{event.description}</p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{formatDate(event.startTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span>{seatsLeft} seats left of {event.maxSeats}</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-900">{formatCurrency(event.fee)}</span>
          <span className="text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
};
