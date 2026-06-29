import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UserRole } from '../config/constants';

export type Member = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  companyId: string;
  createdBy: string;
  password?: string;
};

const STORAGE_KEY = 'members';

const fetchMembers = async (createdBy?: string): Promise<Member[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let members: Member[] = stored ? JSON.parse(stored) : [];
  if (createdBy) {
    members = members.filter((m) => m.createdBy === createdBy);
  }
  return members;
};

const saveMembers = (members: Member[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
};

export const useMembers = (createdBy?: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['members', createdBy],
    queryFn: () => fetchMembers(createdBy),
    staleTime: 1000 * 60 * 5,
  });

  const createMember = useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      role: UserRole;
      companyId: string;
      password: string;
      createdBy: string;
    }) => {
      const members = await fetchMembers(createdBy);
      const newMember: Member = {
        id: Date.now(),
        name: data.name,
        email: data.email,
        role: data.role,
        companyId: data.companyId,
        createdBy: data.createdBy,
        password: data.password,
      };
      const updated = [...members, newMember];
      saveMembers(updated);
      return newMember;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  const updateMember = useMutation({
    mutationFn: async ({ id, name, email, role }: { id: number; name: string; email: string; role: UserRole }) => {
      const members = await fetchMembers(createdBy);
      const index = members.findIndex((m) => m.id === id);
      if (index !== -1) {
        members[index] = { ...members[index], name, email, role };
        saveMembers(members);
      }
      return members[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  const deleteMember = useMutation({
    mutationFn: async (id: number) => {
      const members = await fetchMembers(createdBy);
      const updated = members.filter((m) => m.id !== id);
      saveMembers(updated);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });

  return {
    members: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    createMember: createMember.mutateAsync,
    updateMember: updateMember.mutateAsync,
    deleteMember: deleteMember.mutateAsync,
  };
};
