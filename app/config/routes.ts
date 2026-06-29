import type { UserRole } from "./constants";

export interface RouteConfig {
  path: string;
  component: string;
  requiresAuth: boolean;
  allowedRoles?: UserRole[];
  description: string;
}

export const ROUTES: RouteConfig[] = [
  {
    path: "/",
    component: "app/page.tsx => HomePage",
    requiresAuth: false,
    description: "Landing page with hero stats + auto-redirects logged-in users to their role dashboard",
  },
  {
    path: "/signin",
    component: "app/signin/page.tsx => Signin",
    requiresAuth: false,
    description: "Login + admin registration form",
  },
  {
    path: "/admin-dashboard",
    component: "app/admin-dashboard/page.tsx => AdminDashboard",
    requiresAuth: true,
    allowedRoles: ["admin"],
    description: "Admin panel: tasks, projects, members, leave requests, developer time logs",
  },
  {
    path: "/pm-dashboard",
    component: "app/pm-dashboard/page.tsx => PMDashboardPage",
    requiresAuth: true,
    allowedRoles: ["projectManager", "admin"],
    description: "Project Manager dashboard: my projects, tasks, team, leaves, developer logs",
  },
  {
    path: "/dev-dashboard",
    component: "app/dev-dashboard/page.tsx => DevDashboardPage",
    requiresAuth: true,
    allowedRoles: ["dev", "admin"],
    description: "Developer dashboard: my tasks, leave requests, time tracking, comments",
  },
];

export const PUBLIC_ROUTES = ROUTES.filter((r) => !r.requiresAuth).map((r) => r.path);
export const PROTECTED_ROUTES = ROUTES.filter((r) => r.requiresAuth);

export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.includes(path);
}

export function getProtectedRouteConfig(path: string): RouteConfig | undefined {
  return PROTECTED_ROUTES.find((r) => r.path === path);
}
