import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { deliveryService } from '../../services/deliveryService';

const FILTERS = ['ALL', 'ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED'];

export default function MyDeliveries() {
  const navigate = useNavigate();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await deliveryService.getMyDeliveries();
        if (active) setDeliveries(Array.isArray(data) ? data : data?.content || []);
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

  const filtered = deliveries.filter((d) => statusFilter === 'ALL' || d.status === statusFilter);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>My Assigned Deliveries</h1>
          <p>Update pickup progress and view your completed rescue history.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`btn btn-sm ${statusFilter === f ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setStatusFilter(f)}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading assigned deliveries..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No deliveries match this status"
          description="Accept an open pickup task from Available Tasks to get started."
        />
      ) : (
        <div className="tasks-grid">
          {filtered.map((d) => (
            <div key={d.id} className="task-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.08rem', color: 'var(--fl-primary-deep)' }}>{d.foodName}</h3>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--fl-primary)' }}>{d.quantity} {d.unit}</span>
                </div>
                <StatusBadge status={d.status} pulse={['IN_TRANSIT', 'PICKED_UP'].includes(d.status)} />
              </div>

              <div className="route-stops">
                <div className="route-stop">
                  <div className="route-stop-label">Pickup</div>
                  <div className="route-stop-title">{d.donorName}</div>
                  <div className="route-stop-addr">{d.pickupLocation}</div>
                </div>
                <div className="route-stop dropoff">
                  <div className="route-stop-label">Drop-Off</div>
                  <div className="route-stop-title">{d.ngoName}</div>
                  <div className="route-stop-addr">{d.dropoffLocation}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(`/volunteer/deliveries/${d.id}`)}
                >
                  Open Delivery Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
