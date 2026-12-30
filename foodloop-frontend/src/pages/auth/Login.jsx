import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Leaf, Lock, Mail, ShieldCheck, Truck, UtensilsCrossed } from 'lucide-react';
import FoodLoopLogo from '../../components/FoodLoopLogo';
import { ROLE_HOME_ROUTES, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import heroFood from '../../assets/hero-food-sharing.jpg';

export default function Login() {
  const { login, loginDemo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password }, remember);
      addToast(`Welcome back, ${user.fullName || 'FoodLoop member'}!`, 'success');
      navigate(ROLE_HOME_ROUTES[user.role] || '/', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setServerError('');
    setSubmitting(true);
    try {
      const user = await loginDemo(role);
      addToast(`Opened preview as ${role}.`, 'info');
      navigate(ROLE_HOME_ROUTES[user.role] || '/', { replace: true });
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
          <h1>Welcome back to the loop of kindness.</h1>
          <p>
            Manage surplus food listings, approve NGO requests, or coordinate your next
            community delivery—all from one clean, real-time workspace.
          </p>

          <div className="auth-benefits">
            <div className="auth-benefit-row">
              <UtensilsCrossed size={18} />
              <span>Donors publish surplus food in under 60 seconds</span>
            </div>
            <div className="auth-benefit-row">
              <ShieldCheck size={18} />
              <span>Verified NGOs receive real-time safety windows</span>
            </div>
            <div className="auth-benefit-row">
              <Truck size={18} />
              <span>Volunteers track every route step from pickup to drop-off</span>
            </div>
          </div>
        </div>

        <div className="auth-visual-content" style={{ fontSize: '0.84rem', opacity: 0.8 }}>
          <Leaf size={14} style={{ display: 'inline', marginRight: 6 }} />
          Connecting kitchens, charities, and communities across 14 cities.
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card narrow">
          <div className="auth-card-header">
            <h2>Sign in to FoodLoop</h2>
            <p>Access your role-based dashboard with your account credentials.</p>
          </div>

          {serverError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '1.1rem' }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{serverError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div className="input-with-icon">
                <span className="input-icon-left"><Mail size={17} /></span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className={`form-control ${errors.email ? 'has-error' : ''}`}
                  placeholder="you@organization.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="input-with-icon">
                <span className="input-icon-left"><Lock size={17} /></span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-control ${errors.password ? 'has-error' : ''}`}
                  style={{ paddingRight: '2.6rem' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="auth-row-between">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember session
              </label>
              <Link to="/forgot-password" className="auth-link">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
              {submitting && <span className="spinner-inline" />}
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">or explore a role preview</div>

          <div className="demo-login-box">
            <p>
              <strong>Quick Preview:</strong> Explore any dashboard role directly:
            </p>
            <div className="demo-role-pills">
              {['ADMIN', 'DONOR', 'NGO', 'VOLUNTEER'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className="demo-role-pill"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="auth-footer">
            New to FoodLoop?{' '}
            <Link to="/register" className="auth-link">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
