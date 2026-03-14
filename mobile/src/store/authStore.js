import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken, clearAuthToken } from '../api/apiClient';

/**
 * Function 7.3: Auth store — persisted in AsyncStorage for cross-session login
 * Function 7.4: Caching — user data cached locally
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        setAuthToken(token);
        set({ user, token, isAuthenticated: true });
      },

      clearAuth: () => {
        clearAuthToken();
        set({ user: null, token: null, isAuthenticated: false });
      },

      rehydrateToken: () => {
        const { token } = get();
        if (token) setAuthToken(token);
      },
    }),
    {
      name: 'fairshare-mobile-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
