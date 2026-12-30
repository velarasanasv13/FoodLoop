import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShieldCheck, Globe2, Sprout } from 'lucide-react';
import RevealOnScroll from '../../components/RevealOnScroll';
import AnimatedCounter from '../../components/AnimatedCounter';
import FloatingLeaves from '../../components/FloatingLeaves';
import aboutCommunity from '../../assets/about-community.jpg';
import volunteerDelivery from '../../assets/volunteer-delivery.jpg';

const VALUES = [
  {
    icon: Heart,
    title: 'Dignity First',
    desc: 'Every rescued meal is handled with care, freshness, and respect for the people who will share it.',
  },
  {
    icon: ShieldCheck,
    title: 'Radical Transparency',
    desc: 'Verified organizations, timestamped preparation records, and auditable delivery updates build lasting trust.',
  },
  {
    icon: Sprout,
    title: 'Climate Action',
    desc: 'Diverting edible surplus from landfills directly reduces methane emissions and honors farmers’ work.',
  },
  {
    icon: Globe2,
    title: 'Community Powered',
    desc: 'Technology unlocks speed, while everyday chefs, NGO teams, and volunteers create the real warmth.',
  },
];

export default function About() {
  return (
    <div className="page-enter">
      <section className="page-hero">
        <FloatingLeaves />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="eyebrow">Our Mission</span>
          <h1>Nourishing communities while respecting every harvest</h1>
          <p>
            FoodLoop was born from a simple frustration: good, untouched meals are discarded
            every night just blocks away from shelters working tirelessly to serve dinner.
          </p>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container split-grid">
          <RevealOnScroll variant="left">
            <div className="media-frame" style={{ aspectRatio: '4 / 3' }}>
              <img src={aboutCommunity} alt="FoodLoop volunteers and NGO coordinators organizing food boxes" />
            </div>
          </RevealOnScroll>
          <RevealOnScroll variant="right">
            <span className="eyebrow">Why We Built FoodLoop</span>
            <h2 className="section-title">Closing the last mile between surplus and scarcity</h2>
            <p className="section-subtitle" style={{ marginBottom: '1rem' }}>
              Food waste is rarely a shortage of generosity—it is a coordination problem.
              Restaurants finish dinner service late, NGOs need clarity on quantity and safety
              windows, and volunteers want simple routes they can claim in seconds.
            </p>
            <p className="section-subtitle" style={{ marginBottom: '1.8rem' }}>
              FoodLoop replaces guesswork with one elegant, role-based platform built for
              real-time reliability, food safety, and effortless access on every device.
            </p>
            <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Join FoodLoop
                <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                Partner With Us
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <RevealOnScroll className="section-header">
            <span className="eyebrow">Core Values</span>
            <h2 className="section-title">What guides every delivery</h2>
          </RevealOnScroll>
          <div className="steps-grid">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <RevealOnScroll key={v.title} delay={i * 80}>
                  <div className="card card-hover step-card" style={{ height: '100%' }}>
                    <div className="step-icon">
                      <Icon size={25} />
                    </div>
                    <h3>{v.title}</h3>
                    <p>{v.desc}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container split-grid">
          <RevealOnScroll variant="left">
            <span className="eyebrow">Local Impact</span>
            <h2 className="section-title">Powered by everyday food heroes</h2>
            <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
              Our volunteer fleet delivers across 14 cities with insulated crates, safe-handling
              checklists, and live status updates—turning spare evening hours into measurable
              community resilience.
            </p>
            <div className="info-kv-grid">
              <div className="info-kv">
                <div className="info-kv-label">Cities Served</div>
                <div className="info-kv-value" style={{ fontSize: '1.6rem', color: 'var(--fl-primary)' }}>
                  <AnimatedCounter end={14} suffix="+" />
                </div>
              </div>
              <div className="info-kv">
                <div className="info-kv-label">Active Volunteers</div>
                <div className="info-kv-value" style={{ fontSize: '1.6rem', color: 'var(--fl-primary)' }}>
                  <AnimatedCounter end={860} suffix="+" />
                </div>
              </div>
            </div>
          </RevealOnScroll>
          <RevealOnScroll variant="right">
            <div className="media-frame" style={{ aspectRatio: '4 / 3' }}>
              <img src={volunteerDelivery} alt="Volunteer carrying a green insulated FoodLoop delivery crate" />
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
