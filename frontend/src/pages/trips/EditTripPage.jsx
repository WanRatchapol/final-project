import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Plus, X, Search, UserPlus, Trash2, Crown, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { tripSchema } from '../../schemas';
import { useTrip } from '../../hooks/useTrips';
import { authApi } from '../../api';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 6.1: RHF + Zod with pre-populated values
 * Function 2.4: Nested route — reads context from TripDetailPage outlet
 */
const EditTripPage = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { trip } = useOutletContext() || {};
  const { updateTrip, isUpdating, addMember, isAddingMember, removeMember, isRemovingMember } = useTrip(tripId);
  const currentUser = useAuthStore((s) => s.user);
  const [tags, setTags] = useState(trip?.tags || []);
  const [tagInput, setTagInput] = useState('');

  // Member search state
  const [memberSearch, setMemberSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef(null);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: trip?.name || '',
      description: trip?.description || '',
      destination: trip?.destination || '',
      startDate: trip?.startDate?.split('T')[0] || '',
      endDate: trip?.endDate?.split('T')[0] || '',
      baseCurrency: trip?.baseCurrency || 'THB',
      status: trip?.status || 'planning',
      tags: trip?.tags || [],
    },
  });

  // Sync form when trip data loads asynchronously (e.g. direct URL navigation)
  useEffect(() => {
    if (trip) {
      reset({
        name: trip.name || '',
        description: trip.description || '',
        destination: trip.destination || '',
        startDate: trip.startDate?.split('T')[0] || '',
        endDate: trip.endDate?.split('T')[0] || '',
        baseCurrency: trip.baseCurrency || 'THB',
        status: trip.status || 'planning',
        tags: trip.tags || [],
      });
      setTags(trip.tags || []);
    }
  }, [trip, reset]);

  // Debounced user search
  useEffect(() => {
    if (memberSearch.length < 2) {
      setSearchResults([]);
      return;
    }
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await authApi.searchUsers(memberSearch);
        const memberIds = trip?.members?.map((m) => m._id) || [];
        setSearchResults(res.data.data.users.filter((u) => !memberIds.includes(u._id)));
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
    return () => clearTimeout(searchTimer.current);
  }, [memberSearch, trip?.members]);

  const handleAddMember = async (userId) => {
    try {
      await addMember(userId);
      setMemberSearch('');
      setSearchResults([]);
    } catch {
      // toast handled by mutation
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await removeMember(userId);
    } catch {
      // toast handled by mutation
    }
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      const next = [...tags, t];
      setTags(next);
      setValue('tags', next);
    }
    setTagInput('');
  };

  const removeTag = (tag) => {
    const next = tags.filter((t) => t !== tag);
    setTags(next);
    setValue('tags', next);
  };

  const onSubmit = async (data) => {
    try {
      await updateTrip({ ...data, tags });
      navigate(`/trips/${tripId}/expenses`);
    } catch {
      // error toast handled by mutation
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Trip Settings Form */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-semibold text-white mb-6">Trip Settings</h2>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="form-label">Trip Name</label>
              <input className="form-input" {...register('name')} />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="form-label">Start Date</label>
              <input type="date" className="form-input" {...register('startDate')} />
              {errors.startDate && <p className="form-error">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="form-label">End Date</label>
              <input type="date" className="form-input" {...register('endDate')} />
              {errors.endDate && <p className="form-error">{errors.endDate.message}</p>}
            </div>
            <div>
              <label className="form-label">Status</label>
              <select className="form-input" {...register('status')}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="form-label">Base Currency</label>
              <input className="form-input" {...register('baseCurrency')} />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Tags</label>
              <div className="flex gap-2">
                <input className="form-input flex-1" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} placeholder="Add tag..." />
                <button type="button" onClick={addTag} className="btn-ghost px-3"><Plus className="w-4 h-4" /></button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <span key={tag} className="badge-primary flex items-center gap-1">
                    {tag} <button type="button" onClick={() => removeTag(tag)}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button type="submit" disabled={isUpdating} className="btn-primary w-full">
            {isUpdating ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Member Management */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-semibold text-white mb-6">Members</h2>

        {/* Search to add member */}
        <div className="mb-6">
          <label className="form-label">Add Member by Email</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              className="form-input pl-10"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Search by email..."
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 animate-spin" />
            )}
          </div>

          {/* Search results dropdown */}
          {searchResults.length > 0 && (
            <div className="mt-2 rounded-xl bg-surface-800 border border-white/10 overflow-hidden">
              {searchResults.map((user) => (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => handleAddMember(user._id)}
                  disabled={isAddingMember}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500/50 to-accent-500/50 flex items-center justify-center shrink-0">
                    <span className="text-xs text-white font-medium">{user.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{user.name}</p>
                    <p className="text-xs text-white/40 truncate">{user.email}</p>
                  </div>
                  <UserPlus className="w-4 h-4 text-primary-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {memberSearch.length >= 2 && !isSearching && searchResults.length === 0 && (
            <p className="text-xs text-white/30 mt-2">No users found or already added</p>
          )}
        </div>

        {/* Current members list */}
        <div className="space-y-2">
          {trip?.members?.map((member) => {
            const isOwner = trip.owner === member._id || trip.owner?._id === member._id;
            const isSelf = currentUser?._id === member._id;
            return (
              <div key={member._id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500/50 to-accent-500/50 flex items-center justify-center shrink-0">
                  <span className="text-xs text-white font-medium">{member.name?.charAt(0).toUpperCase()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white truncate">
                    {member.name} {isSelf && <span className="text-white/30">(you)</span>}
                  </p>
                  <p className="text-xs text-white/40 truncate">{member.email}</p>
                </div>
                {isOwner ? (
                  <span className="flex items-center gap-1 text-xs text-amber-400">
                    <Crown className="w-3.5 h-3.5" /> Owner
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member._id)}
                    disabled={isRemovingMember}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
                    title="Remove member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EditTripPage;
