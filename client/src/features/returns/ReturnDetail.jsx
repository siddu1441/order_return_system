import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReturnById, updateReturnStatus, clearSelectedReturn } from './returnsSlice';
import { useToast } from '../../components/Toast';
import StatusBadge from '../../components/StatusBadge';

export default function ReturnDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { selectedReturn, status, error } = useSelector((state) => state.returns);
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const [adminNotes, setAdminNotes] = useState('');
  const [actionStatus, setActionStatus] = useState(null); // 'approved' | 'rejected'

  useEffect(() => {
    dispatch(fetchReturnById(id));
    return () => {
      dispatch(clearSelectedReturn());
    };
  }, [dispatch, id]);

  const handleAdminAction = async (newStatus) => {
    setActionStatus(newStatus);
    try {
      await dispatch(
        updateReturnStatus({
          id: parseInt(id, 10),
          status: newStatus,
          admin_notes: adminNotes.trim(),
        }),
      ).unwrap();
      toast.success(`Return #${id} has been ${newStatus}.`);
      setAdminNotes('');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : `Failed to ${newStatus} return.`);
    } finally {
      setActionStatus(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    if (amount == null) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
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

  // ── Loading ────────────────────────────────────────────────
  if (status === 'loading' && !selectedReturn) {
    return (
      <div className="return-detail" id="return-detail-page">
        <div className="page-header">
          <h1 className="page-header__title">Return Details</h1>
        </div>
        <div className="card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--text" style={{ width: '60%' }} />
            <div className="skeleton skeleton--text" style={{ width: '80%' }} />
            <div className="skeleton skeleton--text" style={{ width: '40%' }} />
            <div className="skeleton skeleton--card" style={{ height: 80 }} />
          </div>
        </div>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────
  if (status === 'failed') {
    return (
      <div className="return-detail" id="return-detail-page">
        <div className="page-header">
          <h1 className="page-header__title">Return Details</h1>
        </div>
        <div className="empty-state">
          <div className="empty-state__icon">⚠️</div>
          <h2 className="empty-state__title">Could not load return</h2>
          <p className="empty-state__description">{error}</p>
          <button
            className="btn btn--primary"
            onClick={() => dispatch(fetchReturnById(id))}
            id="btn-retry-return-detail"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!selectedReturn) return null;

  const ret = selectedReturn;

  // Build timeline
  const timelineItems = [
    {
      title: 'Return Requested',
      date: ret.created_at,
      dotClass: 'timeline__dot--active',
    },
  ];

  if (ret.status === 'approved') {
    timelineItems.push({
      title: 'Approved by Admin',
      date: ret.updated_at,
      dotClass: 'timeline__dot--success',
    });
  } else if (ret.status === 'rejected') {
    timelineItems.push({
      title: 'Rejected by Admin',
      date: ret.updated_at,
      dotClass: 'timeline__dot--danger',
    });
  } else {
    timelineItems.push({
      title: 'Awaiting Review',
      date: null,
      dotClass: 'timeline__dot--warning',
    });
  }

  return (
    <div className="return-detail animate-fade-in" id="return-detail-page">
      {/* Back */}
      <button
        className="btn btn--ghost btn--sm mb-6"
        onClick={() => navigate('/returns')}
        id="btn-back-to-returns"
      >
        ← Back to Returns
      </button>

      {/* Header */}
      <div className="return-detail__header">
        <div>
          <span className="return-detail__id" id="return-detail-id">
            Return #{ret.id}
          </span>
          <h1 className="page-header__title" style={{ marginTop: 4 }}>
            {ret.product_name || ret.order?.product_name || `Order #${ret.order_id}`}
          </h1>
        </div>
        <StatusBadge status={ret.status} />
      </div>

      {/* Info Grid */}
      <div className="card mb-6">
        <div className="return-detail__section">
          <h2 className="return-detail__section-title">Order Information</h2>
          <div className="return-detail__info-grid">
            <div className="return-detail__info-item">
              <span className="return-detail__info-label">Order ID</span>
              <span className="return-detail__info-value" id="return-detail-order-id">
                #{ret.order_id}
              </span>
            </div>
            <div className="return-detail__info-item">
              <span className="return-detail__info-label">Amount</span>
              <span className="return-detail__info-value">
                {formatCurrency(ret.order_amount)}
              </span>
            </div>
            <div className="return-detail__info-item">
              <span className="return-detail__info-label">Condition</span>
              <span className="return-detail__info-value" id="return-detail-condition">
                {conditionIcons[ret.condition] || ''} {conditionLabels[ret.condition] || ret.condition}
              </span>
            </div>
            <div className="return-detail__info-item">
              <span className="return-detail__info-label">Requested</span>
              <span className="return-detail__info-value">
                {formatDate(ret.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reason */}
      <div className="card mb-6">
        <div className="return-detail__section" style={{ marginBottom: 0 }}>
          <h2 className="return-detail__section-title">Reason for Return</h2>
          <div className="return-detail__reason" id="return-detail-reason">
            {ret.reason}
          </div>
        </div>
      </div>

      {/* Admin notes (if any) */}
      {ret.admin_notes && (
        <div className="card mb-6">
          <div className="return-detail__section" style={{ marginBottom: 0 }}>
            <h2 className="return-detail__section-title">Admin Notes</h2>
            <div className="return-detail__admin-notes" id="return-detail-admin-notes">
              {ret.admin_notes}
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="card mb-6">
        <div className="return-detail__section" style={{ marginBottom: 0 }}>
          <h2 className="return-detail__section-title">Status Timeline</h2>
          <div className="timeline" id="return-timeline">
            {timelineItems.map((item, index) => (
              <div className="timeline__item" key={index}>
                <div className="timeline__marker">
                  <div className={`timeline__dot ${item.dotClass}`} />
                  {index < timelineItems.length - 1 && (
                    <div className="timeline__line" />
                  )}
                </div>
                <div className="timeline__content">
                  <div className="timeline__title">{item.title}</div>
                  <div className="timeline__date">
                    {item.date ? formatDate(item.date) : 'Pending…'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Panel */}
      {isAdmin && ret.status === 'pending' && (
        <div className="admin-panel" id="admin-action-panel">
          <div className="admin-panel__header">
            <div className="admin-panel__header-icon" aria-hidden="true">🛡️</div>
            <h2 className="admin-panel__title">Admin Review</h2>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-notes">
              Notes (optional)
            </label>
            <textarea
              id="admin-notes"
              className="form-textarea"
              placeholder="Add any notes for the customer…"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="admin-panel__actions">
            <button
              className={`btn btn--success ${actionStatus === 'approved' ? 'btn--loading' : ''}`}
              onClick={() => handleAdminAction('approved')}
              disabled={!!actionStatus}
              id="btn-approve-return"
            >
              ✓ Approve Return
            </button>
            <button
              className={`btn btn--danger ${actionStatus === 'rejected' ? 'btn--loading' : ''}`}
              onClick={() => handleAdminAction('rejected')}
              disabled={!!actionStatus}
              id="btn-reject-return"
            >
              ✕ Reject Return
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
