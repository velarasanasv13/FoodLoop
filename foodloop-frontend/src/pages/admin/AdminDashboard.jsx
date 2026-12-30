import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UtensilsCrossed,
  HeartHandshake,
  Truck,
  Package,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';

const PIE_COLORS = ['#2563eb', '#0ea5e9', '#f59e0b', '#10b981', '#6366f1'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load admin dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;

  const stats = data || {};
  const monthly = stats.monthlyAnalytics || [];
  const categories = stats.categoryBreakdown || [];
  const activities = stats.recentActivities || [];

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Admin Command Center</h1>
          <p>Platform-wide overview of donors, verified NGOs, volunteers, and rescued meals.</p>
        </div>
        <Link to="/admin/ngo-verification" className="btn btn-primary">
          <ShieldCheck size={17} /> Review NGO Queue
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        <StatCard label="Total Users" value={stats.totalUsers ?? 0} icon={Users} />
        <StatCard label="Total Donors" value={stats.totalDonors ?? 0} icon={UtensilsCrossed} tone="blue" />
        <StatCard label="Total NGOs" value={stats.totalNgos ?? 0} icon={HeartHandshake} tone="purple" />
        <StatCard label="Total Volunteers" value={stats.totalVolunteers ?? 0} icon={Truck} />
        <StatCard label="Total Donations" value={stats.totalDonations ?? 0} icon={Package} />
        <StatCard label="Pending NGO Verifications" value={stats.pendingNgoVerifications ?? 0} icon={ShieldCheck} tone="amber" />
        <StatCard label="Completed Deliveries" value={stats.completedDeliveries ?? 0} icon={CheckCircle2} />
      </div>

      <div className="dashboard-grid-2">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Donation &amp; Delivery Analytics</h3>
              <p>Monthly trend across the FoodLoop network</p>
            </div>
            <Link to="/admin/reports" className="btn btn-ghost btn-sm">
              Full Reports <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={monthly} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="flGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce7f5" />
                <XAxis dataKey="month" tick={{ fill: '#4b6182', fontSize: 12 }} />
                <YAxis tick={{ fill: '#4b6182', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgba(37,99,235,0.18)' }} />
                <Area type="monotone" dataKey="donations" stroke="#2563eb" strokeWidth={2.5} fill="url(#flGreen)" name="Donations" />
                <Area type="monotone" dataKey="deliveries" stroke="#f59e0b" strokeWidth={2.2} fill="transparent" name="Deliveries" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Donations by Category</h3>
              <p>Distribution of surplus food types</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={categories} dataKey="value" nameKey="name" cx="50%" cy="46%" innerRadius={58} outerRadius={92} paddingAngle={3}>
                  {categories.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '0.82rem' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Recent Platform Activities</h3>
            <p>Live events from donors, NGOs, and volunteers</p>
          </div>
          <Link to="/admin/users" className="btn btn-secondary btn-sm">
            Manage Users <ArrowRight size={14} />
          </Link>
        </div>
        <div className="activity-list">
          {activities.map((a) => (
            <div key={a.id} className="activity-item">
              <div className="activity-dot">
                {a.type === 'verify' ? <ShieldCheck size={16} /> : a.type === 'delivery' ? <Truck size={16} /> : <Package size={16} />}
              </div>
              <div>
                <div className="activity-text">{a.text}</div>
                <div className="activity-time">{a.time}</div>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>No recent activity yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
