import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import BrandLogo from '../components/BrandLogo';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleQuickFill = (email, password) => {
    setMode('login');
    setError('');
    setFormData((prev) => ({ ...prev, email, password }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response =
        mode === 'login'
          ? await authService.login({
              email: formData.email,
              password: formData.password,
            })
          : await authService.register({
              name: formData.name,
              email: formData.email,
              password: formData.password,
              phone: formData.phone,
            });

      const { user, token: authToken } = response.data;
      login(user, authToken);

      if (user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Authentication failed. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      {/* Left Cinematic Healthcare Editorial Panel */}
      <section className="login-hero">
        <img
          src="/images/hero-clinic.jpg"
          alt="Modern MediSlot clinical lounge"
          className="login-hero-bg"
        />
        <div className="login-hero-scrim" />

        <motion.div
          className="login-hero-content"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <BrandLogo variant="dark" size="lg" />
        </motion.div>

        <motion.div
          className="login-hero-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="hero-eyebrow">
            <ShieldCheck size={14} />
            <span>Accredited Specialist Network</span>
          </span>
          <h1 className="hero-headline">
            Precision care, <em>effortlessly</em> scheduled.
          </h1>
          <p className="hero-subcopy">
            Connect with board-certified specialists for calm in-clinic visits or private
            video consultations—with transparent pricing and instant slot confirmation.
          </p>
        </motion.div>

        <motion.div
          className="hero-trust-strip"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <div className="trust-item-val">20% Off</div>
            <div className="trust-item-label">Video consultations</div>
          </div>
          <div>
            <div className="trust-item-val">Zero Overlap</div>
            <div className="trust-item-label">Real-time slot guard</div>
          </div>
          <div>
            <div className="trust-item-val">Instant Sync</div>
            <div className="trust-item-label">Live clinical status</div>
          </div>
        </motion.div>
      </section>

      {/* Right Refined Auth Form Surface */}
      <section className="login-panel">
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="login-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`login-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => handleModeSwitch('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`login-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => handleModeSwitch('register')}
            >
              Patient Register
            </button>
          </div>

          <h2 className="login-card-title">
            {mode === 'login' ? 'Welcome back' : 'Create patient profile'}
          </h2>
          <p className="login-card-subtitle">
            {mode === 'login'
              ? 'Access your appointments, live slots, and care history.'
              : 'Register in seconds to schedule your first consultation.'}
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">
                    Full Name
                  </label>
                  <div className="input-wrap">
                    <UserIcon size={16} className="input-icon" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      className="form-control has-icon"
                      placeholder="Riya Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Phone Number (10 digits)
                  </label>
                  <div className="input-wrap">
                    <Phone size={16} className="input-icon" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      pattern="\d{10}"
                      maxLength={10}
                      className="form-control has-icon"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-control has-icon"
                  placeholder="you@medislot.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  minLength={6}
                  className="form-control has-icon"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.35rem' }}
              disabled={loading}
            >
              <span>
                {loading
                  ? 'Authenticating...'
                  : mode === 'login'
                  ? 'Continue to MediSlot'
                  : 'Create Patient Account'}
              </span>
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="demo-credentials">
            <div className="demo-credentials-head">Quick Fill Seeded Accounts</div>
            <div className="demo-quick-row">
              <button
                type="button"
                className="demo-fill-btn"
                onClick={() => handleQuickFill('patient@medislot.com', 'password123')}
              >
                <span className="demo-fill-role">Patient Portal</span>
                <span className="demo-fill-email">patient@medislot.com</span>
              </button>
              <button
                type="button"
                className="demo-fill-btn"
                onClick={() => handleQuickFill('doctor@medislot.com', 'password123')}
              >
                <span className="demo-fill-role">Doctor Panel</span>
                <span className="demo-fill-email">doctor@medislot.com</span>
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default LoginPage;
