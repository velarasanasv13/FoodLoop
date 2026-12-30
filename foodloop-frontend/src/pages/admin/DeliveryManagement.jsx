import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';

export default function DeliveryManagement() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getDeliveries();
        if (active) setDeliveries(Array.isArray(res) ? res : res?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load deliveries.');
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
          <h1>Delivery Management</h1>
          <p>Monitor live food rescues, pickup assignments, and final completion statuses.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}><AlertCircle size={18} /><span>{error}</span></div>}

      {loading ? (
        <LoadingSpinner label="Loading deliveries..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Food Item</th>
                <th>Donor → NGO</th>
                <th>Volunteer</th>
                <th>Updated</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d) => (
                <tr key={d.id}>
                  <td><strong>#{d.id}</strong></td>
                  <td>{d.foodName}<div className="text-muted" style={{ fontSize: '0.78rem' }}>{d.quantity} {d.unit}</div></td>
                  <td>{d.donorName} → {d.ngoName}</td>
                  <td>{d.volunteerName || <span className="text-muted">Unassigned</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(d.updatedAt || d.createdAt)}</td>
                  <td><StatusBadge status={d.status} pulse={['IN_TRANSIT', 'PICKED_UP'].includes(d.status)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
