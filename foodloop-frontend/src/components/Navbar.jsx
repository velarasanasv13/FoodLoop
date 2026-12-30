import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, ArrowUpRight } from 'lucide-react';
import FoodLoopLogo from './FoodLoopLogo';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const { isAuthenticated, dashboardHome, logout, demoMode } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [pillStyle, setPillStyle] = useState({ width: 0, x: 0, opacity: 0 });

  const linkRefs = useRef([]);
  const navWrapRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const activeIdx = NAV_ITEMS.findIndex((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const updatePill = () => {
      const el = targetIdx >= 0 ? linkRefs.current[targetIdx] : null;
      const wrap = navWrapRef.current;
      if (el && wrap) {
        setPillStyle({
          width: el.offsetWidth,
          x: el.offsetLeft,
          opacity: 1,
        });
      } else {
        setPillStyle((p) => ({ ...p, opacity: 0 }));
      }
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [targetIdx, location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <div className={`navbar-outer ${scrolled ? 'scrolled' : ''} ${demoMode ? 'has-banner' : ''}`}>
      {demoMode && (
        <div className="demo-banner" role="status" style={{ pointerEvents: 'auto', borderRadius: 999, width: 'min(100%, 1180px)', margin: '0 auto 0.5rem' }}>
          <span>
            <strong>Preview Mode</strong> — Exploring FoodLoop with sample activity.
          </span>
          <button type="button" onClick={handleLogout}>
            Exit Preview
          </button>
        </div>
      )}

      <header className="navbar-island">
          <Link to="/" onClick={() => setMenuOpen(false)} aria-label="FoodLoop home">
            <FoodLoopLogo inverted size="sm" />
          </Link>

          <nav
            ref={navWrapRef}
            className="nav-links-morph"
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <span
              className="nav-sliding-pill"
              aria-hidden="true"
              style={{
                width: `${pillStyle.width}px`,
                transform: `translateX(${pillStyle.x}px)`,
                opacity: pillStyle.opacity,
              }}
            />
            {NAV_ITEMS.map((item, idx) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                ref={(node) => {
                  linkRefs.current[idx] = node;
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                className={({ isActive }) =>
                  `nav-link ${isActive && hoveredIdx === null ? 'active' : hoveredIdx === idx ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <NotificationBell />
                <Link to={dashboardHome} className="btn btn-primary btn-sm">
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                  <ArrowUpRight size={15} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Animated Scroll Progress Ribbon */}
          <div className="nav-scroll-track" aria-hidden="true">
            <div className="nav-scroll-fill" style={{ width: `${scrollPct}%` }} />
          </div>
        </header>

        {menuOpen && (
          <div className="mobile-drawer" role="menu">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
            <div className="mobile-drawer-actions">
              {isAuthenticated ? (
                <>
                  <Link to={dashboardHome} className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                  <button type="button" className="btn btn-glass-dark btn-sm" onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-glass-dark btn-sm" onClick={() => setMenuOpen(false)}>
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
