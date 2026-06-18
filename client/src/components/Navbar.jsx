import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem('theme');
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  // Sync data-theme attribute whenever theme state changes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2);
  };

  return (
    <nav className="navbar" id="main-navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar__inner">
        {/* Brand */}
        <NavLink to="/orders" className="navbar__brand" id="navbar-brand">
          <span className="navbar__brand-icon" aria-hidden="true">↩</span>
          <span>ReturnHub</span>
        </NavLink>

        {/* Links */}
        <ul className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`} id="navbar-links">
          <li>
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'active' : ''}`
              }
              id="nav-link-orders"
              onClick={() => setMenuOpen(false)}
            >
              📦 Orders
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/returns"
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'active' : ''}`
              }
              id="nav-link-returns"
              onClick={() => setMenuOpen(false)}
            >
              🔄 Returns
            </NavLink>
          </li>
        </ul>

        {/* Right side */}
        <div className="navbar__right">
          {user && (
            <div className="navbar__user">
              <div className="navbar__avatar" id="navbar-avatar" aria-hidden="true">
                {getInitials(user.name)}
              </div>
              <div className="navbar__user-info">
                <span className="navbar__user-name" id="navbar-user-name">
                  {user.name}
                </span>
                <span className="navbar__user-role">
                  <span
                    className={`role-badge role-badge--${user.role}`}
                    id="navbar-role-badge"
                  >
                    {user.role}
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Theme toggle */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            id="btn-theme-toggle"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            className="btn btn--ghost btn--sm"
            onClick={handleLogout}
            id="btn-logout"
            aria-label="Log out"
          >
            Logout
          </button>

          {/* Hamburger */}
          <button
            className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            id="btn-hamburger"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </nav>
  );
}
