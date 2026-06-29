'use client';

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "../../context/auth";
import { UserRole } from "../../config/constants";

interface HeaderProps {
  showSignUp?: boolean;
}

const Header = ({ showSignUp = true }: HeaderProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, role } = useAuth();

  const handleSignout = () => {
    logout();
    router.replace("/");
  };

  const isLoggedIn = !!user;

  const getDashboardHref = () => {
    switch (role) {
      case UserRole.ADMIN:
        return "/admin-dashboard";
      case UserRole.PROJECT_MANAGER:
        return "/pm-dashboard";
      case UserRole.DEV:
        return "/dev-dashboard";
      default:
        return "/";
    }
  };

  const dashboardHref = getDashboardHref();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const dashboardLabel = (): string => {
    switch (role) {
      case UserRole.ADMIN:
        return "Admin Panel";
      case UserRole.PROJECT_MANAGER:
        return "PM Dashboard";
      case UserRole.DEV:
        return "Dev Dashboard";
      default:
        return "Home";
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand">
          <div className="brand-badge">S</div>
          <div className="brand-title">
            <strong className="brand-name">Smarter Tasks</strong>
            <span className="brand-subtitle">Graduation Final Year Project</span>
          </div>
        </Link>

        <div className="nav-right">
          {isLoggedIn ? (
            <>
              <Link
                href={dashboardHref}
                className={`nav-link ${isActive(dashboardHref) ? "nav-link-active" : ""}`}
              >
                {dashboardLabel()}
              </Link>
              <Link
                href="/"
                className={`nav-link ${pathname === "/" ? "nav-link-active" : ""}`}
              >
                Home
              </Link>
              <span className="pill">
                {user?.name || user?.username || "User"}
              </span>
              <button
                type="button"
                className="nav-link nav-link-button"
                onClick={handleSignout}
              >
                Signout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className={`nav-link ${pathname === "/signin" ? "nav-link-active" : ""}`}
              >
                Sign In
              </Link>
              {showSignUp && (
                <Link
                  href="/signup"
                  className={`nav-link ${pathname === "/signup" ? "nav-link-active" : ""}`}
                >
                  Sign Up
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;