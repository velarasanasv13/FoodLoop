import React, { useState } from 'react';
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2 } from 'lucide-react';
import FloatingLeaves from '../../components/FloatingLeaves';
import RevealOnScroll from '../../components/RevealOnScroll';
import { useToast } from '../../context/ToastContext';

export default function Contact() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', topic: 'General Inquiry', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.message.trim() || form.message.trim().length < 10) next.message = 'Please share at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    addToast('Message received! Our FoodLoop team will get back to you shortly.', 'success');
  };

  return (
    <div className="page-enter">
      <section className="page-hero">
        <FloatingLeaves />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="eyebrow">Contact Us</span>
          <h1>Let’s build a zero-waste city together</h1>
          <p>
            Questions about onboarding your restaurant, verifying your NGO, or organizing a
            volunteer drive? Reach out—we respond within one business day.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <RevealOnScroll variant="left">
            <div className="contact-info-card">
              <h2>FoodLoop Support Hub</h2>
              <p style={{ color: 'rgba(255,255,255,0.84)', fontSize: '0.96rem' }}>
                Our partnerships and safety operations desk supports food donors, NGOs, and
                community fleets across 14 cities.
              </p>

              <div className="contact-info-item">
                <div className="contact-info-icon"><Mail size={20} /></div>
                <div>
                  <div style={{ fontWeight: 700 }}>Email</div>
                  <div style={{ opacity: 0.85, fontSize: '0.92rem' }}>hello@foodloop.org</div>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><Phone size={20} /></div>
                <div>
                  <div style={{ fontWeight: 700 }}>Phone</div>
                  <div style={{ opacity: 0.85, fontSize: '0.92rem' }}>+91 80 4123 9800</div>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><MapPin size={20} /></div>
                <div>
                  <div style={{ fontWeight: 700 }}>Headquarters</div>
                  <div style={{ opacity: 0.85, fontSize: '0.92rem' }}>
                    42 Green Tech Park, Indiranagar, Bengaluru 560038
                  </div>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><Clock size={20} /></div>
                <div>
                  <div style={{ fontWeight: 700 }}>Support Hours</div>
                  <div style={{ opacity: 0.85, fontSize: '0.92rem' }}>Mon – Sat · 8:00 AM – 9:00 PM IST</div>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll variant="right">
            <div className="card" style={{ padding: '2.1rem' }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: '50%',
                      background: 'var(--fl-accent)',
                      color: 'var(--fl-primary)',
                      display: 'grid',
                      placeItems: 'center',
                      margin: '0 auto 1.2rem',
                    }}
                  >
                    <CheckCircle2 size={34} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--fl-font-display)', marginBottom: '0.6rem' }}>
                    Thank you, {form.name}!
                  </h2>
                  <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                    Your message about <strong>{form.topic}</strong> has been logged. We’ll reach
                    out to <strong>{form.email}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                  <div>
                    <h2 style={{ fontFamily: 'var(--fl-font-display)', fontSize: '1.7rem', marginBottom: '0.3rem' }}>
                      Send us a message
                    </h2>
                    <p className="text-muted" style={{ fontSize: '0.92rem' }}>
                      Fill out the form and we’ll connect you with the right coordinator.
                    </p>
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">Full Name <span className="req">*</span></label>
                      <input
                        id="contact-name"
                        className={`form-control ${errors.name ? 'has-error' : ''}`}
                        placeholder="e.g. Aarav Mehta"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                      {errors.name && <span className="form-error">{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-email">Email Address <span className="req">*</span></label>
                      <input
                        id="contact-email"
                        type="email"
                        className={`form-control ${errors.email ? 'has-error' : ''}`}
                        placeholder="you@example.org"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-topic">Topic</label>
                    <select
                      id="contact-topic"
                      className="form-control"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option>General Inquiry</option>
                      <option>Restaurant / Hotel Partnership</option>
                      <option>NGO Verification Help</option>
                      <option>Volunteer Fleet Coordination</option>
                      <option>Technical Support</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-message">Message <span className="req">*</span></label>
                    <textarea
                      id="contact-message"
                      className={`form-control ${errors.message ? 'has-error' : ''}`}
                      placeholder="Tell us how we can help..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                    {errors.message && <span className="form-error">{errors.message}</span>}
                  </div>

                  <div>
                    <button type="submit" className="btn btn-primary btn-lg">
                      <Send size={17} />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
