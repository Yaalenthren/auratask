import { useEffect, useRef, useState } from "react";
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
  const mainRef = useRef<HTMLElement>(null);
  const prevPath = useRef(location.pathname);
  const closeMenu = () => setMobileMenuOpen(false);

  // Escape closes the mobile menu (only listen while it is open)
  useEffect(() => {
    if (!mobileMenuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  // After navigating to a new page, move focus to <main>
  useEffect(() => {
    if (prevPath.current !== location.pathname) {
      prevPath.current = location.pathname;
      mainRef.current?.focus();
    }
  }, [location.pathname]);

  function skipToMain(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    mainRef.current?.focus();
  }

  function handleLogout() {
    closeMenu();
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link" onClick={skipToMain}>
        Skip to main content
      </a>

      <header className="site-header">
        <div className="nav-container">
          <Link to="/" className="brand-logo" aria-label="AuraTask Home">
            <div className="brand-icon" aria-hidden="true">
              A
            </div>
            <span>AuraTask</span>
          </Link>

          {user && (
            <>
              <button
                className="mobile-menu-toggle"
                aria-label="Navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="primary-nav"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <span aria-hidden="true">☰</span>
              </button>

              <nav aria-label="Main">
                <ul
                  id="primary-nav"
                  className={`nav-links ${mobileMenuOpen ? "open" : ""}`}
                >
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
                    <div
                      className="user-avatar"
                      title={user.email}
                      aria-hidden="true"
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="sr-only">Signed in as {user.name}</span>
                    <button
                      onClick={handleLogout}
                      className="btn btn-ghost btn-sm"
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </nav>
            </>
          )}
        </div>
      </header>

      <main
        id="main-content"
        className="main-content"
        ref={mainRef}
        tabIndex={-1}
      >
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
