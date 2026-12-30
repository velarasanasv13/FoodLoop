import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import { authService } from '../../services/authService';
import heroFood from '../../assets/hero-food-sharing.jpg';
import FoodLoopLogo from '../../components/FoodLoopLogo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to process your reset request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroFood} alt="" className="auth-visual-bg" aria-hidden="true" />
        <div className="auth-visual-overlay" />
        <div className="auth-visual-content">
          <FoodLoopLogo inverted />
          <h1>Reset access securely.</h1>
          <p>
            Enter the email linked to your FoodLoop account and we’ll send instructions to
            safely restore your password.
          </p>
        </div>
        <div className="auth-visual-content" style={{ fontSize: '0.84rem', opacity: 0.8 }}>
          FoodLoop Security &amp; Identity Support
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card narrow">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '1.25rem 0' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--fl-accent)',
                  color: 'var(--fl-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 1.2rem',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h2 style={{ fontFamily: 'var(--fl-font-display)', marginBottom: '0.5rem' }}>
                Check your inbox
              </h2>
              <p className="text-muted" style={{ marginBottom: '1.5rem', fontSize: '0.94rem' }}>
                If an account exists for <strong>{email}</strong>, password reset instructions have been sent.
              </p>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="auth-card-header">
                <h2>Forgot password?</h2>
                <p>No worries — we’ll send you a secure reset link.</p>
              </div>

              {error && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="fp-email">Registered Email</label>
                  <div className="input-with-icon">
                    <span className="input-icon-left"><Mail size={17} /></span>
                    <input
                      id="fp-email"
                      type="email"
                      className="form-control"
                      placeholder="you@organization.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
                  {submitting && <span className="spinner-inline" />}
                  {submitting ? 'Sending link...' : 'Send Reset Link'}
                </button>
              </form>

              <div className="auth-footer">
                <Link to="/login" className="auth-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ArrowLeft size={15} /> Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
