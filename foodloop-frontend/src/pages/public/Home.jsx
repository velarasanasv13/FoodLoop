import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import RevealOnScroll from '../../components/RevealOnScroll';
import AnimatedCounter from '../../components/AnimatedCounter';
import FloatingLeaves from '../../components/FloatingLeaves';
import AiHeroStage from '../../components/AiHeroStage';
import heroAiArt from '../../assets/hero-ai-futuristic.jpg';
import heroFood from '../../assets/hero-food-sharing.jpg';
import aboutCommunity from '../../assets/about-community.jpg';
import volunteerDelivery from '../../assets/volunteer-delivery.jpg';
import foodCooked from '../../assets/food-cooked.jpg';
import foodVegetables from '../../assets/food-vegetables.jpg';

const STEPS = [
  {
    num: '01',
    title: 'Donors List Surplus',
    desc: 'Restaurants, hotels, supermarkets, and households post safe surplus meals with quantity and pickup deadline.',
    icon: UtensilsCrossed,
  },
  {
    num: '02',
    title: 'NGOs Request Food',
    desc: 'Verified charities browse nearby donations in real time and request exact portions their community needs.',
    icon: HeartHandshake,
  },
  {
    num: '03',
    title: 'Volunteers Deliver',
    desc: 'Local volunteers claim delivery tasks, follow safe-handling guidelines, and transport food swiftly.',
    icon: Truck,
  },
  {
    num: '04',
    title: 'Lives Are Nourished',
    desc: 'Every completed rescue is tracked transparently, turning potential waste into dignity and warm meals.',
    icon: PackageCheck,
  },
];

const BENEFITS = [
  {
    title: 'Zero-Friction Rescue Flow',
    desc: 'Publish a surplus donation in under 60 seconds with photo preview, preparation timestamp, and safe-use countdown.',
    icon: Clock,
  },
  {
    title: 'Verified NGO Network',
    desc: 'Every receiving organization is reviewed by FoodLoop administrators so donations always reach trusted hands.',
    icon: ShieldCheck,
  },
  {
    title: 'Live Delivery Coordination',
    desc: 'Step-by-step pickup-to-dropoff status tracking from ASSIGNED to DELIVERED keeps every partner informed.',
    icon: MapPin,
  },
  {
    title: 'Measurable ESG Impact',
    desc: 'Monitor rescued meals, waste diverted, and active volunteer hours through crisp analytics dashboards.',
    icon: Sparkles,
  },
  {
    title: 'Built for Every Scale',
    desc: 'Equally effortless for a five-star hotel banquet, a neighborhood bakery, a supermarket, or a caring family.',
    icon: Building2,
  },
  {
    title: 'Food Safety First',
    desc: 'Mandatory preparation times, safe-use deadlines, and special handling instructions protect recipient health.',
    icon: Leaf,
  },
];

const CATEGORIES = [
  {
    title: 'Cooked Food',
    subtitle: 'Warm buffet trays & boxed meals',
    img: foodCooked,
  },
  {
    title: 'Fresh Vegetables',
    subtitle: 'Farm-direct organic harvest crates',
    img: foodVegetables,
  },
  {
    title: 'Fruits & Produce',
    subtitle: 'Hand-sorted seasonal baskets',
    img: aboutCommunity,
  },
  {
    title: 'Bakery Items',
    subtitle: 'Artisan loaves, rolls & pastries',
    img: volunteerDelivery,
  },
  {
    title: 'Packaged Pantry',
    subtitle: 'Sealed staples, grains & dry goods',
    img: heroAiArt,
  },
  {
    title: 'Event & Banquet',
    subtitle: 'Large-scale surplus redistributed fast',
    img: foodCooked,
  },
];

const PARTNERS = [
  'GreenLeaf Bistro',
  'Grand Pavilion Hotel',
  'HopePlate Foundation',
  'FreshMart Organic',
  'Hearth & Crumb Bakery',
  'SevaCare Meal Trust',
  'UrbanHarvest Co.',
  'WarmHands Shelter Network',
];

