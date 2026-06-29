import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, getAdminByOrg, registerAdmin, authenticateUser } from '../context/auth/utils/authUtils';
import { normalizeRole } from '../config/constants';
import type { UserRole } from '../context/auth';

const AUTH_QUERY_KEY = 'auth';

const getCurrentAuth = () => {
  const token = localStorage.getItem('authToken');
  const userRaw = localStorage.getItem('user');
  const roleRaw = localStorage.getItem('userRole');
  if (token && userRaw && roleRaw) {
    return {
      token,
      user: JSON.parse(userRaw),
      role: normalizeRole(roleRaw),
    };
  }
  return null;
};

export const useAuthentication = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [AUTH_QUERY_KEY],
    queryFn: getCurrentAuth,
    staleTime: 1000 * 60 * 5,
  });

  const signInMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const companyAdmin = (['company1', 'company2'] as const).find(
        (id) => email.toLowerCase() === `admin@${id}.com`,
      );
      if (companyAdmin) {
        if (password !== 'admin123') {
          throw new Error('Invalid credentials for this organization.');
        }
        const credentials = {
          company1: { name: 'Company 1 Admin', companyId: 'company1' },
          company2: { name: 'Company 2 Admin', companyId: 'company2' },
        }[companyAdmin];

        const result = {
          token: btoa(email + ':' + password),
          user: { name: credentials.name, username: email, email, companyId: credentials.companyId },
          role: 'admin' as UserRole,
        };

        localStorage.setItem('authToken', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('userRole', result.role);

        return result;
      }

      const customUser = getUsers().find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.passwordSet,
      );
      if (!customUser) {
        throw new Error('Invalid email or password.');
      }
      if (!customUser.companyId) {
        throw new Error('No organization associated with this account.');
      }

      const result = {
        token: btoa(customUser.email + ':' + customUser.password),
        user: { name: customUser.name, username: customUser.email, email: customUser.email, companyId: customUser.companyId },
        role: normalizeRole(customUser.role),
      };

      localStorage.setItem('authToken', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      localStorage.setItem('userRole', result.role);

      return result;
    },
    onSuccess: (result) => {
      queryClient.setQueryData([AUTH_QUERY_KEY], {
        token: result.token,
        user: result.user,
        role: result.role,
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async ({ name, email, password, orgName }: { name: string; email: string; password: string; orgName: string }) => {
      const newAdmin = registerAdmin(name.trim(), email.trim(), password, orgName.trim());
      const result = {
        token: btoa(newAdmin.email + ':' + newAdmin.password),
        user: { name: newAdmin.name, username: newAdmin.email, email: newAdmin.email, companyId: newAdmin.companyId },
        role: normalizeRole(newAdmin.role),
      };

      localStorage.setItem('authToken', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      localStorage.setItem('userRole', result.role);

      return result;
    },
    onSuccess: (result) => {
      queryClient.setQueryData([AUTH_QUERY_KEY], {
        token: result.token,
        user: result.user,
        role: result.role,
      });
    },
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    signIn: signInMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    isSigningIn: signInMutation.isPending,
    isRegistering: registerMutation.isPending,
    signInError: signInMutation.error instanceof Error ? signInMutation.error.message : null,
    registerError: registerMutation.error instanceof Error ? registerMutation.error.message : null,
  };
};
