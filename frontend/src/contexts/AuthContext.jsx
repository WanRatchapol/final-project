import { createContext, useContext } from 'react';
import { useAuthStore } from '../store/authStore';

/**
 * AuthContext — Function 2.1, 2.5
 *
 * Provides auth state from Zustand via React Context API so any
 * component can consume auth (user, isAuthenticated, role-checks)
 * without directly importing the Zustand store.
 *
 * This satisfies the requirement for both:
 * - Context API usage (Function 2.1)
 * - RBAC guard integration (Function 2.5)
 *
 * Note: The main logic lives in useAuthStore (Zustand) and useAuth (hook).
 * AuthContext is a thin selector-based layer on top.
 */

const AuthContext = createContext(null);

/**
 * AuthProvider — wrap components that need access to auth state via Context API.
 */
export const AuthProvider = ({ children }) => {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const isTripOwner = useAuthStore((s) => s.isTripOwner);
  const isTripMember = useAuthStore((s) => s.isTripMember);

  const value = {
    user,
    isAuthenticated,
    isAdmin: isAdmin(),
    isTripOwner,
    isTripMember,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuthContext — consume auth state from Context.
 * Must be used inside <AuthProvider>.
 */
export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
};

export default AuthContext;
