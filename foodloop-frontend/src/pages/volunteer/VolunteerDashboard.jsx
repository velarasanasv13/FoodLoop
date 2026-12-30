import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  AlertCircle,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { deliveryService } from '../../services/deliveryService';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await deliveryService.getMyDeliveries();
        if (active) setDeliveries(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load volunteer dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const availableTasks = deliveries.filter((d) => !d.volunteerId && d.status === 'ASSIGNED');
  const assigned = deliveries.filter((d) => d.volunteerId && !['DELIVERED', 'FAILED'].includes(d.status));
  const pendingPickups = assigned.filter((d) => ['ASSIGNED', 'ACCEPTED'].includes(d.status));
  const completed = deliveries.filter((d) => d.status === 'DELIVERED');

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Hello, {user?.fullName || 'Volunteer'}</h1>
          <p>Pick up surplus food tasks and deliver meals safely across your neighborhood.</p>
        </div>
        <Link to="/volunteer/available-tasks" className="btn btn-primary btn-lg">
          <Package size={18} /> View Available Tasks
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your deliveries..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Available Delivery Tasks" value={availableTasks.length} trend="Open to claim" icon={Package} />
            <StatCard label="Assigned Deliveries" value={assigned.length} trend="Currently active" icon={Truck} tone="blue" />
            <StatCard label="Pending Pickups" value={pendingPickups.length} trend="Awaiting collection" icon={Clock} tone="amber" />
            <StatCard label="Completed Deliveries" value={completed.length} trend="Lives impacted" icon={CheckCircle2} />
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h3>Recent Delivery History</h3>
                <p>Click any task to inspect route stops and update status</p>
              </div>
              <Link to="/volunteer/my-deliveries" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Pickup From</th>
                    <th>Deliver To</th>
                    <th>Updated</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.slice(0, 5).map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.foodName}</strong><div className="text-muted" style={{ fontSize: '0.78rem' }}>{d.quantity} {d.unit}</div></td>
                      <td>{d.donorName}</td>
                      <td>{d.ngoName}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(d.updatedAt || d.createdAt)}</td>
                      <td><StatusBadge status={d.status} pulse={['IN_TRANSIT', 'PICKED_UP'].includes(d.status)} /></td>
                      <td>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(`/volunteer/deliveries/${d.id}`)}>
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                  {deliveries.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--fl-text-soft)' }}>No delivery records yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
