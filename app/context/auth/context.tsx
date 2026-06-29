'use client';

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./authcontext";
import type { UserRole } from "./authcontext";
import { normalizeRole } from "../../config/constants";

const AUTH_QUERY_KEY = 'auth';

const getCurrentAuth = () => {
  const token = localStorage.getItem("authToken");
  const userRaw = localStorage.getItem("user");
  const roleRaw = localStorage.getItem("userRole");
  if (token && userRaw && roleRaw) {
    return {
      token,
      user: JSON.parse(userRaw),
      role: normalizeRole(roleRaw),
    };
  }
  return null;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();

  const { data: authState } = useQuery({
    queryKey: [AUTH_QUERY_KEY],
    queryFn: getCurrentAuth,
    staleTime: 1000 * 60 * 5,
  });

  const token = authState?.token ?? null;
  const user = authState?.user ?? null;
  const role = authState?.role ?? null;

  const login = useCallback(
    (params: {
      token: string;
      user: { name: string; username: string; email?: string; companyId?: string };
      role: UserRole;
    }) => {
      localStorage.setItem("authToken", params.token);
      localStorage.setItem("user", JSON.stringify(params.user));
      localStorage.setItem("userRole", params.role);
      queryClient.setQueryData([AUTH_QUERY_KEY], {
        token: params.token,
        user: params.user,
        role: params.role,
      });
    },
    [queryClient]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("userRole");
    queryClient.setQueryData([AUTH_QUERY_KEY], null);
  }, [queryClient]);

  const value = { token, user, role, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider };
export { useAuth } from "./useAuth";