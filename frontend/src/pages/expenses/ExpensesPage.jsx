import { useState } from 'react';
import { useParams, useOutletContext, Link } from 'react-router-dom';
import { Plus, Trash2, CheckCircle2, Loader2, Receipt, Tag } from 'lucide-react';
import { useExpenses } from '../../hooks/useExpenses';
import RecursiveExpenseTree from '../../components/common/RecursiveExpenseTree';

/**
 * Function 1.4: Uses RecursiveExpenseTree component
 * Function 4.4: Surfaces pagination + $all tag filter from backend
 * Function 6.2: Skeleton loading + conditional rendering
 */
/**
 * Function 1.4: Build nested split tree for RecursiveExpenseTree.
 * Groups splits into creditor (paidBy) with owing members as children,
 * so the recursive component renders 2+ levels deep.
 */
const buildSplitTree = (splits, paidBy) => {
  if (!splits?.length || !paidBy) return splits;

  const paidById = paidBy._id || paidBy;
  const creditorSplit = splits.find((s) => (s.user?._id || s.user) === paidById);
  const debtorSplits = splits.filter((s) => (s.user?._id || s.user) !== paidById);

  if (!creditorSplit || debtorSplits.length === 0) return splits;

  return [
    { ...creditorSplit, children: debtorSplits },
  ];
};

const categoryColors = {
  food: 'badge-warning', transport: 'badge-primary',
  accommodation: 'badge-success', activity: 'badge-neutral',
  shopping: 'badge-danger', other: 'badge-neutral',
};

const ExpenseSkeleton = () => (
  <div className="glass-card p-4 animate-pulse flex gap-4">
    <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="skeleton h-3 w-1/3 rounded" />
    </div>
    <div className="skeleton h-5 w-20 rounded" />
  </div>
);

const ExpensesPage = () => {
  const { tripId } = useParams();
  const { trip } = useOutletContext() || {};
  const [page, setPage] = useState(1);
  const {
    expenses, pagination, isLoading, isFetching,
    deleteExpense, settleExpense, isCreating,
  } = useExpenses(tripId, { page });

  return (
    <div className="animate-fade-in space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Expenses <span className="text-white/30 text-sm ml-1">({pagination.total || 0})</span>
          </h3>
        </div>
        <Link to={`/trips/${tripId}/expenses/new`} id="add-expense-btn" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Expense
        </Link>
      </div>

      {/* Loading state (Function 6.2) */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <ExpenseSkeleton key={i} />)}
        </div>
      ) : expenses.length === 0 ? (
        /* Empty (Function 6.2: Conditional Rendering) */
        <div className="text-center py-16 glass-card">
          <Receipt className="w-10 h-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/40 text-sm">No expenses yet. Add the first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => (
            <div key={expense._id} className="glass-card p-4 hover:border-white/15 transition-all group">
              <div className="flex items-start gap-4">
                {/* Category icon */}
                <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center flex-shrink-0">
                  <Receipt className="w-5 h-5 text-primary-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-white text-sm truncate">{expense.title}</h4>
                    <span className={`${categoryColors[expense.category]} text-xs`}>{expense.category}</span>
                  </div>
                  <p className="text-white/40 text-xs">
                    Paid by <span className="text-white/70">{expense.paidBy?.name}</span>
                    {' · '}{new Date(expense.date).toLocaleDateString()}
                  </p>

                  {/* Tags (Function 4.4) */}
                  {expense.tags?.length > 0 && (
                    <div className="flex gap-1 mt-1.5">
                      <Tag className="w-3 h-3 text-white/20 mt-0.5" />
                      {expense.tags.map((t) => (
                        <span key={t} className="text-xs text-white/30">{t}</span>
                      ))}
                    </div>
                  )}

                  {/* Function 1.4: Recursive expense split tree */}
                  {expense.splits?.length > 0 && (
                    <RecursiveExpenseTree
                      splits={buildSplitTree(expense.splits, expense.paidBy)}
                      paidBy={expense.paidBy}
                      depth={0}
                      onSettle={(userId) => settleExpense(expense._id, userId)}
                    />
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-white text-sm">
                    {expense.currency} {expense.amount.toLocaleString()}
                  </p>
                  {expense.currency !== trip?.baseCurrency && (
                    <p className="text-white/30 text-xs">
                      ≈ {trip?.baseCurrency} {expense.amountInBaseCurrency?.toLocaleString()}
                    </p>
                  )}
                  <button
                    onClick={() => deleteExpense(expense._id)}
                    className="mt-1 text-white/20 hover:text-danger transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete expense"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination (Function 4.4) */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={!pagination.hasPrevPage}
            className="btn-ghost px-3 py-2 text-sm disabled:opacity-30"
          >
            Previous
          </button>
          <span className="text-white/30 text-sm">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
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

export default ExpensesPage;
