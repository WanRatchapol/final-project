import { createContext, useContext, useState, useCallback, useEffect } from 'react';

/**
 * Function 6.3: Context API for Multi-step Form
 *
 * ExpenseWizardContext shares form state across a 3-step expense form:
 *   Step 1 — Basic info (title, amount, currency, category, date)
 *   Step 2 — Split configuration (equal / exact / percentage)
 *   Step 3 — Review and confirm
 *
 * Centralizes state so each step component reads/writes to the same data.
 * Function 6.3 C3: Data Persistence — form state survives F5 via localStorage.
 */

const ExpenseWizardContext = createContext(null);
const STORAGE_KEY = 'fairshare_expense_wizard';

const initialFormData = {
  // Step 1
  title: '',
  amount: '',
  currency: 'THB',
  category: 'other',
  date: new Date().toISOString().split('T')[0],
  notes: '',
  paidBy: '',
  tags: [],

  // Step 2
  splitType: 'equal',
  splits: [], // [{ user: userId, share: amount, percentage: null }]

  // Meta
  currentStep: 1,
  isSubmitting: false,
};

/**
 * Function 6.3 C3: Restore persisted form data from localStorage.
 * Falls back to initialFormData if nothing stored or JSON is corrupt.
 */
const loadPersistedData = (tripId) => {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${tripId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Only restore if saved within last 24 hours
      if (parsed._savedAt && Date.now() - parsed._savedAt < 24 * 60 * 60 * 1000) {
        const { _savedAt, ...data } = parsed;
        return { ...initialFormData, ...data };
      }
    }
  } catch {
    // corrupt data — ignore
  }
  return initialFormData;
};

export const ExpenseWizardProvider = ({ children, tripMembers = [], tripId }) => {
  const [formData, setFormData] = useState(() => loadPersistedData(tripId));

  // Function 6.3 C3: Persist form data to localStorage on every change
  useEffect(() => {
    localStorage.setItem(
      `${STORAGE_KEY}_${tripId}`,
      JSON.stringify({ ...formData, _savedAt: Date.now() })
    );
  }, [formData, tripId]);

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const updateFields = useCallback((fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  }, []);

  const nextStep = useCallback(() => {
    setFormData((prev) => ({ ...prev, currentStep: Math.min(prev.currentStep + 1, 3) }));
  }, []);

  const prevStep = useCallback(() => {
    setFormData((prev) => ({ ...prev, currentStep: Math.max(prev.currentStep - 1, 1) }));
  }, []);

  const goToStep = useCallback((step) => {
    setFormData((prev) => ({ ...prev, currentStep: step }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    localStorage.removeItem(`${STORAGE_KEY}_${tripId}`); // Function 6.3 C3: clear on submit
  }, [tripId]);

  /**
   * Auto-calculate equal splits across all trip members.
   * Called when splitType changes to 'equal'. (Function 6.3)
   */
  const calculateEqualSplits = useCallback(
    (amount, members) => {
      if (!amount || !members?.length) return;
      const share = Math.round((parseFloat(amount) / members.length) * 100) / 100;
      const splits = members.map((member) => ({
        user: member._id,
        share,
        percentage: Math.round((100 / members.length) * 100) / 100,
        settled: false,
      }));
      updateField('splits', splits);
    },
    [updateField]
  );

  const value = {
    formData,
    tripMembers,
    tripId,
    updateField,
    updateFields,
    nextStep,
    prevStep,
    goToStep,
    resetForm,
    calculateEqualSplits,
  };

  return (
    <ExpenseWizardContext.Provider value={value}>
      {children}
    </ExpenseWizardContext.Provider>
  );
};

export const useExpenseWizard = () => {
  const context = useContext(ExpenseWizardContext);
  if (!context) {
    throw new Error('useExpenseWizard must be used inside <ExpenseWizardProvider>');
  }
  return context;
};
