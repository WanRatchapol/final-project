import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authApi } from '../api';
import { useAuthStore } from '../store/authStore';

/**
 * Function 1.2: Custom hook — encapsulates async API + state logic
 * Function 2.1: Works with React Router for navigation after auth actions
 *
 * useAuth provides login, register, logout, and current user state.
 */
export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, setUser, clearUser } = useAuthStore();

  // Fetch current user on mount
  const { isLoading: isFetchingMe } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await authApi.getMe();
      setUser(res.data.data.user);
      return res.data.data.user;
    },
    enabled: isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: (data) => authApi.register(data),
    onSuccess: (res) => {
      setUser(res.data.data.user);
      toast.success('Account created! Welcome to FairShare 🎉');
      navigate('/trips');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Registration failed');
    },
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (data) => authApi.login(data),
    onSuccess: (res) => {
      setUser(res.data.data.user);
      toast.success(`Welcome back, ${res.data.data.user.name}! 👋`);
      navigate('/trips');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Login failed');
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      toast.success('Logged out successfully');
      navigate('/login');
    },
  });

  const login = useCallback((data) => loginMutation.mutate(data), [loginMutation]);
  const register = useCallback((data) => registerMutation.mutate(data), [registerMutation]);
  const logout = useCallback(() => logoutMutation.mutate(), [logoutMutation]);

  return {
    user,
    isAuthenticated,
    isFetchingMe,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    login,
    register,
    logout,
  };
};
