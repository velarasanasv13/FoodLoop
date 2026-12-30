import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { formatDateTime } from '../utils/formatters';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);

  const unreadCount = items.filter((n) => !n.read).length;

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await notificationService.getAll();
        if (active && Array.isArray(data)) setItems(data);
      } catch {
        // Silent when backend isn't running or notifications aren't seeded yet
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const markRead = async (item) => {
    if (item.read) return;
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    try {
      await notificationService.markAsRead(item.id);
    } catch {
      // Keep UI responsive
    }
  };

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notif-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="notif-count">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-dropdown" role="region" aria-label="Notifications list">
          <div className="notif-head">
            <h4>Notifications</h4>
            <span className="status-badge badge-success">{unreadCount} new</span>
          </div>
          <div className="notif-list">
            {loading && items.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.86rem', color: 'var(--fl-text-soft)' }}>
                Loading updates...
              </div>
            ) : items.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.86rem', color: 'var(--fl-text-soft)' }}>
                You're all caught up!
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`notif-item ${item.read ? '' : 'unread'}`}
                  onClick={() => markRead(item)}
                >
                  <span className={`notif-dot ${item.read ? 'read' : ''}`} />
                  <div style={{ flex: 1 }}>
                    <div className="notif-title">{item.title}</div>
                    <div className="notif-msg">{item.message}</div>
                    <div className="notif-time">{formatDateTime(item.createdAt)}</div>
                  </div>
                  {item.read && <Check size={14} color="#6f8577" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
