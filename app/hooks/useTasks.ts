import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Task, TaskStatus } from '../config/constants';

const STORAGE_KEY = 'tasks';

const fetchTasks = async (companyId?: string, createdBy?: string): Promise<Task[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let tasks: Task[] = stored ? JSON.parse(stored) : [];
  tasks = tasks.filter((t) => !t.deletedAt);
  if (companyId) {
    tasks = tasks.filter((t) => t.companyId === companyId);
  }
  if (createdBy) {
    tasks = tasks.filter((t) => t.createdBy === createdBy || !t.createdBy);
  }
  return tasks;
};

const saveTasks = (tasks: Task[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

export const useTasks = (companyId?: string, createdBy?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['tasks', companyId, createdBy],
    queryFn: () => fetchTasks(companyId, createdBy),
    staleTime: 1000 * 60 * 5,
  });

  const createTask = useMutation({
    mutationFn: async (data: {
      title: string;
      projectId: string;
      projectName?: string;
      status?: TaskStatus;
      assignedTo?: number;
      createdAt?: number;
      description?: string;
      date?: string;
      companyId?: string;
      createdBy?: string;
    }) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const newTask: Task = {
        id: Date.now(),
        title: data.title,
        projectId: data.projectId,
        projectName: data.projectName,
        status: data.status ?? 'Pending',
        assignedTo: data.assignedTo,
        createdAt: data.createdAt ?? Date.now(),
        description: data.description,
        date: data.date,
        dueDate: data.dueDate,
        assigneeName: data.assigneeName,
        creatorId: data.creatorId,
        creatorName: data.creatorName,
        createdBy: data.createdBy,
        comments: [],
        companyId: data.companyId,
      };
      const updated = [...tasks, newTask];
      saveTasks(updated);
      return newTask;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: TaskStatus }) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], status };
        saveTasks(tasks);
      }
      return tasks[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTask = useMutation({
    mutationFn: async ({
      id,
      title,
      description,
      projectId,
      assignedTo,
      date,
    }: {
      id: number;
      title: string;
      description?: string;
      projectId: string;
      assignedTo?: number;
      date?: string;
    }) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], title, description, projectId, assignedTo, date };
        saveTasks(tasks);
      }
      return tasks[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (id: number) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], deletedAt: new Date().toISOString() };
        saveTasks(tasks);
      }
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const restoreTask = useMutation({
    mutationFn: async (id: number) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], deletedAt: null };
        saveTasks(tasks);
      }
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTaskComments = useMutation({
    mutationFn: async ({ id, comments }: { id: number; comments: string[] }) => {
      const tasks = await fetchTasks(companyId, createdBy);
      const index = tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks[index] = { ...tasks[index], comments };
        saveTasks(tasks);
      }
      return tasks[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const getDeletedTasks = useCallback(async (): Promise<Task[]> => {
    const stored = localStorage.getItem(STORAGE_KEY);
    let tasks: Task[] = stored ? JSON.parse(stored) : [];
    return tasks.filter((t) => t.deletedAt);
  }, []);

  return {
    tasks: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    createTask: createTask.mutateAsync,
    updateTaskStatus: updateTaskStatus.mutateAsync,
    updateTask: updateTask.mutateAsync,
    deleteTask: deleteTask.mutateAsync,
    restoreTask: restoreTask.mutateAsync,
    updateTaskComments: updateTaskComments.mutateAsync,
    getDeletedTasks,
  };
};
