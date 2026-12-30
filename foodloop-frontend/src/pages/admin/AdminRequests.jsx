import React, { useEffect, useState } from 'react';
import { Check, X, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { requestService } from '../../services/requestService';
import { formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function AdminRequests() {
  const { addToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getRequests();
        if (active) setRequests(Array.isArray(res) ? res : res?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load requests.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const act = async (id, action) => {
    setBusyId(id);
    try {
      if (action === 'approve') {
        await requestService.approve(id);
        setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'APPROVED' } : r)));
        addToast('Request approved.', 'success');
      } else {
        await requestService.reject(id);
        setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'REJECTED' } : r)));
        addToast('Request rejected.', 'info');
      }
    } catch (err) {
      addToast(err.message || 'Action failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Request Management</h1>
          <p>Oversee NGO food requests and assist donors with approvals when needed.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}><AlertCircle size={18} /><span>{error}</span></div>}

      {loading ? (
        <LoadingSpinner label="Loading requests..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Donation</th>
                <th>NGO</th>
                <th>Donor</th>
                <th>Qty</th>
                <th>Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.donationName}</strong></td>
                  <td>{r.ngoName}</td>
                  <td>{r.donorName}</td>
                  <td>{r.requestedQuantity} {r.unit}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.createdAt)}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    {r.status === 'REQUESTED' ? (
                      <div className="table-actions">
                        <button type="button" className="btn btn-primary btn-sm" disabled={busyId === r.id} onClick={() => act(r.id, 'approve')}>
                          <Check size={14} /> Approve
                        </button>
                        <button type="button" className="btn btn-danger-outline btn-sm" disabled={busyId === r.id} onClick={() => act(r.id, 'reject')}>
                          <X size={14} /> Reject
                        </button>
                      </div>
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
    </div>
  );
}
