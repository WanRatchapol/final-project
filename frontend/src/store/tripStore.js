import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Function 2.3: Zustand store for global trip and expense state
 * Function 2.4: Persists active trip ID for cross-page state retention
 */
export const useTripStore = create(
  persist(
    (set, get) => ({
      trips: [],
      activeTripId: null,
      pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
      filters: { status: "", tags: "", page: 1 },

      setTrips: (trips, pagination) =>
        set({
          trips: Array.isArray(trips) ? trips : [],
          pagination,
        }),
      addTrip: (trip) =>
        set((state) => {
          const trips = Array.isArray(state.trips) ? state.trips : [];
          return { trips: [trip, ...trips] };
        }),
      updateTrip: (updatedTrip) =>
        set((state) => ({
          trips: (Array.isArray(state.trips) ? state.trips : []).map((t) =>
            t._id === updatedTrip._id ? updatedTrip : t,
          ),
        })),
      removeTrip: (tripId) =>
        set((state) => ({
          trips: (Array.isArray(state.trips) ? state.trips : []).filter(
            (t) => t._id !== tripId,
          ),
          activeTripId:
            state.activeTripId === tripId ? null : state.activeTripId,
        })),
      setActiveTrip: (tripId) => set({ activeTripId: tripId }),
      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),
      getActiveTrip: () => {
        const { trips, activeTripId } = get();
        return (
          (Array.isArray(trips) ? trips : []).find(
            (t) => t._id === activeTripId,
          ) || null
        );
      },
    }),
    {
      name: "fairshare-trips",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        activeTripId: state.activeTripId,
        filters: state.filters,
      }),
    },
  ),
);

export const useExpenseStore = create((set) => ({
  expenses: [],
  pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },

  setExpenses: (expenses, pagination) => set({ expenses, pagination }),
  addExpense: (expense) =>
    set((state) => ({ expenses: [expense, ...state.expenses] })),
  updateExpense: (updated) =>
    set((state) => ({
      expenses: state.expenses.map((e) =>
        e._id === updated._id ? updated : e,
      ),
    })),
  removeExpense: (id) =>
    set((state) => ({ expenses: state.expenses.filter((e) => e._id !== id) })),
}));

/**
 * Function 2.3: Expense Draft Cart — Zustand store with cart-like pattern
 *
 * Demonstrates:
 *  - Zustand store creation and usage (C1)
 *  - Quantity increment on duplicate add (C2) — same item increases qty, not new row
 *  - Derived state: subtotal, tax, total (C3)
 *  - Interactive UI updates instantly (C4)
 */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      taxRate: 0.07, // 7% VAT
      isDrawerOpen: false,

      // Function 2.3 C2: Add item — if duplicate, increment quantity
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            // Duplicate → increment quantity (C2 requirement)
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: 1 }] };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) =>
                  i.id === id ? { ...i, quantity } : i
                ),
        })),

      clearCart: () => set({ items: [] }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      // Function 2.3 C3: Derived state — subtotal, tax, total
      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getTax: () => {
        const subtotal = get().getSubtotal();
        return Math.round(subtotal * get().taxRate * 100) / 100;
      },
      getTotal: () => {
        const subtotal = get().getSubtotal();
        const tax = Math.round(subtotal * get().taxRate * 100) / 100;
        return Math.round((subtotal + tax) * 100) / 100;
      },
      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "fairshare-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export const useUIStore = create(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: "dark",
      primaryColor: "#0ea5e9",

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setPrimaryColor: (color) => set({ primaryColor: color }),
      setTheme: (mode) => set({ theme: mode }),
    }),
    {
      name: "fairshare-ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        primaryColor: state.primaryColor,
        theme: state.theme,
      }),
    },
  ),
);
