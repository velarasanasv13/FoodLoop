import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import DonationForm from '../../components/DonationForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import { donationService } from '../../services/donationService';
import { useToast } from '../../context/ToastContext';

export default function EditDonation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await donationService.getById(id);
        if (active) setDonation(data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load donation.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (values, imageFile) => {
    setSubmitting(true);
    setError('');
    try {
      await donationService.update(id, values, imageFile);
      addToast('Donation updated successfully!', 'success');
      navigate(`/donor/donations/${id}`);
    } catch (err) {
      setError(err.message || 'Failed to update donation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading donation editor..." />;

  if (!donation) {
    return (
      <div className="panel">
        <div className="alert alert-error"><AlertCircle size={18} /><span>{error || 'Donation not found.'}</span></div>
      </div>
    );
  }

  return (
    <div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '0.8rem' }}>
        <ArrowLeft size={16} /> Back
      </button>
      <div className="page-header-row">
        <div>
          <h1>Edit Donation</h1>
          <p>Update availability, safe-use window, or handling instructions.</p>
        </div>
      </div>

      <DonationForm
        initialValues={donation}
        submitLabel="Save Changes"
        submitting={submitting}
        serverError={error}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/donor/donations/${id}`)}
      />
    </div>
  );
}
