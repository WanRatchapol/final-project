import { useParams, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Receipt, BarChart2, Settings, Users, Plane, Calendar, Loader2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useTrip } from '../../hooks/useTrips';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 2.4: TripDetailPage — Nested Route with <Outlet>
 * Function 2.2: Reads :tripId from URL params
 * Function 1.4: Renders nested expense breakdown (RecursiveExpenseTree in child)
 */
const TripDetailPage = () => {
  const { tripId } = useParams();
  const { trip, isLoading } = useTrip(tripId);
  const isTripOwner = useAuthStore((s) => s.isTripOwner);
  // Function 2.2: useNavigate for programmatic "Back" button
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
      </div>
    );
  }

  // Function 2.2: NotFound Handling — show inline error for invalid trip ID
  if (!trip) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-warning/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-warning" />
          </div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">Trip not found</h3>
          <p className="text-white/30 text-sm mb-6">
            No trip with ID &ldquo;{tripId}&rdquo; exists, or you don&rsquo;t have access.
          </p>
          {/* Function 2.2: Back button using useNavigate (programmatic, not Link) */}
          <button
            onClick={() => navigate('/trips')}
            className="btn-primary flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Trips
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { to: 'expenses',   label: 'Expenses',   icon: Receipt },
    { to: 'settlement', label: 'Settlement',  icon: BarChart2 },
    ...(isTripOwner(trip) ? [{ to: 'edit', label: 'Settings', icon: Settings }] : []),
  ];

  return (
    <div className="page-container">
      {/* Trip Header */}
      <div className="glass-card p-6 mb-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">{trip.name}</h2>
            <div className="flex flex-wrap gap-4 text-white/40 text-sm">
              <span className="flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5" />{trip.destination}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(trip.startDate).toLocaleDateString()} — {new Date(trip.endDate).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                {/* Function 4.5: Virtual memberCount */}
                {trip.memberCount} member{trip.memberCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <span className={`badge ${
            trip.status === 'active' ? 'badge-success' :
            trip.status === 'completed' ? 'badge-primary' : 'badge-neutral'
          } text-sm px-3 py-1`}>
            {trip.status}
          </span>
        </div>

        {/* Member Avatars */}
        <div className="flex items-center gap-2 mt-4">
          <span className="text-xs text-white/30 mr-1">Members:</span>
          <div className="flex -space-x-2">
            {trip.members?.slice(0, 6).map((member) => (
              <div
                key={member._id}
                className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500/50 to-accent-500/50 border border-surface-900 flex items-center justify-center"
                title={member.name}
              >
                <span className="text-xs text-white font-medium">
                  {member.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            ))}
            {(trip.members?.length || 0) > 6 && (
              <div className="w-7 h-7 rounded-full bg-white/10 border border-surface-900 flex items-center justify-center">
                <span className="text-xs text-white/60">+{trip.members.length - 6}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab Navigation (Function 2.4: nested routes) */}
      <div className="flex gap-1 mb-6 glass-card p-1 w-fit">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            id={`tab-${to}`}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/20'
                : 'text-white/40 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </div>

      {/* Nested Route Content (Function 2.4: Outlet) */}
      <Outlet context={{ trip }} />
    </div>
  );
};

export default TripDetailPage;
