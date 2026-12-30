import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  HeartHandshake,
  PackagePlus,
  Search,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import RevealOnScroll from '../../components/RevealOnScroll';
import FloatingLeaves from '../../components/FloatingLeaves';

const FLOWS = {
  DONOR: {
    label: 'For Donors',
    icon: UtensilsCrossed,
    steps: [
      { title: 'Create a Donor Account', desc: 'Register with your kitchen, hotel, supermarket, or individual contact details.' },
      { title: 'Publish Surplus Food', desc: 'Add food photo, category, quantity, preparation time, and safe-use deadline.' },
      { title: 'Approve NGO Requests', desc: 'Review incoming requests from verified NGOs and confirm exact pickup portions.' },
      { title: 'Hand Off & Track Impact', desc: 'Coordinate pickup with the assigned volunteer and monitor completed donations.' },
    ],
  },
  NGO: {
    label: 'For NGOs',
    icon: HeartHandshake,
    steps: [
      { title: 'Register & Get Verified', desc: 'Submit your NGO registration number and address for quick admin verification.' },
      { title: 'Browse Live Donations', desc: 'Search available food nearby by category, city, and remaining safe-use time.' },
      { title: 'Request Needed Quantity', desc: 'Specify how many meals or kilograms you need plus a brief note for the donor.' },
      { title: 'Receive & Confirm Delivery', desc: 'Track status from REQUESTED to APPROVED, ASSIGNED, and DELIVERED.' },
    ],
  },
  VOLUNTEER: {
    label: 'For Volunteers',
    icon: Truck,
    steps: [
      { title: 'Set Your Availability', desc: 'Sign up with your preferred neighborhood and flexible pickup windows.' },
      { title: 'Claim Open Delivery Tasks', desc: 'Pick routes that match your schedule with clear pickup and drop-off addresses.' },
      { title: 'Pick Up Safely', desc: 'Follow donor handling notes and update status to PICKED_UP and IN_TRANSIT.' },
      { title: 'Complete & Build History', desc: 'Mark DELIVERED upon handoff and track every meal you’ve helped rescue.' },
    ],
  },
};

const FAQS = [
  {
    q: 'What types of food can be donated on FoodLoop?',
    a: 'Donors can share freshly cooked food, raw vegetables, fruits, bakery items, sealed packaged goods, and other edible surplus—provided it is safe for consumption and clearly labeled with a safe-use deadline.',
  },
  {
    q: 'How are NGOs verified before receiving donations?',
    a: 'When an NGO registers, they submit their official registration number, address, and primary contact person. FoodLoop administrators review and approve every organization before granting full request privileges.',
  },
  {
    q: 'Can anyone register as an ADMIN?',
    a: 'No. For platform security, public registration is only available for Donors, NGOs, and Volunteers. Administrator accounts are provisioned securely by the system team.',
  },
  {
    q: 'Is there a fee to use FoodLoop?',
    a: 'FoodLoop is built to remove barriers to food rescue. Donors, verified NGOs, and volunteers can coordinate surplus redistribution at zero cost.',
  },
];

export default function HowItWorks() {
  const [activeTab, setActiveTab] = useState('DONOR');
  const [openFaq, setOpenFaq] = useState(0);
  const current = FLOWS[activeTab];

  return (
    <div className="page-enter">
      <section className="page-hero">
        <FloatingLeaves />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="eyebrow">Step-by-Step Guide</span>
          <h1>How FoodLoop works for every participant</h1>
          <p>
            Choose your role below to see how donations move smoothly from kitchen surplus to
            verified community tables.
          </p>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="role-tabs" role="tablist" aria-label="Choose role workflow">
            {Object.entries(FLOWS).map(([key, flow]) => {
              const Icon = flow.icon;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === key}
                  className={`role-tab ${activeTab === key ? 'active' : ''}`}
                  onClick={() => setActiveTab(key)}
                >
                  <Icon size={17} />
                  {flow.label}
                </button>
              );
            })}
          </div>

          <div className="steps-grid" style={{ textAlign: 'center' }}>
            {current.steps.map((s, idx) => (
              <RevealOnScroll key={`${activeTab}-${idx}`} delay={idx * 70}>
                <div className="card card-hover step-card" style={{ height: '100%' }}>
                  <span className="step-num">0{idx + 1}</span>
                  <div className="step-icon">
                    {idx === 0 && <ShieldCheck size={24} />}
                    {idx === 1 && (activeTab === 'NGO' ? <Search size={24} /> : <PackagePlus size={24} />)}
                    {idx === 2 && <ClipboardCheck size={24} />}
                    {idx === 3 && <Truck size={24} />}
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <Link to={`/register?role=${activeTab}`} className="btn btn-primary btn-lg">
              Get Started as {activeTab === 'NGO' ? 'an NGO' : activeTab === 'ADMIN' ? 'Admin' : `a ${activeTab.charAt(0) + activeTab.slice(1).toLowerCase()}`}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <RevealOnScroll className="section-header">
            <span className="eyebrow">Frequently Asked Questions</span>
            <h2 className="section-title">Everything you need to know</h2>
          </RevealOnScroll>

          <div className="faq-list">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={faq.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown size={19} />
                  </button>
                  {isOpen && <div className="faq-content">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
