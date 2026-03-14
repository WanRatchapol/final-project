import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * Function 2.3: Complex Calculation Logic + Multi-source State via Zustand
 * Function 2.4: Data Persistence — Zustand persist stores state in sessionStorage
 * Function 2.5: RBAC — role-based checks from stored user
 *
 * Auth Store: manages authenticated user, login state, and RBAC role.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      clearUser: () => set({ user: null, isAuthenticated: false }),

      // RBAC helpers (Function 2.5)
      isAdmin: () => get().user?.role === 'admin',
      isTripOwner: (trip) => trip?.owner?._id === get().user?._id,
      isTripMember: (trip) =>
        trip?.members?.some((m) => (m._id || m) === get().user?._id),
    }),
    {
      name: 'fairshare-auth',
      storage: createJSONStorage(() => sessionStorage), // persist across page reloads
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
