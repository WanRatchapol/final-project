import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { expenseApi, settlementApi } from '../api';
import { useExpenseStore } from '../store/tripStore';

/**
 * Function 1.2: useExpenses — async data fetching with React Query
 * Function 1.5: Complex async flow — concurrent settlement + expenses fetch
 * Function 4.5: Surfaces aggregation pipeline results from backend
 */
export const useExpenses = (tripId, params = {}) => {
  const queryClient = useQueryClient();
  const { setExpenses, addExpense, updateExpense, removeExpense } = useExpenseStore();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['expenses', tripId, params],
    queryFn: async () => {
      const res = await expenseApi.getExpenses(tripId, params);
      const { expenses } = res.data.data;
      const pagination = res.data.pagination;
      setExpenses(expenses, pagination);
      return { expenses, pagination };
    },
    enabled: !!tripId,
    staleTime: 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: (data) => expenseApi.createExpense(tripId, data),
    onSuccess: (res) => {
      const expense = res.data.data.expense;
      addExpense(expense);
      queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
      queryClient.invalidateQueries({ queryKey: ['settlement', tripId] });
      toast.success('Expense added!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add expense'),
  });

  // Optimistic delete + rollback (Function 6.4)
  const deleteMutation = useMutation({
    mutationFn: ({ id }) => expenseApi.deleteExpense(tripId, id),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['expenses', tripId] });
      const snapshot = queryClient.getQueryData(['expenses', tripId, params]);
      removeExpense(id);
      return { snapshot };
    },
    onError: (err, vars, ctx) => {
      if (ctx?.snapshot) queryClient.setQueryData(['expenses', tripId, params], ctx.snapshot);
      toast.error('Failed to delete. Reverted.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
      queryClient.invalidateQueries({ queryKey: ['settlement', tripId] });
    },
  });

  const settleMutation = useMutation({
    mutationFn: ({ expenseId, userId }) => expenseApi.settleExpense(tripId, expenseId, userId),
    onSuccess: (res) => {
      const updated = res.data.data.expense;
      updateExpense(updated);
      queryClient.invalidateQueries({ queryKey: ['settlement', tripId] });
      toast.success('Payment settled');
    },
  });

  return {
    expenses: data?.expenses || [],
    pagination: data?.pagination || {},
    isLoading,
    isFetching,
    createExpense: (data) => createMutation.mutateAsync(data),
    deleteExpense: (id) => deleteMutation.mutate({ id }),
    settleExpense: (expenseId, userId) => settleMutation.mutate({ expenseId, userId }),
    isCreating: createMutation.isPending,
  };
};

/**
 * Function 1.5: useSettlement — parallel async calls for settlement data
 */
export const useSettlement = (tripId) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['settlement', tripId],
    queryFn: async () => {
      // Parallel fetch (Function 1.5 — complex async flow via Promise.all)
      const [settlementRes, summaryRes] = await Promise.all([
        settlementApi.getSettlement(tripId),
        settlementApi.getMemberSummary(tripId),
      ]);
      return {
        settlement: settlementRes.data.data,
        memberSummary: summaryRes.data.data.memberSummary,
      };
    },
    enabled: !!tripId,
    staleTime: 30 * 1000,
  });

  return {
    settlement: data?.settlement || null,
    memberSummary: data?.memberSummary || [],
    isLoading,
    refetch,
  };
};
