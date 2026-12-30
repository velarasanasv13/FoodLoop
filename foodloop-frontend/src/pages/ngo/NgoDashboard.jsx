import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  Search,
  Truck,
  AlertCircle,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import DonationCard from '../../components/DonationCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { donationService } from '../../services/donationService';
import { requestService } from '../../services/requestService';
import { useAuth } from '../../context/AuthContext';

export default function NgoDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [dons, reqs] = await Promise.all([
          donationService.getAll(),
          requestService.getMyRequests().catch(() => []),
        ]);
        if (!active) return;
        setDonations(Array.isArray(dons) ? dons : dons?.content || []);
        setRequests(Array.isArray(reqs) ? reqs : reqs?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load NGO dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const available = donations.filter((d) => d.status === 'AVAILABLE');
  const pendingReq = requests.filter((r) => r.status === 'REQUESTED').length;
  const approvedReq = requests.filter((r) => r.status === 'APPROVED').length;
  const activeDel = requests.filter((r) => r.status === 'ASSIGNED').length;
  const completed = requests.filter((r) => r.status === 'DELIVERED').length;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>{user?.organizationName || user?.fullName || 'NGO Portal'}</h1>
          <p>Discover verified surplus food near your shelters and manage pickup requests.</p>
        </div>
        <Link to="/ngo/browse-donations" className="btn btn-primary btn-lg">
          <Search size={18} />
          Find Donations
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading available donations..." />
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <StatCard label="Available Donations" value={available.length} trend="Ready to request" icon={Package} />
            <StatCard label="Pending Requests" value={pendingReq} trend="Awaiting donor" icon={Clock} tone="amber" />
            <StatCard label="Approved Requests" value={approvedReq} trend="Confirmed portions" icon={ClipboardList} tone="blue" />
            <StatCard label="Active Deliveries" value={activeDel} trend="Volunteer assigned" icon={Truck} tone="purple" />
            <StatCard label="Completed Collections" value={completed} trend="Meals received" icon={CheckCircle2} />
          </div>

          <div className="panel" style={{ marginBottom: '1.5rem' }}>
            <div className="panel-head">
              <div>
                <h3>Fresh Available Donations</h3>
                <p>Click any listing to inspect safety deadlines and submit a request</p>
              </div>
              <Link to="/ngo/browse-donations" className="btn btn-secondary btn-sm">
                Browse All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="donations-grid">
              {available.slice(0, 3).map((d) => (
                <DonationCard
                  key={d.id}
                  donation={d}
                  onViewDetails={(item) => navigate(`/ngo/donations/${item.id}`)}
                />
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h3>Recent Requests</h3>
                <p>Track approval and volunteer delivery progress</p>
              </div>
              <Link to="/ngo/requests" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Donation</th>
                    <th>Donor</th>
                    <th>Requested</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 4).map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.donationName}</strong></td>
                      <td>{r.donorName}</td>
                      <td>{r.requestedQuantity} {r.unit}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--fl-text-soft)' }}>No requests submitted yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
