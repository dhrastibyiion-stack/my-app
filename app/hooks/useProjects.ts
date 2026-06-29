import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Project } from '../config/constants';

const STORAGE_KEY = 'projects';

const fetchProjects = async (companyId?: string, createdBy?: string): Promise<Project[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let projects: Project[] = stored ? JSON.parse(stored) : [];
  if (companyId) {
    projects = projects.filter((p) => p.companyId === companyId);
  }
  if (createdBy) {
    projects = projects.filter((p) => p.createdBy === createdBy || !p.createdBy);
  }
  return projects;
};

const saveProjects = (projects: Project[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const useProjects = (companyId?: string, createdBy?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['projects', companyId, createdBy],
    queryFn: () => fetchProjects(companyId, createdBy),
    staleTime: 1000 * 60 * 5,
  });

  const createProject = useMutation({
    mutationFn: async (project: {
      name: string;
      description?: string;
      date?: string;
      time?: string;
      assignedTo?: number;
      companyId?: string;
    }) => {
      const projects = await fetchProjects(companyId, createdBy);
      const newProject: Project = {
        id: Date.now(),
        name: project.name,
        description: project.description,
        date: project.date,
        time: project.time,
        assignedTo: project.assignedTo,
        companyId: project.companyId,
        createdBy: createdBy ?? '',
      };
      const updated = [...projects, newProject];
      saveProjects(updated);
      return newProject;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const updateProject = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<Omit<Project, 'id'>> }) => {
      const projects = await fetchProjects(companyId, createdBy);
      const index = projects.findIndex((p) => p.id === id);
      if (index !== -1) {
        projects[index] = { ...projects[index], ...updates };
        saveProjects(projects);
      }
      return projects[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const deleteProject = useMutation({
    mutationFn: async (id: number) => {
      const projects = await fetchProjects(companyId, createdBy);
      const updated = projects.filter((p) => p.id !== id);
      saveProjects(updated);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  return {
    projects: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    createProject: createProject.mutateAsync,
    updateProject: updateProject.mutateAsync,
    deleteProject: deleteProject.mutateAsync,
  };
};
