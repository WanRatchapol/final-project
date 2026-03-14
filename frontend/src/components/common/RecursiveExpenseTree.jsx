import { CheckCircle2, CircleDollarSign } from 'lucide-react';

/**
 * Function 1.4: Recursive Component
 *
 * Renders expense splits as a recursive tree.
 * Each split can have nested sub-splits (e.g., if a member further shares their portion).
 * Base case: depth > 3 or no children → stop recursion.
 *
 * This demonstrates Function 1.4: Recursive Component for nested data structures.
 *
 * @param {Array} splits   - Array of split objects with { user, share, settled, children? }
 * @param {Object} paidBy  - User who paid (to distinguish creditor from debtors)
 * @param {number} depth   - Current recursion depth (for indentation)
 * @param {Function} onSettle - Callback to mark a split as settled
 */
const RecursiveExpenseTree = ({ splits = [], paidBy, depth = 0, onSettle }) => {
  // Base case: max depth reached or no splits (Function 1.4)
  if (depth > 3 || splits.length === 0) return null;

  return (
    <div className={`mt-2 space-y-1 ${depth > 0 ? 'ml-4 border-l border-white/5 pl-3' : ''}`}>
      {splits.map((split, index) => {
        const isCreditor = split.user?._id === paidBy?._id || split.user === paidBy?._id;
        const memberName = split.user?.name || 'Unknown';

        return (
          <div
            key={split.user?._id || index}
            className={`flex items-center justify-between py-1 text-xs group/split
              ${isCreditor ? 'text-success' : split.settled ? 'text-white/25' : 'text-white/50'}`}
          >
            <div className="flex items-center gap-1.5">
              {/* Indentation indicator */}
              {depth > 0 && <span className="text-white/10">└</span>}
              <CircleDollarSign className="w-3 h-3 flex-shrink-0" />
              <span className={split.settled ? 'line-through' : ''}>
                {isCreditor ? `${memberName} (paid)` : memberName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-medium">
                {split.share?.toLocaleString()} {split.percentage ? `(${split.percentage}%)` : ''}
              </span>

              {/* Settle button — only for unsettled non-creditor splits */}
              {!isCreditor && !split.settled && onSettle && (
                <button
                  onClick={() => onSettle(split.user?._id || split.user)}
                  className="opacity-0 group-hover/split:opacity-100 text-white/30 hover:text-success transition-all"
                  title="Mark as settled"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
              )}

              {split.settled && (
                <CheckCircle2 className="w-3.5 h-3.5 text-success/60" />
              )}
            </div>
          </div>
        );
      })}

      {/* Recursive: render children splits if any exist (Function 1.4) */}
      {splits.map((split, index) =>
        split.children?.length > 0 ? (
          <RecursiveExpenseTree
            key={`children-${split.user?._id || index}`}
            splits={split.children}
            paidBy={paidBy}
            depth={depth + 1}
            onSettle={onSettle}
          />
        ) : null
      )}
    </div>
  );
};

export default RecursiveExpenseTree;
