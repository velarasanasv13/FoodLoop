import React, { useEffect, useMemo, useState } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminService } from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminService.getUsers();
        if (active) setUsers(Array.isArray(res) ? res : res?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load users.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (q && !`${u.fullName} ${u.email} ${u.organizationName || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, search, roleFilter]);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>User Management</h1>
          <p>View and filter registered donors, NGOs, volunteers, and administrators.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        <div className="input-with-icon toolbar-search">
          <span className="input-icon-left"><Search size={17} /></span>
          <input
            className="form-control"
            placeholder="Search by name, email, or organization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="form-control" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="ALL">All Roles</option>
          <option value="ADMIN">ADMIN</option>
          <option value="DONOR">DONOR</option>
          <option value="NGO">NGO</option>
          <option value="VOLUNTEER">VOLUNTEER</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading user directory..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Organization</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.fullName}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className="category-chip" style={{ border: '1px solid var(--fl-border)' }}>{u.role}</span></td>
                  <td>{u.organizationName || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(u.createdAt)}</td>
                  <td><StatusBadge status={u.status || (u.verified ? 'VERIFIED' : 'PENDING_VERIFICATION')} /></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--fl-text-soft)' }}>No users match your filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
