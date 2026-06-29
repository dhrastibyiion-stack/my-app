import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { RequestStatus } from '../config/constants';

export type LeaveRequest = {
  id: number;
  requesterId: number;
  requesterName: string;
  leaveType: 'Casual' | 'Sick' | 'UnPaid';
  days: number;
  reason: string;
  status: RequestStatus;
  createdAt: string;
  startDate: string;
  endDate: string;
  companyId?: string;
};

const STORAGE_KEY = 'leaveRequests';

const fetchLeaveRequests = async (companyId?: string): Promise<LeaveRequest[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let leaveRequests: LeaveRequest[] = stored ? JSON.parse(stored) : [];
  if (companyId) {
    leaveRequests = leaveRequests.filter((l) => l.companyId === companyId);
  }
  return leaveRequests;
};

const saveLeaveRequests = (leaveRequests: LeaveRequest[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leaveRequests));
};

export const useLeaveRequests = (companyId?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['leaveRequests', companyId],
    queryFn: () => fetchLeaveRequests(companyId),
    staleTime: 1000 * 60 * 5,
  });

  const createLeaveRequest = useMutation({
    mutationFn: async (data: {
      requesterId: number;
      requesterName: string;
      leaveType: 'Casual' | 'Sick' | 'UnPaid';
      days: number;
      reason: string;
      startDate: string;
      endDate: string;
      companyId?: string;
    }) => {
      const leaveRequests = await fetchLeaveRequests(companyId);
      const newRequest: LeaveRequest = {
        id: Date.now(),
        requesterId: data.requesterId,
        requesterName: data.requesterName,
        leaveType: data.leaveType,
        days: data.days,
        reason: data.reason,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        startDate: data.startDate,
        endDate: data.endDate,
        companyId: data.companyId,
      };
      const updated = [...leaveRequests, newRequest];
      saveLeaveRequests(updated);
      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] });
    },
  });

  const updateLeaveRequest = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: { days: number; reason: string; startDate: string; endDate: string };
    }) => {
      const leaveRequests = await fetchLeaveRequests(companyId);
      const index = leaveRequests.findIndex((l) => l.id === id);
      if (index !== -1) {
        leaveRequests[index] = {
          ...leaveRequests[index],
          days: data.days,
          reason: data.reason,
          startDate: data.startDate,
          endDate: data.endDate,
        };
        saveLeaveRequests(leaveRequests);
      }
      return leaveRequests[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] });
    },
  });

  const updateLeaveRequestStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: RequestStatus }) => {
      const leaveRequests = await fetchLeaveRequests(companyId);
      const index = leaveRequests.findIndex((l) => l.id === id);
      if (index !== -1) {
        leaveRequests[index] = { ...leaveRequests[index], status };
        saveLeaveRequests(leaveRequests);
      }
      return leaveRequests[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] });
    },
  });

  const deleteLeaveRequest = useMutation({
    mutationFn: async (id: number) => {
      const leaveRequests = await fetchLeaveRequests(companyId);
      const updated = leaveRequests.filter((l) => l.id !== id);
      saveLeaveRequests(updated);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaveRequests'] });
    },
  });

  return {
    leaveRequests: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    createLeaveRequest: createLeaveRequest.mutateAsync,
    updateLeaveRequest: updateLeaveRequest.mutateAsync,
    updateLeaveRequestStatus: updateLeaveRequestStatus.mutateAsync,
    deleteLeaveRequest: deleteLeaveRequest.mutateAsync,
  };
};
