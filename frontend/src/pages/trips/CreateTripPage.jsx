import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { tripSchema } from '../../schemas';
import { useTrips } from '../../hooks/useTrips';

/**
 * Function 6.1: React Hook Form + Zod validation
 * Function 1.1: Functional Component, modern JS
 */
const CURRENCIES = ['THB', 'USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD'];

const CreateTripPage = () => {
  const navigate = useNavigate();
  const { createTrip, isCreating } = useTrips();
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: '', description: '', destination: '',
      startDate: '', endDate: '', baseCurrency: 'THB',
      status: 'planning', tags: [],
    },
  });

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
      await createTrip({ ...data, tags });
      navigate('/trips');
    } catch {
      // error toast handled by mutation
    }
  };

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-6">
        <h1 className="section-title">Create New Trip</h1>
        <p className="text-white/40 text-sm mt-1">Plan your next group adventure</p>
      </div>

      <div className="glass-card p-8 animate-fade-in">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="form-label">Trip Name *</label>
              <input className="form-input" placeholder="e.g. Chiang Mai Adventure" {...register('name')} />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Destination *</label>
              <input className="form-input" placeholder="e.g. Chiang Mai, Thailand" {...register('destination')} />
              {errors.destination && <p className="form-error">{errors.destination.message}</p>}
            </div>

            <div>
              <label className="form-label">Start Date *</label>
              <input type="date" className="form-input" {...register('startDate')} />
              {errors.startDate && <p className="form-error">{errors.startDate.message}</p>}
            </div>

            <div>
              <label className="form-label">End Date *</label>
              <input type="date" className="form-input" {...register('endDate')} />
              {errors.endDate && <p className="form-error">{errors.endDate.message}</p>}
            </div>

            <div>
              <label className="form-label">Base Currency</label>
              <select className="form-input" {...register('baseCurrency')}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="form-label">Status</label>
              <select className="form-input" {...register('status')}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Description</label>
              <textarea className="form-input resize-none" rows={3} placeholder="Optional trip description..." {...register('description')} />
            </div>

            {/* Tags — Function 4.4: backend $all query filter */}
            <div className="sm:col-span-2">
              <label className="form-label">Tags</label>
              <div className="flex gap-2">
                <input
                  className="form-input flex-1"
                  placeholder="Add tag (press Enter)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                />
                <button type="button" onClick={addTag} className="btn-ghost px-3">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <span key={tag} className="badge-primary flex items-center gap-1">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/trips')} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={isCreating} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {isCreating ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
              {isCreating ? 'Creating...' : 'Create Trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTripPage;
