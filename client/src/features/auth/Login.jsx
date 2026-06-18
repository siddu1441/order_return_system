import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser, clearError } from './authSlice';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@example.com', password: 'password123' },
  { role: 'Customer', email: 'alice@example.com', password: 'password123' },
  { role: 'Customer', email: 'bob@example.com', password: 'password123' },
];

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error, token } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const from = location.state?.from?.pathname || '/orders';

  // Redirect if already logged in
  useEffect(() => {
    if (token) navigate(from, { replace: true });
  }, [token, navigate, from]);

  // Cleanup error on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(loginUser({ email, password }));
  };

  const handleDemoLogin = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    dispatch(loginUser({ email: account.email, password: account.password }));
  };

  const isLoading = status === 'loading';

  return (
    <div className="login-page" id="login-page">
      <div className="login-container">
        <div className="login-card animate-scale-in">
          {/* Header */}
          <div className="login-header">
            <div className="login-header__icon" aria-hidden="true">↩</div>
            <h1 className="login-header__title" id="login-title">
              Welcome to ReturnHub
            </h1>
            <p className="login-header__subtitle">
              Sign in to manage your orders and returns
            </p>
          </div>

          {/* Demo quick-login buttons */}
          <div className="login-demo-buttons">
            <button
              type="button"
              className="btn--demo btn--demo-admin"
              onClick={() => handleDemoLogin(DEMO_ACCOUNTS[0])}
              disabled={isLoading}
              id="btn-demo-admin"
            >
              🛡️ Login as Admin
            </button>
            <button
              type="button"
              className="btn--demo"
              onClick={() => handleDemoLogin(DEMO_ACCOUNTS[1])}
              disabled={isLoading}
              id="btn-demo-customer"
            >
              👤 Login as Customer
            </button>
          </div>

          <div className="login-divider">or sign in manually</div>

          {/* Error */}
          {error && (
            <div className="login-error" role="alert" id="login-error">
              <span aria-hidden="true">⚠️</span>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate id="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                type="email"
                id="login-email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <input
                type="password"
                id="login-password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn--primary btn--full btn--lg ${isLoading ? 'btn--loading' : ''}`}
              disabled={isLoading || !email || !password}
              id="btn-login-submit"
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts table */}
          <div className="login-demo">
            <p className="login-demo__title">Demo Accounts</p>
            <table className="login-demo__table" id="demo-accounts-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Password</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_ACCOUNTS.map((a) => (
                  <tr key={a.email}>
                    <td>
                      <span
                        className={`role-badge role-badge--${a.role.toLowerCase()}`}
                      >
                        {a.role}
                      </span>
                    </td>
                    <td>{a.email}</td>
                    <td>{a.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
