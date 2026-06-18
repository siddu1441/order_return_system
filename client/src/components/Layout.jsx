import React from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout({ children }) {
  const { token } = useSelector((state) => state.auth);
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  // Don't show navbar on login page
  if (isLoginPage || !token) {
    return <>{children}</>;
  }

  return (
    <div className="layout">
      <Navbar />
      <main className="layout__main">{children}</main>
    </div>
  );
}
