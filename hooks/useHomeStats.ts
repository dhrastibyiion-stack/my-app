'use client';

import { useQuery } from '@tanstack/react-query';

export interface HomeStats {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  totalProjects: number;
  activeProjects: number;
  teamMembers: number;
  completionRate: number;
}

async function fetchHomeStats(): Promise<HomeStats> {
  const response = await fetch('/api/stats', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch home stats');
  }

  return response.json();
}

export function useHomeStats() {
  return useQuery<HomeStats>({
    queryKey: ['homeStats'],
    queryFn: fetchHomeStats,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
