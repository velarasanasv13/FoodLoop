import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Edit3,
  Send,
  Trash2,
  X,
  AlertCircle,
  Info,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { donationService } from '../../services/donationService';
import { requestService } from '../../services/requestService';
import { resolveImageUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  formatDateTime,
  formatRelativeDeadline,
  getCategoryFallbackImage,
  getCategoryLabel,
} from '../../utils/formatters';

export default function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role, user } = useAuth();
  const { addToast } = useToast();

  const [donation, setDonation] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // NGO Request Form
  const [reqQty, setReqQty] = useState('');
  const [reqMsg, setReqMsg] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Donor Actions
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionBusy, setActionBusy] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const d = await donationService.getById(id);
        if (!active) return;
        if (!d) {
          setError('Donation not found.');
        } else {
          setDonation(d);
          if (role === 'DONOR' || role === 'ADMIN') {
            const reqs = await requestService.getForDonation(id).catch(() => []);
            if (active) setRequests(Array.isArray(reqs) ? reqs : []);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load donation details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, role]);

  const handleNgoRequest = async (e) => {
    e.preventDefault();
    const maxQty = donation.availableQuantity ?? donation.quantity;
    if (!reqQty || Number(reqQty) <= 0 || Number(reqQty) > maxQty) {
      addToast(`Please enter a quantity between 1 and ${maxQty} ${donation.unit}.`, 'error');
      return;
    }
    setReqSubmitting(true);
    try {
      await requestService.create(
        {
          donationId: donation.id,
          requestedQuantity: Number(reqQty),
          message: reqMsg.trim(),
        },
        user
      );
      addToast('Food request submitted! Track status under My Requests.', 'success');
      navigate('/ngo/requests');
    } catch (err) {
      addToast(err.message || 'Could not submit request.', 'error');
    } finally {
      setReqSubmitting(false);
    }
  };

  const handleRequestAction = async (reqId, action) => {
    setActionBusy(reqId);
    try {
      if (action === 'approve') {
        await requestService.approve(reqId);
        setRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: 'APPROVED' } : r)));
        addToast('Request approved!', 'success');
      } else {
        await requestService.reject(reqId);
        setRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status: 'REJECTED' } : r)));
        addToast('Request rejected.', 'info');
      }
    } catch (err) {
      addToast(err.message || 'Action failed.', 'error');
    } finally {
      setActionBusy(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await donationService.remove(donation.id);
      addToast('Donation deleted.', 'success');
      navigate('/donor/my-donations');
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading donation details..." />;

  if (error || !donation) {
    return (
      <div className="panel">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Donation not found.'}</span>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const fallback = getCategoryFallbackImage(donation.category);
  const imgSrc = resolveImageUrl(donation.imageUrl, fallback);
  const available = donation.availableQuantity ?? donation.quantity;

  return (
    <div>
      <div className="page-header-row" style={{ alignItems: 'center' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        {role === 'DONOR' && (
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate(`/donor/donations/${donation.id}/edit`)}
            >
              <Edit3 size={15} /> Edit
            </button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={15} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="details-grid">
        <div className="panel">
          <img
            src={imgSrc}
            alt={donation.foodName}
            className="details-hero-img"
            onError={(e) => {
              e.currentTarget.src = fallback;
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '1.2rem', flexWrap: 'wrap' }}>
            <span className="category-chip" style={{ border: '1px solid var(--fl-border)' }}>
              {getCategoryLabel(donation.category)}
            </span>
            <StatusBadge status={donation.status} pulse={donation.status === 'AVAILABLE'} />
          </div>

          <h1 style={{ fontFamily: 'var(--fl-font-display)', fontSize: '1.9rem', marginTop: '0.75rem', marginBottom: '0.6rem' }}>
            {donation.foodName}
          </h1>
          <p className="text-muted" style={{ lineHeight: 1.7 }}>{donation.description}</p>

          <div className="info-kv-grid">
            <div className="info-kv">
              <div className="info-kv-label">Available / Total</div>
              <div className="info-kv-value">{available} / {donation.quantity} {donation.unit}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Donor</div>
              <div className="info-kv-value">{donation.donorName || 'Verified Donor'}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Prepared At</div>
              <div className="info-kv-value">{formatDateTime(donation.preparationDateTime)}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Safe-Use Deadline</div>
              <div className="info-kv-value" style={{ color: 'var(--fl-primary-dark)' }}>
                {formatDateTime(donation.safeUseDeadline)} ({formatRelativeDeadline(donation.safeUseDeadline)})
              </div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Pickup Location</div>
              <div className="info-kv-value">{donation.pickupLocation}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">City</div>
              <div className="info-kv-value">{donation.city}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Contact Info</div>
              <div className="info-kv-value">{donation.contactInfo}</div>
            </div>
            <div className="info-kv">
              <div className="info-kv-label">Handling Notes</div>
              <div className="info-kv-value">{donation.specialInstructions || 'Standard safe handling'}</div>
            </div>
          </div>
        </div>

        {/* Side Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {role === 'NGO' && (
            <div className="panel">
              <h3 style={{ marginBottom: '0.35rem' }}>Request This Food</h3>
              <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '1.15rem' }}>
                Enter the portion needed and pickup note for the donor.
              </p>

              {donation.status !== 'AVAILABLE' || available <= 0 ? (
                <div className="alert alert-warning">
                  <Info size={18} style={{ flexShrink: 0 }} />
                  <span>This donation is currently <strong>{donation.status}</strong> and not open for new requests.</span>
                </div>
              ) : (
                <form onSubmit={handleNgoRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="req-qty">
                      Requested Quantity ({donation.unit}) <span className="req">*</span>
                    </label>
                    <input
                      id="req-qty"
                      type="number"
                      min="1"
                      max={available}
                      required
                      className="form-control"
                      placeholder={`Max ${available}`}
                      value={reqQty}
                      onChange={(e) => setReqQty(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="req-msg">Request Message</label>
                    <textarea
                      id="req-msg"
                      className="form-control"
                      placeholder="Share beneficiary count, preferred pickup window, or thermal containers..."
                      value={reqMsg}
                      onChange={(e) => setReqMsg(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg" disabled={reqSubmitting}>
                    {reqSubmitting ? <span className="spinner-inline" /> : <Send size={17} />}
                    {reqSubmitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                </form>
              )}
            </div>
          )}

          {(role === 'DONOR' || role === 'ADMIN') && (
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>Incoming Requests ({requests.length})</h3>
                  <p>Approve or decline NGO pickup requests</p>
                </div>
              </div>
              {requests.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  No requests have been submitted for this listing yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {requests.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        border: '1px solid var(--fl-border)',
                        borderRadius: 14,
                        padding: '1rem',
                        background: 'var(--fl-bg)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <strong style={{ fontSize: '0.95rem' }}>{r.ngoName}</strong>
                        <StatusBadge status={r.status} />
                      </div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--fl-primary-dark)', marginBottom: '0.35rem' }}>
                        Requested: {r.requestedQuantity} {r.unit}
                      </div>
                      {r.message && <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '0.7rem' }}>{r.message}</p>}
                      {r.status === 'REQUESTED' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={actionBusy === r.id}
                            onClick={() => handleRequestAction(r.id, 'approve')}
                          >
                            <Check size={14} /> Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            disabled={actionBusy === r.id}
                            onClick={() => handleRequestAction(r.id, 'reject')}
                          >
                            <X size={14} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Donation?"
        message="This will permanently delete the listing and any unapproved requests."
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