export default function Home() {
  return (
    <div className="page-enter">
      {/* CENTERED SYMMETRICAL HERO WITH AI ANIMATED STAGE */}
      <section className="hero">
        <div className="tech-grid-bg" aria-hidden="true" />
        <div
          className="aurora-orb"
          aria-hidden="true"
          style={{ width: 440, height: 440, background: 'rgba(59, 130, 246, 0.22)', top: '-120px', left: '-80px' }}
        />
        <div
          className="aurora-orb"
          aria-hidden="true"
          style={{ width: 390, height: 390, background: 'rgba(14, 165, 233, 0.2)', top: '4%', right: '-90px', animationDelay: '-4s' }}
        />
        <FloatingLeaves />

        <div className="container hero-centered">
          <div className="hero-copy-center">
            <span className="eyebrow eyebrow-dark">
              <span className="eyebrow-dot" />
              Next-Gen Surplus Food Rescue
            </span>

            <h1 className="hero-title">
              Share Food.{' '}
              <span className="highlight">Reduce Waste.</span>{' '}
              Feed Lives.
            </h1>

            <p className="hero-desc">
              FoodLoop unites restaurants, hotels, supermarkets, and households with verified
              NGOs and local volunteers—transforming good surplus food into warm community meals
              with real-time precision and safety tracking.
            </p>

            <div className="hero-actions">
              <Link to="/register?role=DONOR" className="btn btn-primary btn-lg">
                Donate Food
                <ArrowRight size={18} />
              </Link>
              <Link to="/register?role=NGO" className="btn btn-glass-dark btn-lg">
                Find Donations
              </Link>
            </div>

            <div className="hero-trust">
              <div className="hero-trust-item">
                <CheckCircle2 size={17} />
                <span>Verified NGOs only</span>
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} />
                <span>Safe-use deadline tracking</span>
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} />
                <span>Real-time volunteer routing</span>
              </div>
            </div>
          </div>

          <AiHeroStage />
        </div>
      </section>

      {/* PARTNER MARQUEE */}
      <section className="partner-strip" aria-label="Trusted food partners">
        <div className="marquee-wrap">
          <div className="marquee-track">
            {[...PARTNERS, ...PARTNERS].map((name, idx) => (
              <span key={`${name}-${idx}`} className="partner-pill">
                <Leaf size={14} color="#2563eb" />
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section section-alt">
        <div className="container">
          <RevealOnScroll className="section-header">
            <span className="eyebrow">Simple 4-Step Flow</span>
            <h2 className="section-title">How FoodLoop closes the waste loop</h2>
            <p className="section-subtitle">
              From kitchen counter to community table in hours—coordinated with clarity,
              safety, and real-time updates for every role.
            </p>
          </RevealOnScroll>

          <div className="steps-grid">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <RevealOnScroll key={step.num} delay={i * 90}>
                  <div className="card card-hover step-card">
                    <span className="step-num">{step.num}</span>
                    <div className="step-icon">
                      <Icon size={26} />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* ANIMATED LOOP DIAGRAM */}
      <section className="section section-tint">
        <div className="container loop-showcase">
          <RevealOnScroll variant="left">
            <div className="loop-svg-box">
              <div className="tech-grid-bg" aria-hidden="true" />
              <svg viewBox="0 0 380 340" width="100%" style={{ maxWidth: 380, position: 'relative', zIndex: 1 }} role="img" aria-label="Animated FoodLoop circular redistribution diagram">
                <defs>
                  <linearGradient id="loopSapphireGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
                <circle cx="190" cy="170" r="116" fill="none" stroke="rgba(147, 197, 253, 0.16)" strokeWidth="12" />
                <circle cx="190" cy="170" r="116" fill="none" stroke="url(#loopSapphireGrad)" strokeWidth="4" strokeLinecap="round" className="loop-svg-dash" />
                <circle cx="190" cy="170" r="56" fill="url(#loopSapphireGrad)" />
                <text x="190" y="166" textAnchor="middle" fill="#09182e" fontSize="16" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                  FoodLoop
                </text>
                <text x="190" y="185" textAnchor="middle" fill="#173a70" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  ZERO WASTE
                </text>
                <g transform="translate(190,54)">
                  <circle r="35" fill="#0f2747" stroke="#60a5fa" strokeWidth="2.2" />
                  <text y="4" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">Donors</text>
                </g>
                <g transform="translate(306,170)">
                  <circle r="35" fill="#0f2747" stroke="#38bdf8" strokeWidth="2.2" />
                  <text y="4" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">NGOs</text>
                </g>
                <g transform="translate(190,286)">
                  <circle r="35" fill="#0f2747" stroke="#fbbf24" strokeWidth="2.2" />
                  <text y="4" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">Volunteers</text>
                </g>
                <g transform="translate(74,170)">
                  <circle r="35" fill="#0f2747" stroke="#10b981" strokeWidth="2.2" />
                  <text y="4" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700" fontFamily="Space Grotesk, sans-serif">Families</text>
                </g>
              </svg>
            </div>
          </RevealOnScroll>

          <RevealOnScroll variant="right">
            <span className="eyebrow">Built for Collaboration</span>
            <h2 className="section-title">One connected ecosystem for every meal saved</h2>
            <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
              Instead of fragmented spreadsheets and last-minute phone calls, FoodLoop unites
              four dedicated portals around a single real-time feed of surplus food.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.8rem' }}>
              {[
                'Role-based dashboards tailored for Donors, NGOs, Volunteers, and Admins',
                'Instant food safety deadlines and special handling notes on every listing',
                'Full audit trail from donation creation to verified community drop-off',
              ].map((point) => (
                <div key={point} style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', fontWeight: 600 }}>
                  <CheckCircle2 size={20} color="#2563eb" style={{ flexShrink: 0 }} />
                  <span>{point}</span>
                </div>
              ))}
            </div>
            <Link to="/how-it-works" className="btn btn-primary">
              Explore the Full Workflow
              <ArrowRight size={17} />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* FOOD CATEGORIES SHOWCASE */}
      <section className="section section-alt">
        <div className="container">
          <RevealOnScroll className="section-header">
            <span className="eyebrow">What You Can Share</span>
            <h2 className="section-title">Every safe surplus category welcomed</h2>
            <p className="section-subtitle">
              Structured categories help NGOs filter quickly for meals their kitchens and shelters
              can safely store and serve.
            </p>
          </RevealOnScroll>

          <div className="category-grid">
            {CATEGORIES.map((cat, i) => (
              <RevealOnScroll key={cat.title} variant="scale" delay={i * 70}>
                <div className="category-card">
                  <img src={cat.img} alt={cat.title} loading="lazy" />
                  <div className="category-card-overlay">
                    <h3>{cat.title}</h3>
                    <p>{cat.subtitle}</p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM STATISTICS */}
      <section className="section" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        <div className="container">
          <RevealOnScroll>
            <div className="stats-band">
              <div className="stats-band-item">
                <div className="stats-band-value">
                  <AnimatedCounter end={48500} suffix="+" />
                </div>
                <div className="stats-band-label">Surplus Meals Rescued</div>
              </div>
              <div className="stats-band-item">
                <div className="stats-band-value">
                  <AnimatedCounter end={320} suffix="+" />
                </div>
                <div className="stats-band-label">Active Food Donors</div>
              </div>
              <div className="stats-band-item">
                <div className="stats-band-value">
                  <AnimatedCounter end={145} suffix="+" />
                </div>
                <div className="stats-band-label">Verified Partner NGOs</div>
              </div>
              <div className="stats-band-item">
                <div className="stats-band-value">
                  <AnimatedCounter end={18} suffix=" Tons" />
                </div>
                <div className="stats-band-label">CO₂ Emissions Prevented</div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="section">
        <div className="container">
          <RevealOnScroll className="section-header">
            <span className="eyebrow">Why Choose FoodLoop</span>
            <h2 className="section-title">Designed for trust, speed, and impact</h2>
            <p className="section-subtitle">
              Modern food rescue demands software as thoughtful as the people carrying every box.
            </p>
          </RevealOnScroll>

          <div className="benefits-grid">
            {BENEFITS.map((b, i) => {
              const Icon = b.icon;
              return (
                <RevealOnScroll key={b.title} delay={i * 70}>
                  <div className="card card-hover benefit-card" style={{ height: '100%' }}>
                    <div className="benefit-icon">
                      <Icon size={24} />
                    </div>
                    <h3>{b.title}</h3>
                    <p>{b.desc}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section">
        <div className="container">
          <RevealOnScroll variant="scale">
            <div className="cta-banner">
              <FloatingLeaves />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span
                  className="eyebrow"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                >
                  <Users size={14} /> Join the movement today
                </span>
                <h2>Ready to rescue your first meal?</h2>
                <p>
                  Create your free account as a donor, verified NGO, or community volunteer and
                  start turning surplus into nourishment.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                  <Link to="/register?role=DONOR" className="btn btn-amber btn-lg">
                    Donate Food Now
                  </Link>
                  <Link to="/login" className="btn btn-glass-dark btn-lg">
                    Sign In / Live Preview
                  </Link>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
