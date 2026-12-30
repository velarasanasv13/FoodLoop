import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, XCircle, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { requestService } from '../../services/requestService';
import { formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['ALL', 'REQUESTED', 'APPROVED', 'REJECTED', 'ASSIGNED', 'DELIVERED', 'CANCELLED'];

export default function NgoRequests() {
  const { addToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await requestService.getMyRequests();
        if (active) setRequests(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to fetch requests.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = requests.filter((r) => statusFilter === 'ALL' || r.status === statusFilter);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await requestService.cancel(cancelTarget.id);
      setRequests((prev) =>
        prev.map((r) => (r.id === cancelTarget.id ? { ...r, status: 'CANCELLED' } : r))
      );
      addToast('Request cancelled.', 'info');
      setCancelTarget(null);
    } catch (err) {
      addToast(err.message || 'Could not cancel request.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>My Food Requests</h1>
          <p>Monitor approval decisions and track volunteer deliveries.</p>
        </div>
        <Link to="/ngo/browse-donations" className="btn btn-primary">
          <Search size={16} /> Browse Donations
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--fl-text-muted)' }}>Filter by status:</span>
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your requests..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No requests in this view"
          description="Browse available surplus donations to submit your next food request."
          action={
            <Link to="/ngo/browse-donations" className="btn btn-primary btn-sm">Find Donations</Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Donation</th>
                <th>Donor</th>
                <th>Quantity</th>
                <th>Message</th>
                <th>Requested On</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.donationName}</strong></td>
                  <td>{r.donorName}</td>
                  <td>{r.requestedQuantity} {r.unit}</td>
                  <td style={{ maxWidth: 240, color: 'var(--fl-text-muted)' }}>{r.message || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.createdAt)}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    {['REQUESTED', 'APPROVED'].includes(r.status) ? (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setCancelTarget(r)}
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    ) : (
                      <span className="text-muted" style={{ fontSize: '0.82rem' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Request?"
        message={`Cancel your request for ${cancelTarget?.requestedQuantity} ${cancelTarget?.unit} of "${cancelTarget?.donationName}"?`}
        confirmLabel="Cancel Request"
        variant="danger"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
