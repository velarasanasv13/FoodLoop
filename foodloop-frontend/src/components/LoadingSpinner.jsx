import React from 'react';

export default function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className={`spinner-ring ${size === 'sm' ? 'spinner-sm' : ''}`} />
      {label && <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{label}</span>}
    </div>
  );
}
