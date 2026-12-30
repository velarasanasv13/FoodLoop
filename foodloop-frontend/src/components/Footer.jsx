import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Heart } from 'lucide-react';
import FoodLoopLogo from './FoodLoopLogo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <FoodLoopLogo inverted />
            <p style={{ marginTop: '1rem', fontSize: '0.92rem', maxWidth: 310, lineHeight: 1.65 }}>
              Bridging surplus food from restaurants, hotels, supermarkets, and caring households
              with verified NGOs and rapid-response volunteers.
            </p>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4>Join FoodLoop</h4>
            <ul className="footer-links">
              <li><Link to="/register?role=DONOR">Donate Surplus Food</Link></li>
              <li><Link to="/register?role=NGO">Register as an NGO</Link></li>
              <li><Link to="/register?role=VOLUNTEER">Volunteer for Pickups</Link></li>
              <li><Link to="/login">Sign In to Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4>Get in Touch</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={16} color="#60a5fa" />
                <span>hello@foodloop.org</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Phone size={16} color="#60a5fa" />
                <span>+91 80 4123 9800</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                <MapPin size={16} color="#60a5fa" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>42 Green Tech Park, Indiranagar, Bengaluru 560038</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FoodLoop Platform. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            Built with <Heart size={14} color="#fbbf24" fill="#fbbf24" /> to end avoidable food waste
          </span>
        </div>
      </div>
    </footer>
  );
}
