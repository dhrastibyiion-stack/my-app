'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "../../context/auth";

interface HeaderProps {
  showSignUp?: boolean;
}

const Header = ({ showSignUp = true }: HeaderProps) => {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleSignout = () => {
    logout();
    router.replace("/");
  };

  const isLoggedIn = !!user;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-badge">S</div>
          <div className="brand-title">
            <strong className="brand-name">Smarter Tasks</strong>
            <span className="brand-subtitle">Graduation Final Year Project</span>
          </div>
        </div>

        <div className="nav-right">
          {isLoggedIn ? (
            <>
              <Link
                href="/home"
                className="nav-link"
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
                className="nav-link"
              >
                Sign In
              </Link>
              {showSignUp && (
                <Link
                  href="/signup"
                  className="nav-link"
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