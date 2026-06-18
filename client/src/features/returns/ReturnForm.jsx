import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchOrderById } from '../orders/ordersSlice';
import { createReturn } from './returnsSlice';
import { useToast } from '../../components/Toast';

const CONDITIONS = [
  { value: 'unopened', label: 'Unopened', icon: '📦', description: 'Sealed, never opened' },
  { value: 'like_new', label: 'Like New', icon: '✨', description: 'Opened but unused' },
  { value: 'damaged', label: 'Damaged', icon: '💔', description: 'Received damaged' },
  { value: 'defective', label: 'Defective', icon: '⚙️', description: 'Does not work properly' },
];

const MIN_REASON_LENGTH = 20;

export default function ReturnForm() {
  const { id: orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { selectedOrder, status: orderStatus } = useSelector(
    (state) => state.orders,
  );
  const { status: returnStatus } = useSelector((state) => state.returns);

  const [reason, setReason] = useState('');
  const [condition, setCondition] = useState('');
  const [touched, setTouched] = useState({ reason: false, condition: false });

  useEffect(() => {
    dispatch(fetchOrderById(orderId));
  }, [dispatch, orderId]);

  // ── Validation ─────────────────────────────────────────────
  const errors = {};
  if (touched.reason && reason.trim().length < MIN_REASON_LENGTH) {
    errors.reason = `Reason must be at least ${MIN_REASON_LENGTH} characters (${reason.trim().length}/${MIN_REASON_LENGTH})`;
  }
  if (touched.condition && !condition) {
    errors.condition = 'Please select item condition';
  }

  const isValid =
    reason.trim().length >= MIN_REASON_LENGTH && condition.length > 0;

  const isSubmitting = returnStatus === 'loading';

  // ── Submit ─────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ reason: true, condition: true });
    if (!isValid) return;

    try {
      await dispatch(
        createReturn({
          order_id: parseInt(orderId, 10),
          reason: reason.trim(),
          condition,
        }),
      ).unwrap();
      toast.success('Your return request has been submitted successfully.');
      navigate('/returns');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to submit return request.');
    }
  };

  // ── Helpers ────────────────────────────────────────────────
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

  const getCharCountClass = () => {
    const len = reason.trim().length;
    if (len >= MIN_REASON_LENGTH) return 'form-char-count--valid';
    if (len >= MIN_REASON_LENGTH * 0.6) return 'form-char-count--warning';
    return '';
  };

  // ── Loading Order ──────────────────────────────────────────
  if (orderStatus === 'loading') {
    return (
      <div id="return-form-page" style={{ maxWidth: 600 }}>
        <div className="page-header">
          <h1 className="page-header__title">Request a Return</h1>
        </div>
        <div className="card">
          <div className="skeleton skeleton--card" />
        </div>
      </div>
    );
  }

  return (
    <div id="return-form-page" style={{ maxWidth: 600 }}>
      <div className="page-header">
        <h1 className="page-header__title">Request a Return</h1>
        <p className="page-header__subtitle">
          Fill in the details below to submit your return request.
        </p>
      </div>

      <div className="card animate-fade-in">
        {/* Order summary */}
        {selectedOrder && (
          <div className="return-form__order-summary" id="return-order-summary">
            <div className="return-form__order-image">
              {selectedOrder.product_image_url ? (
                <img
                  src={selectedOrder.product_image_url}
                  alt={selectedOrder.product_name || 'Product'}
                />
              ) : (
                '📦'
              )}
            </div>
            <div className="return-form__order-details">
              <div className="return-form__order-name">
                {selectedOrder.product_name || `Order #${selectedOrder.id}`}
              </div>
              <div className="return-form__order-meta">
                Ordered {formatDate(selectedOrder.order_date)} ·{' '}
                {formatCurrency(selectedOrder.amount)}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate id="return-form">
          {/* Reason */}
          <div className="form-group">
            <label className="form-label" htmlFor="return-reason">
              Reason for Return
              <span className="form-label__required">*</span>
            </label>
            <textarea
              id="return-reason"
              className={`form-textarea ${errors.reason ? 'form-textarea--error' : ''}`}
              placeholder="Please describe why you'd like to return this item (minimum 20 characters)…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, reason: true }))}
              disabled={isSubmitting}
              rows={4}
              aria-invalid={!!errors.reason}
              aria-describedby="reason-error reason-hint"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              {errors.reason ? (
                <span className="form-error" id="reason-error" role="alert">
                  ⚠ {errors.reason}
                </span>
              ) : (
                <span className="form-hint" id="reason-hint">
                  Minimum {MIN_REASON_LENGTH} characters required
                </span>
              )}
              <span className={`form-char-count ${getCharCountClass()}`}>
                {reason.trim().length}/{MIN_REASON_LENGTH}
              </span>
            </div>
          </div>

          {/* Condition */}
          <div className="form-group">
            <label className="form-label">
              Item Condition
              <span className="form-label__required">*</span>
            </label>
            <div className="radio-group" role="radiogroup" aria-label="Item condition">
              {CONDITIONS.map((c) => (
                <div className="radio-option" key={c.value}>
                  <input
                    type="radio"
                    id={`condition-${c.value}`}
                    name="condition"
                    value={c.value}
                    checked={condition === c.value}
                    onChange={(e) => {
                      setCondition(e.target.value);
                      setTouched((t) => ({ ...t, condition: true }));
                    }}
                    disabled={isSubmitting}
                  />
                  <label
                    htmlFor={`condition-${c.value}`}
                    className="radio-option__label"
                  >
                    <span className="radio-option__icon" aria-hidden="true">
                      {c.icon}
                    </span>
                    <span>
                      <strong>{c.label}</strong>
                      <br />
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {c.description}
                      </span>
                    </span>
                  </label>
                </div>
              ))}
            </div>
            {errors.condition && (
              <span className="form-error" role="alert" id="condition-error">
                ⚠ {errors.condition}
              </span>
            )}
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => navigate('/orders')}
              id="btn-cancel-return"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`btn btn--primary btn--full ${isSubmitting ? 'btn--loading' : ''}`}
              disabled={!isValid || isSubmitting}
              id="btn-submit-return"
            >
              {isSubmitting ? 'Submitting…' : 'Submit Return Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
