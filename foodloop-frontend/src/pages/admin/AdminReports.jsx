import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Leaf, Globe2, Clock, Heart, AlertCircle } from 'lucide-react';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getReports();
        if (active) setReport(res);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load analytics reports.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner label="Generating analytics reports..." />;

  const summary = report?.impactSummary || {};
  const monthly = report?.monthlyAnalytics || [];

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Reports &amp; Analytics</h1>
          <p>Measure rescued meal volume, sustainability gains, and delivery efficiency.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}><AlertCircle size={18} /><span>{error}</span></div>}

      <div className="stats-grid">
        <StatCard label="Total Meals Saved" value={(summary.totalMealsSaved ?? 0).toLocaleString('en-IN')} icon={Heart} />
        <StatCard label="CO₂ Avoided (kg)" value={(summary.co2AvoidedKg ?? 0).toLocaleString('en-IN')} icon={Leaf} tone="blue" />
        <StatCard label="Active Cities" value={summary.activeCities ?? 0} icon={Globe2} tone="purple" />
        <StatCard label="On-Time Delivery Rate" value={`${summary.onTimeDeliveryRate ?? 0}%`} icon={Clock} tone="amber" />
      </div>

      <div className="dashboard-grid-equal">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Meals Rescued per Month</h3>
              <p>Cumulative growth in redistributed surplus portions</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={monthly} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce7f5" />
                <XAxis dataKey="month" tick={{ fill: '#4b6182', fontSize: 12 }} />
                <YAxis tick={{ fill: '#4b6182', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgba(37,99,235,0.18)' }} />
                <Bar dataKey="meals" fill="#2563eb" radius={[8, 8, 0, 0]} name="Meals Rescued" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>Donations vs Completed Deliveries</h3>
              <p>Operational fulfillment rate trend</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={monthly} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce7f5" />
                <XAxis dataKey="month" tick={{ fill: '#4b6182', fontSize: 12 }} />
                <YAxis tick={{ fill: '#4b6182', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgba(37,99,235,0.18)' }} />
                <Legend wrapperStyle={{ fontSize: '0.82rem' }} />
                <Line type="monotone" dataKey="donations" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} name="Donations" />
                <Line type="monotone" dataKey="deliveries" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} name="Deliveries" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
