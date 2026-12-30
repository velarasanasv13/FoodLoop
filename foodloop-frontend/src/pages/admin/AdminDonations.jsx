import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { formatDateTime, getCategoryLabel } from '../../utils/formatters';

export default function AdminDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getDonations();
        if (active) setDonations(Array.isArray(res) ? res : res?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load donations.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Donation Management</h1>
          <p>Audit every active, reserved, and completed food donation across the platform.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}><AlertCircle size={18} /><span>{error}</span></div>}

      {loading ? (
        <LoadingSpinner label="Loading donations..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Donor</th>
                <th>Quantity</th>
                <th>City</th>
                <th>Safe-Use Deadline</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d.id}>
                  <td><strong>{d.foodName}</strong></td>
                  <td>{getCategoryLabel(d.category)}</td>
                  <td>{d.donorName}</td>
                  <td>{d.availableQuantity ?? d.quantity} / {d.quantity} {d.unit}</td>
                  <td>{d.city}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(d.safeUseDeadline)}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(`/admin/donations/${d.id}`)}>
                      View
                    </button>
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
