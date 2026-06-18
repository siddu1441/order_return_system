import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchReturns, updateReturnStatus } from './returnsSlice';
import { useToast } from '../../components/Toast';
import ReturnCard from './ReturnCard';
import StatusBadge from '../../components/StatusBadge';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected'];

function SkeletonCard() {
  return (
    <div className="card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="skeleton skeleton--text" style={{ width: '30%' }} />
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--text" style={{ width: '80%' }} />
        <div className="skeleton skeleton--text" style={{ width: '50%' }} />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <td key={i}>
          <div className="skeleton skeleton--text" style={{ width: `${40 + i * 8}%` }} />
        </td>
      ))}
    </tr>
  );
}

export default function ReturnList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { items: returns, status, error } = useSelector((state) => state.returns);
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin';

  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchReturns());
  }, [dispatch]);

  const filteredReturns =
    filter === 'all'
      ? returns
      : returns.filter((r) => r.status === filter);

  const handleQuickAction = async (e, returnId, newStatus) => {
    e.stopPropagation();
    try {
      await dispatch(
        updateReturnStatus({
          id: returnId,
          status: newStatus,
          admin_notes: `Quick ${newStatus} by admin.`,
        }),
      ).unwrap();
      toast.success(`Return #${returnId} has been ${newStatus}.`);
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Action failed.');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // ── Loading ────────────────────────────────────────────────
  if (status === 'loading' && returns.length === 0) {
    return (
      <div id="return-list-page">
        <div className="page-header">
          <h1 className="page-header__title">
            {isAdmin ? 'All Return Requests' : 'My Returns'}
          </h1>
          <p className="page-header__subtitle">Loading…</p>
        </div>
        {isAdmin ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th><th>Product</th><th>Reason</th><th>Condition</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3].map((i) => <SkeletonRow key={i} />)}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid--returns">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        )}
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────
  if (status === 'failed') {
    return (
      <div id="return-list-page">
        <div className="page-header">
          <h1 className="page-header__title">
            {isAdmin ? 'All Return Requests' : 'My Returns'}
          </h1>
        </div>
        <div className="empty-state">
          <div className="empty-state__icon">⚠️</div>
          <h2 className="empty-state__title">Something went wrong</h2>
          <p className="empty-state__description">{error}</p>
          <button
            className="btn btn--primary"
            onClick={() => dispatch(fetchReturns())}
            id="btn-retry-returns"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── Empty ──────────────────────────────────────────────────
  if (returns.length === 0) {
    return (
      <div id="return-list-page">
        <div className="page-header">
          <h1 className="page-header__title">
            {isAdmin ? 'All Return Requests' : 'My Returns'}
          </h1>
        </div>
        <div className="empty-state">
          <div className="empty-state__icon">🔄</div>
          <h2 className="empty-state__title">
            {isAdmin ? 'No return requests yet' : 'No returns yet'}
          </h2>
          <p className="empty-state__description">
            {isAdmin
              ? 'Return requests from customers will appear here for review.'
              : 'When you request a return for an order, it will show up here.'}
          </p>
          {!isAdmin && (
            <button
              className="btn btn--primary"
              onClick={() => navigate('/orders')}
              id="btn-go-to-orders"
            >
              Browse Orders
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Admin Table View ───────────────────────────────────────
  if (isAdmin) {
    return (
      <div id="return-list-page">
        <div className="page-header">
          <h1 className="page-header__title">All Return Requests</h1>
          <p className="page-header__subtitle">
            {returns.length} total request{returns.length !== 1 ? 's' : ''} ·
            {returns.filter((r) => r.status === 'pending').length} pending review
          </p>
        </div>

        {/* Filter tabs */}
        <div className="filter-tabs" role="tablist" aria-label="Filter returns by status" id="filter-tabs">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter(f)}
              role="tab"
              aria-selected={filter === f}
              id={`filter-tab-${f}`}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              {f !== 'all' && (
                <span style={{ marginLeft: 6, opacity: 0.6 }}>
                  ({returns.filter((r) => r.status === f).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {filteredReturns.length === 0 ? (
          <div className="empty-state" style={{ padding: 'var(--space-10)' }}>
            <div className="empty-state__icon">🔍</div>
            <h2 className="empty-state__title">No {filter} returns</h2>
            <p className="empty-state__description">
              There are no return requests with status "{filter}".
            </p>
          </div>
        ) : (
          <div className="table-container animate-fade-in">
            <table className="table" id="admin-returns-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReturns.map((r) => (
                  <tr
                    key={r.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/returns/${r.id}`)}
                    id={`admin-return-row-${r.id}`}
                  >
                    <td>
                      <span style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>
                        #{r.id}
                      </span>
                    </td>
                    <td>
                      <strong>
                        {r.product_name || r.order?.product_name || `Order #${r.order_id}`}
                      </strong>
                    </td>
                    <td>{r.user_name || r.user?.name || '—'}</td>
                    <td>{r.condition}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{formatDate(r.created_at)}</td>
                    <td>
                      <div className="table__actions">
                        {r.status === 'pending' && (
                          <>
                            <button
                              className="btn btn--success btn--sm"
                              onClick={(e) => handleQuickAction(e, r.id, 'approved')}
                              id={`btn-approve-${r.id}`}
                              aria-label={`Approve return #${r.id}`}
                            >
                              ✓ Approve
                            </button>
                            <button
                              className="btn btn--danger btn--sm"
                              onClick={(e) => handleQuickAction(e, r.id, 'rejected')}
                              id={`btn-reject-${r.id}`}
                              aria-label={`Reject return #${r.id}`}
                            >
                              ✕ Reject
                            </button>
                          </>
                        )}
                        {r.status !== 'pending' && (
                          <button
                            className="btn btn--outline btn--sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/returns/${r.id}`);
                            }}
                            id={`btn-view-${r.id}`}
                          >
                            View
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ── Customer Card View ─────────────────────────────────────
  return (
    <div id="return-list-page">
      <div className="page-header">
        <h1 className="page-header__title">My Returns</h1>
        <p className="page-header__subtitle">
          {returns.length} return request{returns.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid grid--returns" id="returns-grid">
        {returns.map((r) => (
          <ReturnCard key={r.id} returnItem={r} />
        ))}
      </div>
    </div>
  );
}
