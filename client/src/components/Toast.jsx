import React, { createContext, useCallback, useContext, useState, useRef } from 'react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const removeToast = useCallback((id) => {
    // Mark as exiting first for the animation
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
    );
    // Then remove after animation duration
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
  }, []);

  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = ++toastIdCounter;
      const toast = { id, type, title, message, exiting: false };
      setToasts((prev) => [...prev, toast]);
      timersRef.current[id] = setTimeout(() => removeToast(id), duration);
      return id;
    },
    [removeToast],
  );

  const success = useCallback(
    (message, title = 'Success') => addToast({ type: 'success', title, message }),
    [addToast],
  );

  const error = useCallback(
    (message, title = 'Error') => addToast({ type: 'error', title, message }),
    [addToast],
  );

  const info = useCallback(
    (message, title = 'Info') => addToast({ type: 'info', title, message }),
    [addToast],
  );

  const iconMap = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  };

  const titleMap = {
    success: 'Success',
    error: 'Error',
    info: 'Info',
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, info }}>
      {children}

      {/* Toast container */}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast toast--${toast.type} ${toast.exiting ? 'toast--exiting' : ''}`}
            role="alert"
            id={`toast-${toast.id}`}
          >
            <span className="toast__icon">{iconMap[toast.type]}</span>
            <div className="toast__body">
              <div className="toast__title">{toast.title || titleMap[toast.type]}</div>
              {toast.message && (
                <div className="toast__message">{toast.message}</div>
              )}
            </div>
            <button
              className="toast__close"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
              id={`toast-close-${toast.id}`}
            >
              ✕
            </button>
            <div className="toast__progress" />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
