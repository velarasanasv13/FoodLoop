import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { demoMode, logout, user } = useAuth();
  const navigate = useNavigate();

  const exitDemo = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        {demoMode && (
          <div className="demo-banner" role="status">
            <span>
              <strong>Preview Mode</strong> — Showing sample activity.
            </span>
            <button type="button" onClick={exitDemo}>
              Exit Preview
            </button>
          </div>
        )}

        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h2 className="topbar-title">{title}</h2>
          </div>

          <div className="topbar-right">
            <span className="status-badge badge-success" style={{ display: 'inline-flex' }}>
              {user?.organizationName || user?.role}
            </span>
            <NotificationBell />
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
