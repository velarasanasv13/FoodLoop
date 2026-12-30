import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  ShieldAlert,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import FoodLoopLogo from '../../components/FoodLoopLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import aboutCommunity from '../../assets/about-community.jpg';

const PUBLIC_ROLES = [
  { value: 'DONOR', label: 'Donor', sub: 'Kitchen / Store / Home', icon: UtensilsCrossed },
  { value: 'NGO', label: 'NGO', sub: 'Verified charity org', icon: HeartHandshake },
  { value: 'VOLUNTEER', label: 'Volunteer', sub: 'Pickup & delivery', icon: Truck },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = ['DONOR', 'NGO', 'VOLUNTEER'].includes(searchParams.get('role')?.toUpperCase())
    ? searchParams.get('role').toUpperCase()
    : 'DONOR';

  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [showPwd, setShowPwd] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    // NGO
    organizationName: '',
    registrationNumber: '',
    organizationAddress: '',
    contactPerson: '',
    // Donor
    donorAddress: '',
    contactInfo: '',
    // Volunteer
    volunteerAddress: '',
    availability: '',
    serviceArea: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Valid email is required.';
    if (!form.phone.trim() || form.phone.trim().length < 7) next.phone = 'Valid phone number is required.';
    if (!form.password || form.password.length < 6) next.password = 'At least 6 characters required.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';

    if (role === 'NGO') {
      if (!form.organizationName.trim()) next.organizationName = 'Organization name is required.';
      if (!form.registrationNumber.trim()) next.registrationNumber = 'Registration number is required.';
      if (!form.organizationAddress.trim()) next.organizationAddress = 'Organization address is required.';
      if (!form.contactPerson.trim()) next.contactPerson = 'Contact person is required.';
    } else if (role === 'DONOR') {
      if (!form.donorAddress.trim()) next.donorAddress = 'Pickup address is required.';
      if (!form.contactInfo.trim()) next.contactInfo = 'Contact information is required.';
    } else if (role === 'VOLUNTEER') {
      if (!form.volunteerAddress.trim()) next.volunteerAddress = 'Address is required.';
      if (!form.availability.trim()) next.availability = 'Availability is required.';
      if (!form.serviceArea.trim()) next.serviceArea = 'Preferred service area is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role,
    };

    if (role === 'NGO') {
      payload.organizationName = form.organizationName.trim();
      payload.registrationNumber = form.registrationNumber.trim();
      payload.organizationAddress = form.organizationAddress.trim();
      payload.contactPerson = form.contactPerson.trim();
    } else if (role === 'DONOR') {
      if (form.organizationName.trim()) payload.organizationName = form.organizationName.trim();
      payload.address = form.donorAddress.trim();
      payload.contactInfo = form.contactInfo.trim();
    } else if (role === 'VOLUNTEER') {
      payload.address = form.volunteerAddress.trim();
      payload.availability = form.availability.trim();
      payload.serviceArea = form.serviceArea.trim();
    }

    setSubmitting(true);
    try {
      await register(payload);
      addToast('Account created successfully! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={aboutCommunity} alt="" className="auth-visual-bg" aria-hidden="true" />
        <div className="auth-visual-overlay" />

        <div className="auth-visual-content">
          <FoodLoopLogo inverted />
          <h1>Join a trusted community fighting food waste.</h1>
          <p>
            Choose how you’d like to contribute—share surplus meals, receive verified
            donations for your NGO, or deliver hope across your neighborhood.
          </p>

          <div className="auth-benefits">
            <div className="auth-benefit-row">
              <UtensilsCrossed size={18} />
              <span>Restaurants, hotels, supermarkets &amp; individuals welcome</span>
            </div>
            <div className="auth-benefit-row">
              <HeartHandshake size={18} />
              <span>NGOs verified quickly for safe, reliable food access</span>
            </div>
            <div className="auth-benefit-row">
              <Truck size={18} />
              <span>Flexible volunteer schedules aligned to your area</span>
            </div>
          </div>
        </div>

        <div className="auth-visual-content" style={{ fontSize: '0.83rem', opacity: 0.8 }}>
          Safe handling. Verified partners. Real measurable impact.
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Create your FoodLoop account</h2>
            <p>Select your role to complete registration.</p>
          </div>

          {serverError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '1.1rem' }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{serverError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <span className="form-label">Select Account Role <span className="req">*</span></span>
              <div className="role-selector-grid">
                {PUBLIC_ROLES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      className={`role-choice ${role === item.value ? 'selected' : ''}`}
                      onClick={() => {
                        setRole(item.value);
                        setErrors({});
                      }}
                    >
                      <span className="role-choice-icon"><Icon size={18} /></span>
                      <span className="role-choice-title">{item.label}</span>
                      <span className="role-choice-sub">{item.sub}</span>
                    </button>
                  );
                })}
              </div>
              <div className="admin-note" style={{ marginTop: '0.35rem' }}>
                <ShieldAlert size={15} color="#2563eb" style={{ flexShrink: 0 }} />
                <span>Admin accounts cannot be self-registered and are provisioned securely.</span>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">Full Name <span className="req">*</span></label>
                <input
                  id="reg-name"
                  className={`form-control ${errors.fullName ? 'has-error' : ''}`}
                  placeholder="Priya Nair"
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">Phone Number <span className="req">*</span></label>
                <input
                  id="reg-phone"
                  className={`form-control ${errors.phone ? 'has-error' : ''}`}
                  placeholder="+91 98201 22410"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address <span className="req">*</span></label>
              <input
                id="reg-email"
                type="email"
                className={`form-control ${errors.email ? 'has-error' : ''}`}
                placeholder="you@example.org"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-pwd">Password <span className="req">*</span></label>
                <div className="input-with-icon">
                  <span className="input-icon-left"><Lock size={16} /></span>
                  <input
                    id="reg-pwd"
                    type={showPwd ? 'text' : 'password'}
                    className={`form-control ${errors.password ? 'has-error' : ''}`}
                    style={{ paddingRight: '2.5rem' }}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-icon-right"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-cpwd">Confirm Password <span className="req">*</span></label>
                <input
                  id="reg-cpwd"
                  type={showPwd ? 'text' : 'password'}
                  className={`form-control ${errors.confirmPassword ? 'has-error' : ''}`}
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                />
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
            </div>

            {/* ROLE-SPECIFIC FIELDS */}
            {role === 'NGO' && (
              <div className="role-extra-section">
                <div className="role-extra-title">
                  <HeartHandshake size={15} /> NGO Verification Details
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ngo-org">Organization Name <span className="req">*</span></label>
                    <input
                      id="ngo-org"
                      className={`form-control ${errors.organizationName ? 'has-error' : ''}`}
                      placeholder="HopePlate Foundation"
                      value={form.organizationName}
                      onChange={(e) => update('organizationName', e.target.value)}
                    />
                    {errors.organizationName && <span className="form-error">{errors.organizationName}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ngo-reg">Registration Number <span className="req">*</span></label>
                    <input
                      id="ngo-reg"
                      className={`form-control ${errors.registrationNumber ? 'has-error' : ''}`}
                      placeholder="NGO-KA-2023-12345"
                      value={form.registrationNumber}
                      onChange={(e) => update('registrationNumber', e.target.value)}
                    />
                    {errors.registrationNumber && <span className="form-error">{errors.registrationNumber}</span>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ngo-addr">Organization Address <span className="req">*</span></label>
                  <input
                    id="ngo-addr"
                    className={`form-control ${errors.organizationAddress ? 'has-error' : ''}`}
                    placeholder="Street, area, city, pincode"
                    value={form.organizationAddress}
                    onChange={(e) => update('organizationAddress', e.target.value)}
                  />
                  {errors.organizationAddress && <span className="form-error">{errors.organizationAddress}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ngo-cp">Contact Person <span className="req">*</span></label>
                  <input
                    id="ngo-cp"
                    className={`form-control ${errors.contactPerson ? 'has-error' : ''}`}
                    placeholder="Coordinator full name"
                    value={form.contactPerson}
                    onChange={(e) => update('contactPerson', e.target.value)}
                  />
                  {errors.contactPerson && <span className="form-error">{errors.contactPerson}</span>}
                </div>
              </div>
            )}

            {role === 'DONOR' && (
              <div className="role-extra-section">
                <div className="role-extra-title">
                  <UtensilsCrossed size={15} /> Donor Profile Details
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="donor-org">Organization Name (optional)</label>
                  <input
                    id="donor-org"
                    className="form-control"
                    placeholder="Restaurant, hotel, supermarket, or leave blank"
                    value={form.organizationName}
                    onChange={(e) => update('organizationName', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="donor-addr">Address <span className="req">*</span></label>
                  <input
                    id="donor-addr"
                    className={`form-control ${errors.donorAddress ? 'has-error' : ''}`}
                    placeholder="Pickup street address & city"
                    value={form.donorAddress}
                    onChange={(e) => update('donorAddress', e.target.value)}
                  />
                  {errors.donorAddress && <span className="form-error">{errors.donorAddress}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="donor-info">Contact Information <span className="req">*</span></label>
                  <input
                    id="donor-info"
                    className={`form-control ${errors.contactInfo ? 'has-error' : ''}`}
                    placeholder="Best pickup desk or alternate contact"
                    value={form.contactInfo}
                    onChange={(e) => update('contactInfo', e.target.value)}
                  />
                  {errors.contactInfo && <span className="form-error">{errors.contactInfo}</span>}
                </div>
              </div>
            )}

            {role === 'VOLUNTEER' && (
              <div className="role-extra-section">
                <div className="role-extra-title">
                  <Truck size={15} /> Volunteer Preferences
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="vol-addr">Address <span className="req">*</span></label>
                  <input
                    id="vol-addr"
                    className={`form-control ${errors.volunteerAddress ? 'has-error' : ''}`}
                    placeholder="Neighborhood & city"
                    value={form.volunteerAddress}
                    onChange={(e) => update('volunteerAddress', e.target.value)}
                  />
                  {errors.volunteerAddress && <span className="form-error">{errors.volunteerAddress}</span>}
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="vol-avail">Availability <span className="req">*</span></label>
                    <input
                      id="vol-avail"
                      className={`form-control ${errors.availability ? 'has-error' : ''}`}
                      placeholder="e.g. Evenings & Weekends"
                      value={form.availability}
                      onChange={(e) => update('availability', e.target.value)}
                    />
                    {errors.availability && <span className="form-error">{errors.availability}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="vol-area">Preferred Service Area <span className="req">*</span></label>
                    <input
                      id="vol-area"
                      className={`form-control ${errors.serviceArea ? 'has-error' : ''}`}
                      placeholder="e.g. Indiranagar, Koramangala"
                      value={form.serviceArea}
                      onChange={(e) => update('serviceArea', e.target.value)}
                    />
                    {errors.serviceArea && <span className="form-error">{errors.serviceArea}</span>}
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
              {submitting && <span className="spinner-inline" />}
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
