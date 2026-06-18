import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';

/**
 * Determine if an order is eligible for a return request.
 * Rules:
 *  – Must have been purchased within the last 30 days.
 *  – Must not already have an active return (pending or approved).
 */
function getReturnEligibility(order) {
  const now = new Date();
  const orderDate = new Date(order.order_date || order.created_at);
  const diffDays = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));

  if (order.return_status === 'pending' || order.return_status === 'approved') {
    return {
      eligible: false,
      reason: `Return already ${order.return_status}`,
    };
  }

  if (order.has_active_return) {
    return { eligible: false, reason: 'Return already requested' };
  }

  if (diffDays > 30) {
    return {
      eligible: false,
      reason: `Return window expired (${diffDays} days ago)`,
    };
  }

  return { eligible: true, reason: null };
}

export default function OrderCard({ order, userRole = 'customer' }) {
  const navigate = useNavigate();
  const isAdmin = userRole === 'admin';
  const { eligible, reason } = getReturnEligibility(order);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    if (amount == null) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const handleRequestReturn = () => {
    if (eligible) {
      navigate(`/orders/${order.id}/return`);
    }
  };

  return (
    <div className="card animate-fade-in" id={`order-card-${order.id}`}>
      <div className="order-card">
        {/* Image */}
        <div className="order-card__image" aria-hidden="true">
          {order.product_image_url ? (
            <img src={order.product_image_url} alt={order.product_name || 'Product'} />
          ) : (
            '📦'
          )}
        </div>

        {/* Body */}
        <div className="order-card__body">
          <h3 className="order-card__name" id={`order-name-${order.id}`}>
            {order.product_name || `Order #${order.id}`}
          </h3>

          <div className="order-card__meta">
            <span className="order-card__meta-item" id={`order-date-${order.id}`}>
              📅 {formatDate(order.order_date || order.created_at)}
            </span>
            <span className="order-card__meta-item">
              🏷️ #{order.id}
            </span>
            {isAdmin && order.user_name && (
              <span className="order-card__meta-item">
                👤 {order.user_name}
              </span>
            )}
            {order.quantity && (
              <span className="order-card__meta-item">
                📊 Qty: {order.quantity}
              </span>
            )}
          </div>

          <div className="order-card__amount" id={`order-amount-${order.id}`}>
            {formatCurrency(order.amount)}
          </div>
        </div>

        {/* Actions */}
        <div className="order-card__actions">
          {isAdmin ? (
            /* Admin sees return status badge instead of action button */
            order.return_status ? (
              <StatusBadge status={order.return_status} />
            ) : (
              <span className="status-badge status-badge--none">No return</span>
            )
          ) : (
            <div className="tooltip-wrapper">
              <button
                className={`btn ${eligible ? 'btn--primary' : 'btn--outline'} btn--sm`}
                disabled={!eligible}
                onClick={handleRequestReturn}
                id={`btn-return-${order.id}`}
                aria-label={
                  eligible
                    ? `Request return for order ${order.id}`
                    : reason
                }
              >
                {eligible ? '↩ Request Return' : '↩ Return'}
              </button>
              {!eligible && <span className="tooltip">{reason}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
