import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  Phone,
  Truck,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { deliveryService } from '../../services/deliveryService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

const STEP_ORDER = ['ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'];

export default function DeliveryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await deliveryService.getById(id);
        if (active) setDelivery(data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load delivery details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const updateStatus = async (nextStatus) => {
    setUpdating(true);
    try {
      const updated = await deliveryService.updateStatus(delivery.id, nextStatus, '', user);
      setDelivery(updated || { ...delivery, status: nextStatus, updatedAt: new Date().toISOString() });
      addToast(`Delivery marked as ${nextStatus.replace('_', ' ')}.`, 'success');
    } catch (err) {
      addToast(err.message || 'Status update failed.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading delivery route..." />;

  if (error || !delivery) {
    return (
      <div className="panel">
        <div className="alert alert-error"><AlertCircle size={18} /><span>{error || 'Delivery not found.'}</span></div>
        <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const currentIdx = STEP_ORDER.indexOf(delivery.status);

  return (
    <div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '0.8rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="panel" style={{ marginBottom: '1.35rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.5rem' }}>Delivery #{delivery.id}</span>
            <h1 style={{ fontFamily: 'var(--fl-font-display)', fontSize: '1.85rem', marginBottom: '0.25rem' }}>
              {delivery.foodName}
            </h1>
            <p className="text-muted">Quantity: <strong>{delivery.quantity} {delivery.unit}</strong> · Updated {formatDateTime(delivery.updatedAt)}</p>
          </div>
          <StatusBadge status={delivery.status} pulse={['IN_TRANSIT', 'PICKED_UP'].includes(delivery.status)} />
        </div>

        {/* Animated Progress Stepper */}
        <div className="delivery-stepper" aria-label="Delivery progress">
          {STEP_ORDER.map((step, idx) => {
            const stateClass =
              delivery.status === 'FAILED'
                ? ''
                : idx < currentIdx || delivery.status === 'DELIVERED'
                  ? 'done'
                  : idx === currentIdx
                    ? 'current'
                    : '';
            return (
              <div key={step} className={`stepper-node ${stateClass}`}>
                <div className="stepper-circle">
                  {idx < currentIdx || delivery.status === 'DELIVERED' ? (
                    <CheckCircle2 size={20} />
                  ) : idx === 3 ? (
                    <Truck size={18} />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span className="stepper-label">{step.replace('_', ' ')}</span>
              </div>
            );
          })}
        </div>

        {delivery.status === 'FAILED' && (
          <div className="alert alert-error" style={{ marginTop: '0.75rem' }}>
            <XCircle size={18} />
            <span>This delivery was marked as <strong>FAILED</strong>. Please notify the coordinator.</span>
          </div>
        )}
      </div>

      <div className="dashboard-grid-equal">
        <div className="panel">
          <h3 style={{ marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={18} color="#2563eb" /> Pickup Information
          </h3>
          <div className="info-kv" style={{ marginBottom: '0.75rem' }}>
            <div className="info-kv-label">Donor</div>
            <div className="info-kv-value">{delivery.donorName}</div>
          </div>
          <div className="info-kv" style={{ marginBottom: '0.75rem' }}>
            <div className="info-kv-label">Pickup Address</div>
            <div className="info-kv-value" style={{ display: 'flex', gap: '0.4rem' }}>
              <MapPin size={16} color="#2563eb" style={{ flexShrink: 0, marginTop: 2 }} />
              {delivery.pickupLocation}
            </div>
          </div>
          <div className="info-kv">
            <div className="info-kv-label">Pickup Contact</div>
            <div className="info-kv-value" style={{ display: 'flex', gap: '0.4rem' }}>
              <Phone size={15} color="#2563eb" style={{ flexShrink: 0, marginTop: 3 }} />
              {delivery.pickupContact}
            </div>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Truck size={18} color="#d97706" /> Drop-off Information
          </h3>
          <div className="info-kv" style={{ marginBottom: '0.75rem' }}>
            <div className="info-kv-label">Verified NGO</div>
            <div className="info-kv-value">{delivery.ngoName}</div>
          </div>
          <div className="info-kv" style={{ marginBottom: '0.75rem' }}>
            <div className="info-kv-label">Drop-off Address</div>
            <div className="info-kv-value" style={{ display: 'flex', gap: '0.4rem' }}>
              <MapPin size={16} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
              {delivery.dropoffLocation}
            </div>
          </div>
          <div className="info-kv">
            <div className="info-kv-label">Drop-off Contact</div>
            <div className="info-kv-value" style={{ display: 'flex', gap: '0.4rem' }}>
              <Phone size={15} color="#d97706" style={{ flexShrink: 0, marginTop: 3 }} />
              {delivery.dropoffContact}
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: '0.4rem' }}>Update Delivery Status</h3>
        <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
          {delivery.specialInstructions || 'Follow safe food handling protocols during transport.'}
        </p>

        <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
          {delivery.status === 'ASSIGNED' && (
            <button type="button" className="btn btn-primary" disabled={updating} onClick={() => updateStatus('ACCEPTED')}>
              Mark as ACCEPTED
            </button>
          )}
          {delivery.status === 'ACCEPTED' && (
            <button type="button" className="btn btn-primary" disabled={updating} onClick={() => updateStatus('PICKED_UP')}>
              Mark as PICKED UP
            </button>
          )}
          {delivery.status === 'PICKED_UP' && (
            <button type="button" className="btn btn-primary" disabled={updating} onClick={() => updateStatus('IN_TRANSIT')}>
              Mark as IN TRANSIT
            </button>
          )}
          {delivery.status === 'IN_TRANSIT' && (
            <button type="button" className="btn btn-primary" disabled={updating} onClick={() => updateStatus('DELIVERED')}>
              Mark as DELIVERED
            </button>
          )}
          {!['DELIVERED', 'FAILED'].includes(delivery.status) && (
            <button type="button" className="btn btn-danger-outline" disabled={updating} onClick={() => updateStatus('FAILED')}>
              Report FAILED
            </button>
          )}
          {delivery.status === 'DELIVERED' && (
            <span className="status-badge badge-success" style={{ fontSize: '0.86rem', padding: '0.5rem 1rem' }}>
              Delivery completed successfully
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
