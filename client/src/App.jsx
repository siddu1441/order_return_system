import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import Login from './features/auth/Login';
import OrderList from './features/orders/OrderList';
import ReturnForm from './features/returns/ReturnForm';
import ReturnList from './features/returns/ReturnList';
import ReturnDetail from './features/returns/ReturnDetail';

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrderList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id/return"
            element={
              <ProtectedRoute>
                <ReturnForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/returns"
            element={
              <ProtectedRoute>
                <ReturnList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/returns/:id"
            element={
              <ProtectedRoute>
                <ReturnDetail />
              </ProtectedRoute>
            }
          />

          {/* Catch‑all */}
          <Route path="*" element={<Navigate to="/orders" replace />} />
        </Routes>
      </Layout>
    </ToastProvider>
  );
}
