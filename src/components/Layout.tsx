import { useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";
import { useAuthStore } from "../store/authStore";

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const closeMenu = () => setMobileMenuOpen(false);

  function handleLogout() {
    closeMenu();
    logout();
    navigate("/login", { replace: true });
  }
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="nav-container">
          <Link to="/" className="brand-logo" aria-label="AuraTask Home">
            <div className="brand-icon">A</div>
            <span>AuraTask</span>
          </Link>

          {user && (
            <>
              <button
                className="mobile-menu-toggle"
                aria-label="Toggle Navigation Menu"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                ☰
              </button>

              <ul className={`nav-links ${mobileMenuOpen ? "open" : ""}`}>
                <li>
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                    onClick={closeMenu}
                  >
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/tasks"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                    onClick={closeMenu}
                  >
                    All Tasks
                  </NavLink>
                </li>
                <li>
                  <Link
                    to="/tasks/new"
                    className="btn btn-primary btn-sm"
                    onClick={closeMenu}
                  >
                    + New Task
                  </Link>
                </li>
                <li className="user-menu">
                  <div className="user-avatar" title={user.email}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="btn btn-ghost btn-sm"
                    aria-label="Log out of account"
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </>
          )}
        </div>
      </header>

      <main className="main-content">
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="site-footer">
        <p>© 2026 AuraTask</p>
      </footer>
    </div>
  );
}
