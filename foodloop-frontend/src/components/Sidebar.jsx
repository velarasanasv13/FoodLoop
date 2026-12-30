import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  Search,
  ClipboardList,
  Truck,
  CheckSquare,
  Users,
  ShieldCheck,
  BarChart3,
  LogOut,
  X,
  Home,
} from 'lucide-react';
import FoodLoopLogo from './FoodLoopLogo';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

const NAV_CONFIG = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/ngo-verification', label: 'NGO Verification', icon: ShieldCheck },
    { to: '/admin/donations', label: 'Donations', icon: Package },
    { to: '/admin/requests', label: 'Requests', icon: ClipboardList },
    { to: '/admin/volunteers', label: 'Volunteers', icon: Truck },
    { to: '/admin/deliveries', label: 'Deliveries', icon: CheckSquare },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  ],
  DONOR: [
    { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/donor/create-donation', label: 'Create Donation', icon: PlusCircle },
    { to: '/donor/my-donations', label: 'My Donations', icon: Package },
  ],
  NGO: [
    { to: '/ngo/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/ngo/browse-donations', label: 'Find Donations', icon: Search },
    { to: '/ngo/requests', label: 'My Requests', icon: ClipboardList },
  ],
  VOLUNTEER: [
    { to: '/volunteer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/volunteer/available-tasks', label: 'Available Tasks', icon: Package },
    { to: '/volunteer/my-deliveries', label: 'My Deliveries', icon: Truck },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const links = NAV_CONFIG[role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Dashboard navigation">
        <div className="sidebar-head">
          <Link to="/" onClick={onClose}>
            <FoodLoopLogo inverted size="sm" />
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <span className="sidebar-role-pill">{role} Portal</span>

        <nav className="sidebar-nav">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <Link to="/" className="sidebar-link" onClick={onClose} style={{ marginTop: '0.5rem' }}>
            <Home size={18} />
            <span>Public Home</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{getInitials(user?.fullName || user?.organizationName)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.fullName || 'FoodLoop User'}</div>
              <div className="sidebar-user-email">{user?.email}</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
