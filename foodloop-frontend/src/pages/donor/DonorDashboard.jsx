import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Package,
  PlusCircle,
  Sparkles,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import StatCard from '../../components/StatCard';
import DonationCard from '../../components/DonationCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { donationService } from '../../services/donationService';
import { requestService } from '../../services/requestService';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function DonorDashboard() {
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
      setError('');
      try {
        const [donData, reqData] = await Promise.all([
          donationService.getMyDonations(),
          requestService.getMyRequests().catch(() => []),
        ]);
        if (!active) return;
        setDonations(Array.isArray(donData) ? donData : donData?.content || []);
        setRequests(Array.isArray(reqData) ? reqData : reqData?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load donor dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const totalDonations = donations.length;
  const activeDonations = donations.filter((d) => d.status === 'AVAILABLE' || d.status === 'RESERVED').length;
  const completedDonations = donations.filter((d) => d.status === 'COMPLETED' || d.status === 'DELIVERED').length;
  const pendingRequests = requests.filter((r) => r.status === 'REQUESTED').length;
  const approvedRequests = requests.filter((r) => r.status === 'APPROVED' || r.status === 'ASSIGNED').length;

  const statusChart = [
    { name: 'Available', count: donations.filter((d) => d.status === 'AVAILABLE').length },
    { name: 'Reserved', count: donations.filter((d) => d.status === 'RESERVED').length },
    { name: 'Completed', count: completedDonations },
    { name: 'Pending Req', count: pendingRequests },
  ];

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Welcome, {user?.organizationName || user?.fullName || 'Donor'}</h1>
          <p>Share surplus meals quickly and track how your donations help verified NGOs.</p>
        </div>
        <Link to="/donor/create-donation" className="btn btn-primary btn-lg">
          <PlusCircle size={18} />
          Create Donation
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your donation summary..." />
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <StatCard label="Total Donations" value={totalDonations} trend="All-time listings" icon={Package} />
            <StatCard label="Active Donations" value={activeDonations} trend="Open for pickup" icon={Sparkles} tone="blue" />
            <StatCard label="Pending Requests" value={pendingRequests} trend="Needs your review" icon={Clock} tone="amber" />
            <StatCard label="Approved Requests" value={approvedRequests} trend="Ready for volunteer" icon={ClipboardList} tone="purple" />
            <StatCard label="Completed Donations" value={completedDonations} trend="Successfully shared" icon={CheckCircle2} />
          </div>

          <div className="dashboard-grid-2">
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>Donation Status Breakdown</h3>
                  <p>Live overview of your listings and incoming NGO requests</p>
                </div>
              </div>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={statusChart} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4eee6" />
                    <XAxis dataKey="name" tick={{ fill: '#52685a', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#52685a', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #d8e6dc', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                    />
                    <Bar dataKey="count" fill="#2563eb" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>Recent Activities</h3>
                  <p>Latest updates on your surplus food</p>
                </div>
              </div>
              <div className="activity-list">
                {requests.slice(0, 3).map((r) => (
                  <div className="activity-item" key={`r-${r.id}`}>
                    <div className="activity-dot"><ClipboardList size={16} /></div>
                    <div>
                      <div className="activity-text">
                        <strong>{r.ngoName}</strong> requested {r.requestedQuantity} {r.unit} of {r.donationName}
                      </div>
                      <div className="activity-time">{formatDateTime(r.createdAt)} · {r.status}</div>
                    </div>
                  </div>
                ))}
                {donations.slice(0, 2).map((d) => (
                  <div className="activity-item" key={`d-${d.id}`}>
                    <div className="activity-dot"><Package size={16} /></div>
                    <div>
                      <div className="activity-text">
                        Published <strong>{d.foodName}</strong> ({d.quantity} {d.unit})
                      </div>
                      <div className="activity-time">{formatDateTime(d.createdAt)} · {d.status}</div>
                    </div>
                  </div>
                ))}
                {requests.length === 0 && donations.length === 0 && (
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>No recent activity yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <h3>Latest Listings</h3>
                <p>Quickly manage or inspect incoming NGO requests</p>
              </div>
              <Link to="/donor/my-donations" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            {donations.length === 0 ? (
              <EmptyState
                title="No donations published yet"
                description="Publish your first surplus meal listing so nearby verified NGOs can request it."
                action={
                  <Link to="/donor/create-donation" className="btn btn-primary btn-sm">
                    <PlusCircle size={16} /> Create Donation
                  </Link>
                }
              />
            ) : (
              <div className="donations-grid">
                {donations.slice(0, 3).map((d) => (
                  <DonationCard
                    key={d.id}
                    donation={d}
                    onViewDetails={(item) => navigate(`/donor/donations/${item.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
