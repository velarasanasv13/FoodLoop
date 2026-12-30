import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';

export default function VolunteerManagement() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getUsers({ role: 'VOLUNTEER' });
        const list = Array.isArray(res) ? res : res?.content || [];
        if (active) setVolunteers(list.filter((u) => u.role === 'VOLUNTEER'));
      } catch (err) {
        if (active) setError(err.message || 'Unable to load volunteers.');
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
          <h1>Volunteer Management</h1>
          <p>Review active community drivers, preferred service areas, and availability.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}><AlertCircle size={18} /><span>{error}</span></div>}

      {loading ? (
        <LoadingSpinner label="Loading volunteer roster..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Contact</th>
                <th>Availability</th>
                <th>Service Area</th>
                <th>Deliveries</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.fullName}</strong><div className="text-muted" style={{ fontSize: '0.78rem' }}>{v.address}</div></td>
                  <td>{v.phone}<div className="text-muted" style={{ fontSize: '0.78rem' }}>{v.email}</div></td>
                  <td>{v.availability || 'Flexible'}</td>
                  <td>{v.serviceArea || '—'}</td>
                  <td><strong>{v.completedDeliveries ?? 0}</strong></td>
                  <td><StatusBadge status={v.status || 'ACTIVE'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
