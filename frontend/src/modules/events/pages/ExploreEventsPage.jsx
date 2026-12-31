import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Calendar } from 'lucide-react';
import { eventService } from '../services/eventService';
import { EventCard } from '../components/EventCard';
import { Loader } from '../../../components/ui/Loader';
import { EmptyState } from '../../../components/ui/EmptyState';

export const ExploreEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', feeType: '' });

  useEffect(() => {
    eventService.getCategories().then(({ data }) => setCategories(data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.feeType) params.feeType = filters.feeType;

    eventService
      .getEvents(params)
      .then(({ data }) => setEvents(data.data || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explore Campus Events</h1>
        <p className="text-sm text-slate-500 mt-1">
          Discover workshops, hackathons, seminars, cultural fests, and sports meets
        </p>
      </div>

      {/* Filters */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search events by title, topic, or venue..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <select
          className="input-field"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          className="input-field"
          value={filters.feeType}
          onChange={(e) => setFilters({ ...filters, feeType: e.target.value })}
        >
          <option value="">Free & Paid</option>
          <option value="free">Free Only</option>
          <option value="paid">Paid Only</option>
        </select>
      </div>

      {loading ? (
        <Loader text="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description="Try adjusting your search or category filters to see more events."
          action={
            <button
              onClick={() => setFilters({ search: '', category: '', feeType: '' })}
              className="btn-secondary"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};
