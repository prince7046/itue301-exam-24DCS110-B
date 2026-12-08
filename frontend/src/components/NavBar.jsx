import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  ClipboardList,
  LogOut,
  Menu,
  Stethoscope,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import { getInitials } from '../utils/doctorMedia';

const NavBar = () => {
  const { user, role, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) return null;

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={role === 'doctor' ? '/doctor' : '/book'}
          onClick={() => setMobileOpen(false)}
          aria-label="MediSlot Home"
        >
          <BrandLogo variant="light" />
        </Link>

        <nav className="nav-links" aria-label="Main Navigation">
          {role === 'patient' && (
            <>
              <Link to="/book" className={isActive('/book')}>
                <CalendarPlus size={16} />
                <span>Dashboard &amp; Book</span>
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                <ClipboardList size={16} />
                <span>My Appointments</span>
              </Link>
            </>
          )}
          {role === 'doctor' && (
            <Link to="/doctor" className={isActive('/doctor')}>
              <Stethoscope size={16} />
              <span>Doctor Panel</span>
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          <div className="user-pill">
            <span className="user-avatar-dot">{getInitials(user?.name || 'U')}</span>
            <span>{user?.name || 'User'}</span>
            <span className="role-chip">{role}</span>
          </div>
          <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mobile-drawer-links">
              {role === 'patient' && (
                <>
                  <Link
                    to="/book"
                    className={isActive('/book')}
                    onClick={() => setMobileOpen(false)}
                  >
                    <CalendarPlus size={16} />
                    <span>Dashboard &amp; Book</span>
                  </Link>
                  <Link
                    to="/my-appointments"
                    className={isActive('/my-appointments')}
                    onClick={() => setMobileOpen(false)}
                  >
                    <ClipboardList size={16} />
                    <span>My Appointments</span>
                  </Link>
                </>
              )}
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={isActive('/doctor')}
                  onClick={() => setMobileOpen(false)}
                >
                  <Stethoscope size={16} />
                  <span>Doctor Panel</span>
                </Link>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '0.5rem',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div className="user-pill">
                <span className="user-avatar-dot">{getInitials(user?.name || 'U')}</span>
                <span>{user?.name || 'User'}</span>
                <span className="role-chip">{role}</span>
              </div>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default NavBar;
