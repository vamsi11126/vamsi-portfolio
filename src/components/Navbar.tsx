import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SITE } from '../data/site';

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/projects', label: 'Projects' },
  { path: '/writing', label: 'Writing' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export function Navbar() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="topbar-wrap">
      <header className="topbar">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          {SITE.brand}
          <span>.</span>
        </Link>

        <nav className="nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link${active ? ' active' : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="availability">
          <i className="dot pulse" />
          {SITE.availability}
        </div>

        <button
          className="menu-btn"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={14} /> : <Menu size={14} />}
          {open ? 'Close' : 'Menu'}
        </button>

        <AnimatePresence>
          {open && (
            <motion.nav
              className="mobile-drawer"
              aria-label="Mobile"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={isActive(item.path) ? 'active' : ''}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
