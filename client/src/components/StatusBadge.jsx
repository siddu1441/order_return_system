import React from 'react';

const statusConfig = {
  pending: {
    icon: '⏳',
    className: 'status-badge--pending',
    label: 'Pending',
  },
  approved: {
    icon: '✓',
    className: 'status-badge--approved',
    label: 'Approved',
  },
  rejected: {
    icon: '✕',
    className: 'status-badge--rejected',
    label: 'Rejected',
  },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span
      className={`status-badge ${config.className}`}
      id={`status-badge-${status}`}
      aria-label={`Status: ${config.label}`}
    >
      <span className="status-badge__icon" aria-hidden="true">
        {config.icon}
      </span>
      {config.label}
    </span>
  );
}
