import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Truck, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { deliveryService } from '../../services/deliveryService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AvailableTasks() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acceptingId, setAcceptingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await deliveryService.getAvailableTasks();
        if (active) setTasks(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load available tasks.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleAccept = async (task) => {
    setAcceptingId(task.id);
    try {
      await deliveryService.updateStatus(task.id, 'ACCEPTED', 'Accepted by volunteer', user);
      addToast('Task accepted! Head to pickup details.', 'success');
      navigate(`/volunteer/deliveries/${task.id}`);
    } catch (err) {
      addToast(err.message || 'Could not accept delivery task.', 'error');
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Available Delivery Tasks</h1>
          <p>Claim open pickup-to-dropoff routes matching your availability.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Finding open delivery tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="All pickups are currently covered"
          description="Check back soon—new approved NGO requests appear here automatically."
        />
      ) : (
        <div className="tasks-grid">
          {tasks.map((task) => (
            <div key={task.id} className="task-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.08rem', color: 'var(--fl-primary-deep)' }}>{task.foodName}</h3>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--fl-primary)' }}>
                    {task.quantity} {task.unit}
                  </span>
                </div>
                <StatusBadge status={task.status} />
              </div>

              <div className="route-stops">
                <div className="route-stop">
                  <div className="route-stop-label">Pickup From</div>
                  <div className="route-stop-title">{task.donorName}</div>
                  <div className="route-stop-addr">{task.pickupLocation}</div>
                </div>
                <div className="route-stop dropoff">
                  <div className="route-stop-label">Drop Off To</div>
                  <div className="route-stop-title">{task.ngoName}</div>
                  <div className="route-stop-addr">{task.dropoffLocation}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/volunteer/deliveries/${task.id}`)}
                >
                  Details
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={acceptingId === task.id}
                  onClick={() => handleAccept(task)}
                >
                  <Check size={15} />
                  {acceptingId === task.id ? 'Accepting...' : 'Accept Task'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
