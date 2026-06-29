'use client';

import ProjectManagerDashboard from "@/app/dashboard/project-manager dashboard/pages";
import "@/app/dashboard/project-manager dashboard/pm-dashboard.css";
import ProtectedRoute from "../components/protected-route";

const PMDashboardPage = () => {
  return (
    <ProtectedRoute allowedRoles={["projectManager", "admin"]}>
      <ProjectManagerDashboard />
    </ProtectedRoute>
  );
};

export default PMDashboardPage;
