import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from './ordersSlice';
import OrderCard from './OrderCard';

function getPageTitle(role) {
  return role === 'admin' ? 'All Orders' : 'My Orders';
}

function getPageSubtitle(role, count) {
  if (role === 'admin') {
    return `${count} order${count !== 1 ? 's' : ''} across all customers.`;
  }
  return `${count} order${count !== 1 ? 's' : ''} found — request a return within 30 days of purchase.`;
}

function SkeletonCard() {
  return (
    <div className="card">
      <div className="order-card">
        <div className="skeleton skeleton--avatar" />
        <div className="order-card__body" style={{ gap: '12px' }}>
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--text" style={{ width: '45%' }} />
          <div className="skeleton skeleton--text" style={{ width: '30%' }} />
        </div>
        <div className="order-card__actions">
          <div className="skeleton skeleton--button" />
        </div>
      </div>
    </div>
  );
}

export default function OrderList() {
  const dispatch = useDispatch();
  const { items: orders, status, error } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || 'customer';
  const title = getPageTitle(role);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // ── Loading ────────────────────────────────────────────────
  if (status === 'loading' && orders.length === 0) {
    return (
      <div id="order-list-page">
        <div className="page-header">
          <h1 className="page-header__title">{title}</h1>
          <p className="page-header__subtitle">Loading your orders…</p>
        </div>
        <div className="grid grid--orders">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────
  if (status === 'failed') {
    return (
      <div id="order-list-page">
        <div className="page-header">
          <h1 className="page-header__title">My Orders</h1>
        </div>
        <div className="empty-state">
          <div className="empty-state__icon">⚠️</div>
          <h2 className="empty-state__title">Something went wrong</h2>
          <p className="empty-state__description">{error}</p>
          <button
            className="btn btn--primary"
            onClick={() => dispatch(fetchOrders())}
            id="btn-retry-orders"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── Empty ──────────────────────────────────────────────────
  if (orders.length === 0) {
    return (
      <div id="order-list-page">
        <div className="page-header">
          <h1 className="page-header__title">My Orders</h1>
        </div>
        <div className="empty-state">
          <div className="empty-state__icon">📦</div>
          <h2 className="empty-state__title">No orders yet</h2>
          <p className="empty-state__description">
            Once you place an order, it will appear here. You can then
            request returns for eligible items.
          </p>
        </div>
      </div>
    );
  }

  // ── Orders Grid ────────────────────────────────────────────
  return (
    <div id="order-list-page">
      <div className="page-header">
        <h1 className="page-header__title">{title}</h1>
        <p className="page-header__subtitle">
          {getPageSubtitle(role, orders.length)}
        </p>
      </div>

      <div className="grid grid--orders" id="orders-grid">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} userRole={role} />
        ))}
      </div>
    </div>
  );
}
