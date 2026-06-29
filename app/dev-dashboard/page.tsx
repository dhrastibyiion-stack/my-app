'use client';

import DeveloperDashboard from "@/app/dashboard/dev-dashboard/pages";
import ProtectedRoute from "../components/protected-route";

const DevDashboardPage = () => {
  return (
    <ProtectedRoute allowedRoles={["dev", "admin"]}>
      <DeveloperDashboard />
    </ProtectedRoute>
  );
};

export default DevDashboardPage;
