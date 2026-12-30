import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DonationForm from '../../components/DonationForm';
import { donationService } from '../../services/donationService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CreateDonation() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (values, imageFile) => {
    setSubmitting(true);
    setServerError('');
    try {
      const created = await donationService.create(values, imageFile, user);
      addToast('Surplus food donation published!', 'success');
      navigate(`/donor/donations/${created?.id || ''}`.replace(/\/$/, '') || '/donor/my-donations');
    } catch (err) {
      setServerError(err.message || 'Could not publish donation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '0.8rem' }}>
        <ArrowLeft size={16} /> Back
      </button>
      <div className="page-header-row">
        <div>
          <h1>Create Food Donation</h1>
          <p>Share accurate quantities and safe-use deadlines so NGOs can respond promptly.</p>
        </div>
      </div>

      <DonationForm
        submitLabel="Publish Donation"
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/donor/my-donations')}
      />
    </div>
  );
}
