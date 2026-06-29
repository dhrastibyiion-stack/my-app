'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./context/auth";
import { useHomeStats } from "../hooks/useHomeStats";
import { HomeStatsSkeleton, HomeFeaturesSkeleton } from "./components/home-stats-skeleton";

import "./home-hero.css";

// Note: For metadata in app router, you may need to export from layout.tsx or use a route segment config
// This page uses 'use client' so metadata export won't work here

const roleToRoute: Record<string, string> = {
  admin: "/admin-dashboard",
  projectManager: "/pm-dashboard",
  dev: "/dev-dashboard",
};

const HomePage: React.FC = () => {
  const router = useRouter();
  const { user, role } = useAuth();
  const { data: stats, isLoading } = useHomeStats();

  useEffect(() => {
    if (user && role) {
      const dashboardRoute = roleToRoute[role] || "/dev-dashboard";
      router.replace(dashboardRoute);
    }
  }, [user, role, router]);

  return (
    <div className="home-light">

      {/* HERO */}
      <div className="home-hero-wrap">
        <div className="home-hero">
          <div className="home-hero-text">
            <div className="home-hero-badge">
              <span className="home-hero-badge-dot" />
              Graduation Final Year Project
            </div>

            <h1 className="home-hero-title">Smarter Tasks</h1>
            <p className="home-hero-subtitle">
              Manage pending & completed tasks in one place—with role-based
              dashboards for Admin, Project Manager, and Developer.
            </p>

            <div className="home-hero-actions">
              <button
                type="button"
                className="home-btn home-btn-primary"
                onClick={() => router.push("/signin")}
              >
                Get started
                <span aria-hidden>→</span>
              </button>
            </div>

            {/* Dynamic Stats from API */}
            {isLoading ? (
              <HomeStatsSkeleton />
            ) : stats ? (
              <div className="home-hero-stats">
                <div className="home-stat">
                  <strong>{stats.totalTasks}</strong>
                  <span>Total tasks across all projects</span>
                </div>
                <div className="home-stat">
                  <strong>{stats.totalProjects}</strong>
                  <span>Active projects</span>
                </div>
                <div className="home-stat">
                  <strong>{stats.completionRate}%</strong>
                  <span>Team completion rate</span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Features Section */}
          {isLoading ? (
            <HomeFeaturesSkeleton />
          ) : (
            <div className="home-feature-grid">
              <div className="home-feature">
                <h3>📊 One dashboard for everything</h3>
                <p>Pending & completed tasks with a clean, consistent UI.</p>
                <p className="home-feature-stat">{stats?.activeTasks || 0} active tasks</p>
              </div>
              <div className="home-feature">
                <h3>👥 Role-based views</h3>
                <p>Admin, Project Manager, and Developer dashboards tailored to you.</p>
                <p className="home-feature-stat">{stats?.teamMembers || 0} team members</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;