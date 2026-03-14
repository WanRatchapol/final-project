import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { tripApi } from "../api";
import { useTripStore } from "../store/tripStore";

/**
 * Function 1.2: Custom hook — async data fetch with React Query
 * Function 2.2: Dynamic Routing state — reads page from URL search params
 * Function 2.5: URL-synced State — filter state reflected in URL
 */
export const useTrips = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { setTrips, addTrip, updateTrip, removeTrip } = useTripStore();

  // Extract filters from URL (Function 2.5)
  const page = parseInt(searchParams.get("page") || "1", 10);
  const status = searchParams.get("status") || "";
  const tags = searchParams.get("tags") || "";
  const search = searchParams.get("search") || "";

  // Fetch trips with React Query
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["trips", { page, status, tags, search }],
    queryFn: async () => {
      const res = await tripApi.getTrips({
        page,
        limit: 10,
        status,
        tags,
        search,
      });
      const { trips } = res.data.data;
      const pagination = res.data.pagination;
      setTrips(trips, pagination); // sync to Zustand (Function 2.3)
      return { trips, pagination };
    },
    staleTime: 2 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  // Create trip mutation with optimistic rollback (Function 6.4)
  const createMutation = useMutation({
    mutationFn: (data) => tripApi.createTrip(data),
    onSuccess: (res) => {
      const newTrip = res.data.data.trip;
      addTrip(newTrip);
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      toast.success(`Trip "${newTrip.name}" created!`);
    },
    onError: (err) => {
      console.log(err);
      toast.error(err.response?.data?.message || "Failed to create trip");
    },
  });

  // Delete trip mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => tripApi.deleteTrip(id),
    onMutate: async (id) => {
      // Optimistic update (Function 6.4: Error Rollback support)
      await queryClient.cancelQueries({ queryKey: ["trips"] });
      const snapshot = queryClient.getQueryData(["trips", { page, status, tags, search }]);
      removeTrip(id);
      return { snapshot };
    },
    onError: (err, id, ctx) => {
      // Rollback on failure
      if (ctx?.snapshot) queryClient.setQueryData(["trips", { page, status, tags, search }], ctx.snapshot);
      toast.error("Failed to delete trip. Reverted.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });

  // Update URL params (Function 2.5: URL-synced state)
  const setFilter = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.set("page", "1"); // reset to page 1 on filter change
      return next;
    });
  };

  return {
    trips: data?.trips || [],
    pagination: data?.pagination || {},
    isLoading,
    isFetching,
    error,
    filters: { page, status, tags, search },
    setFilter,
    createTrip: (data) => createMutation.mutateAsync(data),
    deleteTrip: (id) => deleteMutation.mutate(id),
    isCreating: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

/**
 * useTrip — loads a single trip by ID.
 * Function 2.2: dynamic routing param
 */
export const useTrip = (tripId) => {
  const { updateTrip } = useTripStore();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["trip", tripId],
    queryFn: async () => {
      const res = await tripApi.getTrip(tripId);
      return res.data.data.trip;
    },
    enabled: !!tripId,
    staleTime: 2 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => tripApi.updateTrip(tripId, payload),
    onSuccess: (res) => {
      const updated = res.data.data.trip;
      updateTrip(updated);
      queryClient.setQueryData(["trip", tripId], updated);
      toast.success("Trip updated");
    },
    onError: () => toast.error("Failed to update trip"),
  });

  const addMemberMutation = useMutation({
    mutationFn: (userId) => tripApi.addMember(tripId, userId),
    onSuccess: (res) => {
      const updated = res.data.data.trip;
      queryClient.setQueryData(["trip", tripId], updated);
      toast.success("Member added");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to add member"),
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => tripApi.removeMember(tripId, userId),
    onSuccess: (res) => {
      const updated = res.data.data.trip;
      queryClient.setQueryData(["trip", tripId], updated);
      toast.success("Member removed");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to remove member"),
  });

  return {
    trip: data || null,
    isLoading,
    error,
    updateTrip: (payload) => updateMutation.mutateAsync(payload),
    isUpdating: updateMutation.isPending,
    addMember: (userId) => addMemberMutation.mutateAsync(userId),
    isAddingMember: addMemberMutation.isPending,
    removeMember: (userId) => removeMemberMutation.mutateAsync(userId),
    isRemovingMember: removeMemberMutation.isPending,
  };
};
