import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { appointmentService, doctorService } from '../services/api';
import { getDoctorPortrait } from '../utils/doctorMedia';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '--/--/----';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '--/--/----';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const BookAppointmentPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  // Controlled booking form state
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedResult, setBookedResult] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      setDoctorsLoading(true);
      setDoctorsError('');
      try {
        const [docRes, aptRes] = await Promise.all([
          doctorService.getAllDoctors(),
          appointmentService.getMyAppointments(token),
        ]);
        const list = docRes.data.doctors || [];
        setDoctors(list);
        setMyAppointments(aptRes.data.appointments || []);

        const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setDoctorsError('Unable to load clinic specialists. Please refresh the page.');
      } finally {
        setDoctorsLoading(false);
      }
    };

    loadDashboardData();
  }, [token, logout, navigate]);

  // IMPORTANT: Calculate payable fee during rendering without storing in separate state
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  // Derived real-data dashboard metrics
  const activeAppointments = myAppointments.filter(
    (a) => a.status !== 'cancelled' && a.status !== 'completed'
  );
  const upcomingAppointment = activeAppointments[0] || null;
  const videoCount = myAppointments.filter((a) => a.visitType === 'video').length;
  const availableDoctorsCount = doctors.filter((d) => d.isAvailable).length;
  const recentAppointments = myAppointments.slice(0, 3);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedResult(null);
    setSubmitting(true);

    try {
      const res = await appointmentService.bookAppointment(
        { doctorId, date, timeSlot, visitType },
        token
      );
      const created = res.data.appointment;
      setBookedResult(created);
      setMyAppointments((prev) => [created, ...prev]);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(
        err.response?.data?.message || 'Unable to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Personalized Patient Welcome & Upcoming Spotlight */}
      <section className="patient-welcome-banner">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="welcome-kicker">
            <Sparkles size={14} />
            <span>Patient Care Concierge</span>
          </div>
          <h1 className="welcome-title">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}.
          </h1>
          <p className="welcome-sub">
            Select a specialist below to schedule an in-clinic visit or a 20% discounted video
            consultation with instant slot confirmation.
          </p>
        </div>

        <div className="upcoming-highlight">
          <div className="upcoming-highlight-label">
            <span>Next Scheduled Visit</span>
            <Link
              to="/my-appointments"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                color: '#DDF5F1',
              }}
            >
              <span>Manage all</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          {upcomingAppointment ? (
            <>
              <div className="upcoming-highlight-doc">
                {upcomingAppointment.doctorId?.name || 'Assigned Specialist'}
              </div>
              <div className="upcoming-highlight-meta tabular-nums">
                <span>
                  <Calendar size={13} />
                  {formatDateDDMMYYYY(upcomingAppointment.date)}
                </span>
                <span>
                  <Clock size={13} />
                  {upcomingAppointment.timeSlot}
                </span>
                <span style={{ textTransform: 'capitalize' }}>
                  {upcomingAppointment.visitType === 'video' ? (
                    <Video size={13} />
                  ) : (
                    <MapPin size={13} />
                  )}
                  {upcomingAppointment.visitType}
                </span>
              </div>
            </>
          ) : (
            <div style={{ fontSize: '0.88rem', color: 'rgba(248,247,243,0.78)' }}>
              No upcoming visits yet. Pick a doctor and slot below to book your consultation.
            </div>
          )}
        </div>
      </section>

      {/* Real-Time Patient Statistics */}
      <section className="stats-row" aria-label="Appointment statistics">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Appointments</div>
            <div className="stat-value tabular-nums">{myAppointments.length}</div>
          </div>
          <div className="stat-icon-box navy">
            <Activity size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Active Bookings</div>
            <div className="stat-value tabular-nums">{activeAppointments.length}</div>
          </div>
          <div className="stat-icon-box">
            <Calendar size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Video Visits</div>
            <div className="stat-value tabular-nums">{videoCount}</div>
          </div>
          <div className="stat-icon-box navy">
            <Video size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Doctors Available</div>
            <div className="stat-value tabular-nums">
              {availableDoctorsCount}/{doctors.length}
            </div>
          </div>
          <div className="stat-icon-box">
            <Stethoscope size={20} />
          </div>
        </div>
      </section>

      {doctorsError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{doctorsError}</span>
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}

      {bookedResult && (
        <motion.div
          className="confirmation-card"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="confirmation-icon">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--teal-700)',
                }}
              >
                Appointment Confirmed
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--navy-950)' }}>
                #{bookedResult.appointmentNo} —{' '}
                {bookedResult.doctorId?.name || selectedDoctor?.name}
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {formatDateDDMMYYYY(bookedResult.date)} at {bookedResult.timeSlot} •{' '}
                <span style={{ textTransform: 'capitalize' }}>{bookedResult.visitType}</span> •
                Payable Fee: <strong className="tabular-nums">₹{bookedResult.fee}</strong>
              </div>
            </div>
          </div>

          <Link to="/my-appointments" className="btn btn-teal btn-sm">
            <span>View in My Appointments</span>
            <ArrowRight size={15} />
          </Link>
        </motion.div>
      )}

      {doctorsLoading ? (
        <div className="doctor-discovery-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="surface-card" style={{ padding: '1rem' }}>
              <div className="skeleton" style={{ height: 155, marginBottom: '0.9rem' }} />
              <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 20, width: '80%' }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Doctor Discovery Cards */}
          <div className="section-head">
            <div>
              <h2 className="section-title">1. Choose Your Specialist</h2>
              <p className="section-sub">
                Browse clinic physicians, specializations, and standard consultation fees.
              </p>
            </div>
          </div>

          <div className="doctor-discovery-grid">
            {doctors.map((doc, idx) => {
              const isSelected = doc._id === doctorId;
              return (
                <motion.button
                  key={doc._id}
                  type="button"
                  onClick={() => setDoctorId(doc._id)}
                  className={`doctor-select-card ${isSelected ? 'selected' : ''} ${
                    !doc.isAvailable ? 'unavailable' : ''
                  }`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <div className="doctor-photo-wrap">
                    <img
                      src={getDoctorPortrait(doc, idx)}
                      alt={doc.name}
                      className="doctor-photo"
                    />
                    <span
                      className={`doctor-avail-pill ${
                        doc.isAvailable ? 'is-avail' : 'is-unavail'
                      }`}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: doc.isAvailable ? '#16A6A1' : '#DC2626',
                        }}
                      />
                      <span>{doc.isAvailable ? 'Available' : 'Unavailable'}</span>
                    </span>

                    {isSelected && (
                      <span className="doctor-selected-check" aria-label="Selected">
                        <Check size={15} strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div className="doctor-card-body">
                    <span className="doctor-card-spec">{doc.specialization}</span>
                    <h3 className="doctor-card-name">{doc.name}</h3>
                    <div className="doctor-card-footer">
                      <span style={{ color: 'var(--text-muted)' }}>In-person fee</span>
                      <strong className="tabular-nums" style={{ color: 'var(--navy-950)' }}>
                        ₹{doc.consultationFee}
                      </strong>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Controlled Booking Studio & Live Payable Fee Summary */}
          <div className="section-head">
            <div>
              <h2 className="section-title">2. Select Date, Slot &amp; Visit Mode</h2>
              <p className="section-sub">
                Slots are reserved atomically once confirmed. Video consultations receive 20% off.
              </p>
            </div>
          </div>

          <div className="booking-studio">
            <form onSubmit={handleSubmit} className="surface-card form-stack">
              <div className="form-group">
                <label className="form-label" htmlFor="appointmentDate">
                  Appointment Date
                </label>
                <input
                  id="appointmentDate"
                  type="date"
                  className="form-control"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <span className="form-label">Morning Time Slots</span>
                <div className="slot-grid">
                  {ALLOWED_TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-btn tabular-nums ${timeSlot === slot ? 'selected' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      <Clock size={14} />
                      <span>{slot}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <span className="form-label">Consultation Mode</span>
                <div className="visit-toggle">
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                    onClick={() => setVisitType('in-person')}
                  >
                    <span className="visit-option-icon">
                      <MapPin size={18} />
                    </span>
                    <span>
                      <span className="visit-option-title">In-Person Visit</span>
                      <span className="visit-option-sub">100% of consultation fee</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                    onClick={() => setVisitType('video')}
                  >
                    <span className="visit-option-icon">
                      <Video size={18} />
                    </span>
                    <span>
                      <span className="visit-option-title">Video Consultation</span>
                      <span className="visit-option-sub">80% of fee (20% savings)</span>
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-teal btn-lg"
                disabled={submitting || !doctorId}
                style={{ marginTop: '0.45rem' }}
              >
                <span>
                  {submitting ? 'Confirming Reservation...' : 'Confirm Appointment'}
                </span>
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <aside className="summary-dark-card">
              <div className="summary-dark-title">
                <span>Reservation Summary</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    padding: '0.2rem 0.6rem',
                    borderRadius: 999,
                    background: 'rgba(22, 166, 161, 0.2)',
                    color: '#DDF5F1',
                  }}
                >
                  Live Fee
                </span>
              </div>

              <div className="summary-row">
                <span>Specialist</span>
                <strong>{selectedDoctor ? selectedDoctor.name : 'Not selected'}</strong>
              </div>
              <div className="summary-row">
                <span>Department</span>
                <span>{selectedDoctor ? selectedDoctor.specialization : '-'}</span>
              </div>
              <div className="summary-row">
                <span>Availability</span>
                <span
                  style={{
                    fontWeight: 600,
                    color: selectedDoctor?.isAvailable ? '#5eead4' : '#fca5a5',
                  }}
                >
                  {selectedDoctor
                    ? selectedDoctor.isAvailable
                      ? 'Available'
                      : 'Unavailable'
                    : '-'}
                </span>
              </div>
              <div className="summary-row">
                <span>Date &amp; Time</span>
                <strong className="tabular-nums">
                  {date ? formatDateDDMMYYYY(date) : '-'} • {timeSlot}
                </strong>
              </div>
              <div className="summary-row">
                <span>Visit Type</span>
                <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
              </div>
              <div className="summary-row">
                <span>Standard Fee</span>
                <span className="tabular-nums">
                  ₹{selectedDoctor ? selectedDoctor.consultationFee : 0}
                </span>
              </div>
              {visitType === 'video' && selectedDoctor && (
                <div className="summary-row" style={{ color: '#5eead4' }}>
                  <span>Video Savings (20%)</span>
                  <span className="tabular-nums">
                    -₹{selectedDoctor.consultationFee - payableFee}
                  </span>
                </div>
              )}

              <div className="summary-total">
                <span className="summary-total-label">Payable Fee</span>
                <span className="summary-total-amount tabular-nums">₹{payableFee}</span>
              </div>
            </aside>
          </div>

          {/* Recent Appointment Activity */}
          {recentAppointments.length > 0 && (
            <section className="recent-strip">
              <div className="section-head">
                <div>
                  <h2 className="section-title">Recent Appointment Activity</h2>
                  <p className="section-sub">Your latest scheduled or completed visits.</p>
                </div>
                <Link to="/my-appointments" className="btn btn-outline btn-sm">
                  <span>All Appointments</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="recent-list">
                {recentAppointments.map((apt) => (
                  <div key={apt._id} className="recent-item">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        className="tabular-nums"
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                        }}
                      >
                        #{apt.appointmentNo}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textTransform: 'capitalize',
                          color: 'var(--teal-700)',
                          background: 'var(--teal-100)',
                          padding: '0.15rem 0.55rem',
                          borderRadius: 999,
                        }}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <strong style={{ color: 'var(--navy-950)', fontSize: '0.96rem' }}>
                      {apt.doctorId?.name || 'Specialist'}
                    </strong>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
                    >
                      {formatDateDDMMYYYY(apt.date)} at {apt.timeSlot} • ₹{apt.fee}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </motion.div>
  );
};

export default BookAppointmentPage;
