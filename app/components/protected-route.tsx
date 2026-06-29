'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '../context/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user || !role) {
      router.replace('/signin');
    } else if (allowedRoles && !allowedRoles.includes(role)) {
      router.replace('/');
    }
  }, [user, role, router, allowedRoles]);

  if (!user || !role) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
