import { useEffect, useRef } from 'react';
import { X, Plus, Minus, Trash2, ShoppingCart, Receipt } from 'lucide-react';
import { useCartStore } from '../../store/tripStore';

/**
 * Function 2.3: Expense Cart Drawer — Side drawer with cart-like functionality
 *
 * Demonstrates:
 *  - Zustand store for global cart state (C1)
 *  - Quantity increment/decrement (C2)
 *  - Derived totals: subtotal + tax + total (C3)
 *  - Interactive UI — all updates reflect instantly (C4)
 *  - Tailwind slide-in drawer animation + overlay (C5)
 */

/**
 * Function 2.3: Quick-add expense items (catalog)
 * In a real app these could come from API; here they serve as the product catalog.
 */
const EXPENSE_CATALOG = [
  { id: 'food-local',      name: 'Local Food',       price: 150,  category: 'food',          emoji: '🍜' },
  { id: 'food-restaurant', name: 'Restaurant',        price: 500,  category: 'food',          emoji: '🍽️' },
  { id: 'transport-grab',  name: 'Grab / Taxi',       price: 200,  category: 'transport',     emoji: '🚕' },
  { id: 'transport-train', name: 'Train / BTS',       price: 50,   category: 'transport',     emoji: '🚆' },
  { id: 'hotel-night',     name: 'Hotel (per night)', price: 1500, category: 'accommodation', emoji: '🏨' },
  { id: 'activity-tour',   name: 'Tour / Activity',   price: 800,  category: 'activity',      emoji: '🎯' },
  { id: 'shopping-souvenir', name: 'Souvenirs',       price: 300,  category: 'shopping',      emoji: '🛍️' },
  { id: 'other-tip',       name: 'Tips',              price: 100,  category: 'other',         emoji: '💰' },
];

const ExpenseCartDrawer = () => {
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const toggleDrawer = useCartStore((s) => s.toggleDrawer);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTax = useCartStore((s) => s.getTax);
  const getTotal = useCartStore((s) => s.getTotal);
  const getItemCount = useCartStore((s) => s.getItemCount);

  const drawerRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) setDrawerOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, setDrawerOpen]);

  const subtotal = getSubtotal();
  const tax = getTax();
  const total = getTotal();
  const itemCount = getItemCount();

  const handleCheckout = () => {
    if (items.length === 0) return;
    alert(`Expense draft submitted!\n\nItems: ${itemCount}\nTotal: ฿${total.toLocaleString()}\n\nIn a real flow, this would create ${items.length} expenses for the active trip.`);
    clearCart();
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Function 2.3 C5: Overlay (click to close) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Function 2.3 C5: Slide-in Drawer with Tailwind animation */}
      <div
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-surface-900 border-l border-white/10 z-50
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary-400" />
            <h2 className="text-lg font-semibold text-white">Expense Draft</h2>
            {itemCount > 0 && (
              <span className="badge-primary">{itemCount}</span>
            )}
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="text-white/40 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Catalog — Quick Add (Function 2.3 C2: click to add, duplicate increments qty) */}
        <div className="p-4 border-b border-white/10">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Quick Add</p>
          <div className="grid grid-cols-4 gap-2">
            {EXPENSE_CATALOG.map((item) => {
              const inCart = items.find((i) => i.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => addItem(item)}
                  className={`relative flex flex-col items-center gap-1 p-2 rounded-xl text-center transition-all
                    hover:bg-white/5 active:scale-95
                    ${inCart ? 'bg-primary-500/10 border border-primary-500/20' : 'border border-white/5'}`}
                >
                  <span className="text-xl">{item.emoji}</span>
                  <span className="text-[10px] text-white/50 leading-tight">{item.name}</span>
                  <span className="text-[10px] text-primary-400 font-medium">฿{item.price}</span>
                  {inCart && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {inCart.quantity}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart Items (Function 2.3 C4: interactive — updates instantly) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-white/20">
              <Receipt className="w-8 h-8 mb-2" />
              <p className="text-sm">No items yet</p>
              <p className="text-xs">Tap items above to add</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="glass-card p-3 flex items-center gap-3">
                <span className="text-xl">{item.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{item.name}</p>
                  <p className="text-xs text-white/40">฿{item.price} each</p>
                </div>

                {/* Quantity controls (Function 2.3 C2) */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <p className="text-sm font-semibold text-white w-16 text-right">
                  ฿{(item.price * item.quantity).toLocaleString()}
                </p>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-white/20 hover:text-danger transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Summary — Derived State (Function 2.3 C3) */}
        {items.length > 0 && (
          <div className="p-4 border-t border-white/10 space-y-2">
            <div className="flex justify-between text-sm text-white/50">
              <span>Subtotal ({itemCount} items)</span>
              <span>฿{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-white/50">
              <span>VAT (7%)</span>
              <span>฿{tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
              <span>Total</span>
              <span className="text-primary-400">฿{total.toLocaleString()}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={clearCart}
                className="btn-ghost flex-1 text-sm"
              >
                Clear All
              </button>
              <button
                onClick={handleCheckout}
                className="btn-primary flex-1 text-sm flex items-center justify-center gap-2"
              >
                <Receipt className="w-4 h-4" />
                Submit Draft
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ExpenseCartDrawer;
