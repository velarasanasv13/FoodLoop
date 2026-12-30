import React from 'react';

const STATUS_MAP = {
  AVAILABLE: { cls: 'badge-success', label: 'Available' },
  RESERVED: { cls: 'badge-warning', label: 'Reserved' },
  COMPLETED: { cls: 'badge-info', label: 'Completed' },
  EXPIRED: { cls: 'badge-danger', label: 'Expired' },

  REQUESTED: { cls: 'badge-warning', label: 'Requested' },
  APPROVED: { cls: 'badge-success', label: 'Approved' },
  REJECTED: { cls: 'badge-danger', label: 'Rejected' },
  CANCELLED: { cls: 'badge-neutral', label: 'Cancelled' },

  ASSIGNED: { cls: 'badge-purple', label: 'Assigned' },
  ACCEPTED: { cls: 'badge-info', label: 'Accepted' },
  PICKED_UP: { cls: 'badge-warning', label: 'Picked Up' },
  IN_TRANSIT: { cls: 'badge-info', label: 'In Transit' },
  DELIVERED: { cls: 'badge-success', label: 'Delivered' },
  FAILED: { cls: 'badge-danger', label: 'Failed' },

  ACTIVE: { cls: 'badge-success', label: 'Active' },
  VERIFIED: { cls: 'badge-success', label: 'Verified' },
  PENDING_VERIFICATION: { cls: 'badge-warning', label: 'Pending Review' },
};

export default function StatusBadge({ status, pulse = false }) {
  const key = String(status || 'UNKNOWN').toUpperCase();
  const cfg = STATUS_MAP[key] || { cls: 'badge-neutral', label: key.replace(/_/g, ' ') };
  return (
    <span className={`status-badge ${cfg.cls} ${pulse ? 'badge-pulse' : ''}`}>
      {cfg.label}
    </span>
  );
}
