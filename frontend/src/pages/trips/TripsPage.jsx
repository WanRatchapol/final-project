import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Plane, Calendar, Users, ChevronRight, Loader2, Trash2, Tag } from 'lucide-react';
import { useTrips } from '../../hooks/useTrips';
import { useDebounce } from '../../hooks/useDebounce';

/**
 * Function 6.2: Debounced search input, Skeleton loading, Conditional Rendering
 * Function 2.2: Dynamic routing to /trips/:id
 * Function 2.5: URL-synced filter state
 * Function 4.4: Surfaces pagination from backend (skip/limit + $all tags)
 */
const TripSkeleton = () => (
  <div className="glass-card p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="skeleton h-5 w-2/3 rounded" />
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
    <div className="skeleton h-4 w-1/2 rounded mb-3" />
    <div className="skeleton h-4 w-1/3 rounded mb-4" />
    <div className="flex gap-2">
      <div className="skeleton h-6 w-16 rounded-full" />
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
  </div>
);

const statusBadgeClass = {
  planning:  'badge-neutral',
  active:    'badge-success',
  completed: 'badge-primary',
};

const TripsPage = () => {
  const { trips, pagination, isLoading, isFetching, setFilter, filters, deleteTrip } = useTrips();

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 400); // Function 6.2

  // Propagate debounced search to URL params (Function 2.5)
  useEffect(() => {
    setFilter('search', debouncedSearch);
  }, [debouncedSearch]);

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">My Trips</h1>
          <p className="text-white/40 text-sm mt-1">
            {pagination.total || 0} trip{(pagination.total || 0) !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/trips/new" id="create-trip-btn" className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" />
          New Trip
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Debounced search (Function 6.2) */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            id="trip-search-input"
            type="text"
            placeholder="Search trips..."
            value={searchInput}
            onChange={handleSearchChange}
            className="form-input pl-9"
          />
        </div>

        <select
          id="trip-status-filter"
          value={filters.status}
          onChange={(e) => setFilter('status', e.target.value)}
          className="form-input w-auto"
        >
          <option value="">All Status</option>
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>

        {/* Tag filter (Function 4.4: $all tag query) */}
        <div className="relative max-w-[200px]">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            id="trip-tag-filter"
            type="text"
            placeholder="Filter by tags..."
            value={filters.tags}
            onChange={(e) => setFilter('tags', e.target.value)}
            className="form-input pl-9"
          />
        </div>

        {isFetching && !isLoading && (
          <Loader2 className="w-5 h-5 text-primary-400 animate-spin self-center" />
        )}
      </div>

      {/* Loading skeletons (Function 6.2: Skeleton Loading) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <TripSkeleton key={i} />)}
        </div>
      ) : trips.length === 0 ? (
        /* Empty state (Function 6.2: Conditional Rendering) */
        <div className="text-center py-24">
          <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Plane className="w-8 h-8 text-white/20" />
          </div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">No trips yet</h3>
          <p className="text-white/30 text-sm mb-6">Start planning your next adventure</p>
          <Link to="/trips/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Create First Trip
          </Link>
        </div>
      ) : (
        /* Trip Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
          {trips.map((trip) => (
            <Link
              key={trip._id}
              to={`/trips/${trip._id}`}
              id={`trip-card-${trip._id}`}
              className="glass-card p-6 hover:border-primary-500/30 hover:shadow-glow transition-all duration-200 group block"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-white group-hover:text-primary-300 transition-colors line-clamp-1">
                  {trip.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className={statusBadgeClass[trip.status] || 'badge-neutral'}>
                    {trip.status}
                  </span>
                  {/* Delete button (Function 4.2: Soft Delete) */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (window.confirm(`Delete "${trip.name}"?`)) deleteTrip(trip._id);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-500/20 text-white/30 hover:text-red-400"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-white/40 text-sm mb-2">
                <Plane className="w-3.5 h-3.5" />
                <span>{trip.destination}</span>
              </div>

              <div className="flex items-center gap-1.5 text-white/40 text-sm mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>{new Date(trip.startDate).toLocaleDateString()} — {new Date(trip.endDate).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center gap-1.5 text-white/40 text-sm mb-4">
                <Users className="w-3.5 h-3.5" />
                {/* Function 4.5: Virtual field memberCount */}
                <span>{trip.memberCount} member{trip.memberCount !== 1 ? 's' : ''}</span>
              </div>

              {/* Tags */}
              {trip.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {trip.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="badge-neutral">{tag}</span>
                  ))}
                  {trip.tags.length > 3 && (
                    <span className="badge-neutral">+{trip.tags.length - 3}</span>
                  )}
                </div>
              )}

              <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-primary-400 mt-3 ml-auto transition-colors" />
            </Link>
          ))}
        </div>
      )}

      {/* Pagination (Function 4.4) */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setFilter('page', String(filters.page - 1))}
            disabled={!pagination.hasPrevPage}
            className="btn-ghost px-3 py-2 text-sm disabled:opacity-30"
          >
            Previous
          </button>
          <span className="text-white/40 text-sm">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setFilter('page', String(filters.page + 1))}
            disabled={!pagination.hasNextPage}
            className="btn-ghost px-3 py-2 text-sm disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TripsPage;
