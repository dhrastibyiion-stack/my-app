import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export type TimeLog = {
  id: number;
  taskId: number;
  userId: number;
  userName: string;
  hours: number;
  date: string;
  description: string;
  taskTitle?: string;
  event?: 'login' | 'logout' | 'task_started' | 'task_completed';
  companyId?: string;
};

const STORAGE_KEY = 'timeLogs';

const fetchTimeLogs = async (companyId?: string): Promise<TimeLog[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let timeLogs: TimeLog[] = stored ? JSON.parse(stored) : [];
  if (companyId) {
    timeLogs = timeLogs.filter((t) => t.companyId === companyId);
  }
  return timeLogs;
};

const saveTimeLogs = (timeLogs: TimeLog[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(timeLogs));
};

export const useTimeTracking = (companyId?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['timeLogs', companyId],
    queryFn: () => fetchTimeLogs(companyId),
    staleTime: 1000 * 60 * 5,
  });

  const addTimeLog = useMutation({
    mutationFn: async (data: {
      taskId: number;
      userId: number;
      userName: string;
      hours: number;
      date: string;
      description: string;
      companyId?: string;
    }) => {
      const timeLogs = await fetchTimeLogs(companyId);
      const newTimeLog: TimeLog = {
        id: Date.now(),
        taskId: data.taskId,
        userId: data.userId,
        userName: data.userName,
        hours: data.hours,
        date: data.date,
        description: data.description,
        companyId: data.companyId,
      };
      const updated = [...timeLogs, newTimeLog];
      saveTimeLogs(updated);
      return newTimeLog;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeLogs'] });
    },
  });

  const updateTimeLog = useMutation({
    mutationFn: async (data: TimeLog) => {
      const timeLogs = await fetchTimeLogs(companyId);
      const index = timeLogs.findIndex((t) => t.id === data.id);
      if (index !== -1) {
        timeLogs[index] = data;
        saveTimeLogs(timeLogs);
      }
      return timeLogs[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeLogs'] });
    },
  });

  const deleteTimeLog = useMutation({
    mutationFn: async (id: number) => {
      const timeLogs = await fetchTimeLogs(companyId);
      const updated = timeLogs.filter((t) => t.id !== id);
      saveTimeLogs(updated);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeLogs'] });
    },
  });

  const recordActivity = useMutation({
    mutationFn: async (data: {
      userId: number;
      userName: string;
      taskId?: number;
      taskTitle?: string;
      event: 'login' | 'logout' | 'task_started' | 'task_completed';
      companyId?: string;
    }) => {
      const timeLogs = await fetchTimeLogs(companyId);
      const newTimeLog: TimeLog = {
        id: Date.now(),
        taskId: data.taskId ?? 0,
        userId: data.userId,
        userName: data.userName,
        hours: 0,
        date: new Date().toISOString(),
        description: data.taskTitle ?? '',
        taskTitle: data.taskTitle,
        event: data.event,
        companyId: data.companyId,
      };
      const updated = [...timeLogs, newTimeLog];
      saveTimeLogs(updated);
      return newTimeLog;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeLogs'] });
    },
  });

  return {
    timeLogs: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    addTimeLog: addTimeLog.mutateAsync,
    updateTimeLog: updateTimeLog.mutateAsync,
    deleteTimeLog: deleteTimeLog.mutateAsync,
    recordActivity: recordActivity.mutateAsync,
  };
};
