import { useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { ExpenseWizardProvider, useExpenseWizard } from '../../contexts/ExpenseWizardContext';
import { expenseStep1Schema, expenseStep2Schema } from '../../schemas';
import { useExpenses } from '../../hooks/useExpenses';

/**
 * Function 6.3: Multi-step form with Context API (ExpenseWizardContext)
 *              + Zod schema validation on each step
 *              + Centralized state persisted across steps
 *
 * Step 1 — Basic Info
 * Step 2 — Split Configuration
 * Step 3 — Review & Submit
 */

// ──────────────────────────────────────────────
// STEP 1: Basic Info
// ──────────────────────────────────────────────
const Step1BasicInfo = () => {
  const { formData, updateFields, nextStep, tripMembers } = useExpenseWizard();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(expenseStep1Schema),
    defaultValues: {
      title: formData.title,
      amount: formData.amount,
      currency: formData.currency,
      category: formData.category,
      date: formData.date,
      paidBy: formData.paidBy,
      notes: formData.notes,
    },
  });

  const onNext = (data) => {
    updateFields(data);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="form-label">Expense Title *</label>
          <input className="form-input" placeholder="e.g. Hotel Nimman" {...register('title')} />
          {errors.title && <p className="form-error">{errors.title.message}</p>}
        </div>

        <div>
          <label className="form-label">Amount *</label>
          <input type="number" step="0.01" min="0.01" className="form-input" placeholder="0.00" {...register('amount')} />
          {errors.amount && <p className="form-error">{errors.amount.message}</p>}
        </div>

        <div>
          <label className="form-label">Currency</label>
          <select className="form-input" {...register('currency')}>
            {['THB','USD','EUR','GBP','JPY','SGD','AUD'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Category</label>
          <select className="form-input" {...register('category')}>
            {['food','transport','accommodation','activity','shopping','other'].map((c) => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Date</label>
          <input type="date" className="form-input" {...register('date')} />
          {errors.date && <p className="form-error">{errors.date.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Paid By *</label>
          <select className="form-input" {...register('paidBy')}>
            <option value="">Select member</option>
            {tripMembers.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>
          {errors.paidBy && <p className="form-error">{errors.paidBy.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Notes</label>
          <textarea className="form-input resize-none" rows={2} placeholder="Optional..." {...register('notes')} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary flex items-center gap-2">
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};

// ──────────────────────────────────────────────
// STEP 2: Split Configuration
// ──────────────────────────────────────────────
const Step2Splits = () => {
  const { formData, updateFields, prevStep, nextStep, tripMembers } = useExpenseWizard();

  // Track which members are included in the split
  const [includedIds, setIncludedIds] = useState(() => {
    if (formData.splits.length > 0) return formData.splits.map((s) => s.user);
    return tripMembers.map((m) => m._id);
  });

  const includedMembers = tripMembers.filter((m) => includedIds.includes(m._id));
  const amount = parseFloat(formData.amount || 0);

  const buildSplits = (members, type) =>
    members.map((m) => ({
      user: m._id,
      share: type === 'equal' ? Math.round((amount / (members.length || 1)) * 100) / 100 : 0,
      percentage: type === 'equal' ? Math.round((100 / (members.length || 1)) * 100) / 100 : 0,
      settled: false,
    }));

  const defaultSplits = formData.splits.length > 0
    ? formData.splits.filter((s) => includedIds.includes(s.user))
    : buildSplits(includedMembers, 'equal');

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(expenseStep2Schema),
    defaultValues: {
      splitType: formData.splitType,
      splits: defaultSplits,
    },
  });

  const splitType = watch('splitType');

  const recalcSplits = (memberIds, type) => {
    const members = tripMembers.filter((m) => memberIds.includes(m._id));
    setValue('splits', buildSplits(members, type));
  };

  const toggleMember = (memberId) => {
    const next = includedIds.includes(memberId)
      ? includedIds.filter((id) => id !== memberId)
      : [...includedIds, memberId];
    if (next.length === 0) return; // must have at least 1
    setIncludedIds(next);
    recalcSplits(next, splitType);
  };

  const handleSplitTypeChange = (type) => {
    setValue('splitType', type);
    if (type === 'equal') {
      recalcSplits(includedIds, 'equal');
    }
  };

  const onNext = (data) => {
    updateFields(data);
    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="space-y-5">
      {/* Split type selector */}
      <div>
        <label className="form-label">Split Method</label>
        <div className="flex gap-2">
          {['equal','exact','percentage'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleSplitTypeChange(type)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${
                splitType === type
                  ? 'bg-primary-500/20 border-primary-500/30 text-primary-300'
                  : 'border-white/10 text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Member toggle + split rows */}
      <div className="space-y-3">
        {tripMembers.map((member) => {
          const isIncluded = includedIds.includes(member._id);
          const idx = includedIds.indexOf(member._id);

          return (
            <div
              key={member._id}
              className={`glass-card p-4 flex items-center gap-4 transition-opacity ${!isIncluded ? 'opacity-40' : ''}`}
            >
              {/* Toggle checkbox */}
              <button
                type="button"
                onClick={() => toggleMember(member._id)}
                className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-all ${
                  isIncluded
                    ? 'bg-primary-500 border-primary-500'
                    : 'border-white/20 hover:border-white/40'
                }`}
              >
                {isIncluded && <Check className="w-3 h-3 text-white" />}
              </button>

              <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium text-primary-300">
                  {member.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="flex-1 text-sm text-white/70">{member.name}</span>

              {isIncluded && idx >= 0 && (
                <>
                  <input type="hidden" {...register(`splits.${idx}.user`)} />
                  <input type="hidden" {...register(`splits.${idx}.settled`)} />
                  <div className="w-28">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-input text-right text-sm py-2"
                      placeholder={splitType === 'percentage' ? '%' : '0.00'}
                      {...register(`splits.${idx}.${splitType === 'percentage' ? 'percentage' : 'share'}`, { valueAsNumber: true })}
                      readOnly={splitType === 'equal'}
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-white/30">
        {includedMembers.length} of {tripMembers.length} members included
      </p>
      {errors.splits && <p className="form-error">Please fill in all split amounts</p>}

      <div className="flex gap-3">
        <button type="button" onClick={prevStep} className="btn-ghost flex-1 flex items-center justify-center gap-2">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
          Review <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};

// ──────────────────────────────────────────────
// STEP 3: Review & Submit
// ──────────────────────────────────────────────
const Step3Review = ({ tripId, onSuccess }) => {
  const { formData, prevStep, tripMembers } = useExpenseWizard();
  const { createExpense, isCreating } = useExpenses(tripId);

  const handleSubmit = async () => {
    const payload = {
      title: formData.title,
      amount: parseFloat(formData.amount),
      currency: formData.currency,
      amountInBaseCurrency: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      paidBy: formData.paidBy,
      notes: formData.notes,
      splitType: formData.splitType,
      splits: formData.splits.map((s) => ({
        user: s.user,
        share: parseFloat(s.share),
        percentage: s.percentage ? parseFloat(s.percentage) : null,
        settled: false,
      })),
      tags: formData.tags,
    };
    try {
      await createExpense(payload);
      onSuccess();
    } catch {
      // error toast handled by mutation
    }
  };

  const paidByMember = tripMembers.find((m) => m._id === formData.paidBy);

  return (
    <div className="space-y-5">
      <div className="glass-card p-5 space-y-3">
        <h4 className="font-semibold text-white mb-3">Review Expense</h4>
        {[
          ['Title', formData.title],
          ['Amount', `${formData.currency} ${parseFloat(formData.amount).toLocaleString()}`],
          ['Category', formData.category],
          ['Paid By', paidByMember?.name || formData.paidBy],
          ['Date', formData.date],
          ['Split Type', formData.splitType],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between text-sm">
            <span className="text-white/40">{label}</span>
            <span className="text-white font-medium">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={prevStep} className="btn-ghost flex-1 flex items-center justify-center gap-2">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={isCreating}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isCreating ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Check className="w-4 h-4" />
          )}
          {isCreating ? 'Saving...' : 'Confirm & Save'}
        </button>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────
// Main AddExpensePage
// ──────────────────────────────────────────────
const STEPS = ['Basic Info', 'Split', 'Review'];

const AddExpenseInner = ({ tripId }) => {
  const { formData } = useExpenseWizard();
  const navigate = useNavigate();
  const step = formData.currentStep;

  return (
    <div className="max-w-xl mx-auto page-container">
      <div className="mb-6">
        <h1 className="section-title">Add Expense</h1>
        {/* Step Indicator */}
        <div className="flex items-center gap-2 mt-4">
          {STEPS.map((label, i) => {
            const num = i + 1;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                  step > num ? 'bg-success text-white' :
                  step === num ? 'bg-primary-500 text-white' :
                  'bg-white/10 text-white/30'
                }`}>
                  {step > num ? <Check className="w-3.5 h-3.5" /> : num}
                </div>
                <span className={`text-sm ${step === num ? 'text-white' : 'text-white/30'}`}>{label}</span>
                {i < STEPS.length - 1 && <div className="flex-1 h-px bg-white/10 w-8" />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-card p-6">
        {step === 1 && <Step1BasicInfo />}
        {step === 2 && <Step2Splits />}
        {step === 3 && (
          <Step3Review
            tripId={tripId}
            onSuccess={() => navigate(`/trips/${tripId}/expenses`)}
          />
        )}
      </div>
    </div>
  );
};

const AddExpensePage = () => {
  const { tripId } = useParams();
  const { trip } = useOutletContext() || {};

  return (
    <ExpenseWizardProvider tripMembers={trip?.members || []} tripId={tripId}>
      <AddExpenseInner tripId={tripId} />
    </ExpenseWizardProvider>
  );
};

export default AddExpensePage;
