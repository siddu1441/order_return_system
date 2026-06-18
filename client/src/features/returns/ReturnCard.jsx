import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';

export default function ReturnCard({ returnItem }) {
  const navigate = useNavigate();

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const conditionIcons = {
    unopened: '📦',
    like_new: '✨',
    damaged: '💔',
    defective: '⚙️',
  };

  const conditionLabels = {
    unopened: 'Unopened',
    like_new: 'Like New',
    damaged: 'Damaged',
    defective: 'Defective',
  };

  return (
    <div
      className="card card--clickable animate-fade-in"
      onClick={() => navigate(`/returns/${returnItem.id}`)}
      id={`return-card-${returnItem.id}`}
      role="button"
      tabIndex={0}
      aria-label={`View return #${returnItem.id}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/returns/${returnItem.id}`);
        }
      }}
    >
      <div className="return-card">
        {/* Header */}
        <div className="return-card__header">
          <div>
            <span className="return-card__order-id">
              Return #{returnItem.id}
            </span>
            <h3 className="return-card__product">
              {returnItem.product_name ||
                returnItem.order?.product_name ||
                `Order #${returnItem.order_id}`}
            </h3>
          </div>
          <StatusBadge status={returnItem.status} />
        </div>

        {/* Reason preview */}
        <p className="return-card__reason">{returnItem.reason}</p>

        {/* Footer */}
        <div className="return-card__footer">
          <span className="return-card__condition">
            <span aria-hidden="true">
              {conditionIcons[returnItem.condition] || '📋'}
            </span>
            {conditionLabels[returnItem.condition] || returnItem.condition}
          </span>
          <span>{formatDate(returnItem.created_at)}</span>
        </div>
      </div>
    </div>
  );
}
