import React, { useEffect, useState } from 'react';
import { Check, X, ShieldCheck, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';

export default function NgoVerification() {
  const { addToast } = useToast();
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getUsers({ role: 'NGO' });
        const list = Array.isArray(res) ? res : res?.content || [];
        if (active) setNgos(list.filter((u) => u.role === 'NGO'));
      } catch (err) {
        if (active) setError(err.message || 'Unable to load NGO applications.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleDecision = async (ngo, approved) => {
    setBusyId(ngo.id);
    try {
      await adminService.verifyNgo(ngo.id, approved);
      setNgos((prev) =>
        prev.map((n) =>
          n.id === ngo.id
            ? { ...n, verified: approved, status: approved ? 'VERIFIED' : 'REJECTED' }
            : n
        )
      );
      addToast(
        `${ngo.organizationName || ngo.fullName} ${approved ? 'verified' : 'rejected'}.`,
        approved ? 'success' : 'info'
      );
    } catch (err) {
      addToast(err.message || 'Verification action failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>NGO Verification</h1>
          <p>Validate registration numbers and contact details before granting request access.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading NGO verification queue..." />
      ) : ngos.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No NGOs found" description="New NGO registrations will appear here for review." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Registration #</th>
                <th>Contact Person</th>
                <th>Address</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {ngos.map((ngo) => (
                <tr key={ngo.id}>
                  <td><strong>{ngo.organizationName || ngo.fullName}</strong><div className="text-muted" style={{ fontSize: '0.78rem' }}>{ngo.email}</div></td>
                  <td><code>{ngo.registrationNumber || 'Pending'}</code></td>
                  <td>{ngo.contactPerson || ngo.fullName}<div className="text-muted" style={{ fontSize: '0.78rem' }}>{ngo.phone}</div></td>
                  <td style={{ maxWidth: 230 }}>{ngo.organizationAddress || '—'}</td>
                  <td><StatusBadge status={ngo.verified ? 'VERIFIED' : ngo.status || 'PENDING_VERIFICATION'} /></td>
                  <td>
                    <div className="table-actions">
                      {!ngo.verified && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busyId === ngo.id}
                          onClick={() => handleDecision(ngo, true)}
                        >
                          <Check size={14} /> Verify
                        </button>
                      )}
                      {ngo.status !== 'REJECTED' && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          disabled={busyId === ngo.id}
                          onClick={() => handleDecision(ngo, false)}
                        >
                          <X size={14} /> Reject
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
