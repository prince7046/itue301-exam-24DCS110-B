import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShieldCheck,
  Stethoscope,
  ToggleLeft,
  ToggleRight,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { appointmentService, doctorService } from '../services/api';
import { getInitials } from '../utils/doctorMedia';

const NEXT_STATUS_LABEL = {
  booked: { next: 'checked-in', label: 'Check In' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Complete Visit' },
};

const STATUS_BADGE_STYLE = {
  booked: { bg: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { bg: '#ddf5f1', color: '#118480' },
  'in-consultation': { bg: '#ffedd5', color: '#c2410c' },
  completed: { bg: '#dcfce7', color: '#15803d' },
  cancelled: { bg: '#e2e8f0', color: '#475569' },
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

const DoctorPanel = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'availability' | 'profile'
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDoctorWorkspace = async () => {
      setLoading(true);
      setError('');
      try {
        const [docRes, aptRes] = await Promise.all([
          doctorService.getAllDoctors(),
          appointmentService.getAllAppointments(token),
        ]);
        setDoctors(docRes.data.doctors || []);
        setAppointments(aptRes.data.appointments || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.response?.data?.message || 'Unable to load doctor workspace.');
      } finally {
        setLoading(false);
      }
    };

    loadDoctorWorkspace();
  }, [token, logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setFeedback('');
    setError('');
    try {
      const res = await doctorService.updateDoctor(
        doctor._id,
        { isAvailable: !doctor.isAvailable },
        token
      );
      const updated = res.data.doctor;
      setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      setFeedback(
        `${updated.name} is now marked as ${updated.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to update doctor availability.');
    }
  };

  const handleAdvanceStatus = async (appointment, nextStatus) => {
    setFeedback('');
    setError('');
    try {
      const res = await appointmentService.updateAppointmentStatus(
        appointment._id,
        nextStatus,
        token
      );
      const updated = res.data.appointment;
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      setFeedback(`Appointment #${updated.appointmentNo} moved to '${updated.status}'.`);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to update appointment status.');
    }
  };

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const inProgressCount = appointments.filter(
    (a) => a.status === 'checked-in' || a.status === 'in-consultation'
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const availableDocsCount = doctors.filter((d) => d.isAvailable).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Clinical workspace for managing physician availability and patient consultation
            stages.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="doctor-layout">
        {/* Clinical Dark Sidebar */}
        <aside className="doctor-sidebar">
          <div className="doctor-profile-box">
            <div className="doctor-profile-avatar">{getInitials(user?.name || 'DR')}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {user?.name || 'Attending Physician'}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--teal-100)' }}>
                {user?.email || 'doctor@medislot.com'}
              </div>
            </div>
          </div>

          <div className="doctor-sidebar-nav" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'queue'}
              className={`sidebar-nav-btn ${activeTab === 'queue' ? 'active' : ''}`}
              onClick={() => setActiveTab('queue')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                <ClipboardList size={16} />
                <span>Appointment Queue</span>
              </span>
              <span className="sidebar-count tabular-nums">{appointments.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'availability'}
              className={`sidebar-nav-btn ${activeTab === 'availability' ? 'active' : ''}`}
              onClick={() => setActiveTab('availability')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                <Stethoscope size={16} />
                <span>Doctor Availability</span>
              </span>
              <span className="sidebar-count tabular-nums">
                {availableDocsCount}/{doctors.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`sidebar-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                <ShieldCheck size={16} />
                <span>Doctor Profile</span>
              </span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <div>
          <div className="stats-row" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div>
                <div className="stat-label">Waiting (Booked)</div>
                <div className="stat-value tabular-nums">{bookedCount}</div>
              </div>
              <div className="stat-icon-box navy">
                <Clock size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Active Visits</div>
                <div className="stat-value tabular-nums">{inProgressCount}</div>
              </div>
              <div className="stat-icon-box">
                <Activity size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Completed</div>
                <div className="stat-value tabular-nums">{completedCount}</div>
              </div>
              <div className="stat-icon-box">
                <CalendarCheck2 size={20} />
              </div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Available Staff</div>
                <div className="stat-value tabular-nums">
                  {availableDocsCount}/{doctors.length}
                </div>
              </div>
              <div className="stat-icon-box navy">
                <UserCheck size={20} />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="surface-card loading-box">
              <div className="spinner" />
              <p>Loading doctor tools...</p>
            </div>
          ) : (
            <>
              {activeTab === 'queue' && (
                <section>
                  <div className="section-head">
                    <div>
                      <h2 className="section-title">Patient Appointment Queue</h2>
                      <p className="section-sub">
                        Advance appointments strictly forward: Booked → Checked-In →
                        In-Consultation → Completed.
                      </p>
                    </div>
                  </div>

                  {appointments.length === 0 ? (
                    <div className="empty-state">
                      <p>
                        Status update queue placeholder: No appointments are currently in the
                        queue. Once patients book slots, they will appear here for live
                        consultation workflow updates.
                      </p>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Appointment #</th>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Date &amp; Slot</th>
                            <th>Visit</th>
                            <th>Status</th>
                            <th>Next Stage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map((apt) => {
                            const nextAction = NEXT_STATUS_LABEL[apt.status];
                            const badge = STATUS_BADGE_STYLE[apt.status] || STATUS_BADGE_STYLE.cancelled;
                            return (
                              <tr key={apt._id}>
                                <td className="tabular-nums" style={{ fontWeight: 700 }}>
                                  #{apt.appointmentNo}
                                </td>
                                <td>{apt.patientId?.name || 'Patient'}</td>
                                <td>{apt.doctorId?.name || 'Doctor'}</td>
                                <td className="tabular-nums">
                                  {formatDateDDMMYYYY(apt.date)} • {apt.timeSlot}
                                </td>
                                <td style={{ textTransform: 'capitalize' }}>{apt.visitType}</td>
                                <td>
                                  <span
                                    className="status-pill"
                                    style={{ background: badge.bg, color: badge.color }}
                                  >
                                    {apt.status}
                                  </span>
                                </td>
                                <td>
                                  {nextAction ? (
                                    <button
                                      type="button"
                                      className="btn btn-teal btn-sm"
                                      onClick={() => handleAdvanceStatus(apt, nextAction.next)}
                                    >
                                      <span>{nextAction.label}</span>
                                      <ArrowRight size={14} />
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                      Completed / Closed
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {activeTab === 'availability' && (
                <section>
                  <div className="section-head">
                    <div>
                      <h2 className="section-title">Doctor Availability Status</h2>
                      <p className="section-sub">
                        Toggling availability immediately updates MongoDB and invalidates the
                        cached doctors list.
                      </p>
                    </div>
                  </div>

                  <div className="doctor-avail-grid">
                    {doctors.map((doc) => (
                      <div key={doc._id} className="doctor-avail-card">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--navy-950)' }}>
                            {doc.name}
                          </div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                            {doc.specialization} • ₹{doc.consultationFee}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: '0.5rem',
                            borderTop: '1px solid var(--border-subtle)',
                          }}
                        >
                          <span
                            className="status-pill"
                            style={{
                              backgroundColor: doc.isAvailable ? '#ddf5f1' : '#fef2f2',
                              color: doc.isAvailable ? '#118480' : '#dc2626',
                            }}
                          >
                            {doc.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleAvailability(doc)}
                          >
                            {doc.isAvailable ? (
                              <ToggleRight size={16} color="#16A6A1" />
                            ) : (
                              <ToggleLeft size={16} />
                            )}
                            <span>Toggle</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'profile' && (
                <section className="surface-card">
                  <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                    Attending Doctor Account
                  </h2>
                  <div className="apt-details" style={{ maxWidth: 540 }}>
                    <div>
                      <span className="apt-detail-label">Name</span>
                      <span className="apt-detail-val">{user?.name || 'Doctor'}</span>
                    </div>
                    <div>
                      <span className="apt-detail-label">Role</span>
                      <span className="apt-detail-val" style={{ textTransform: 'capitalize' }}>
                        {user?.role || 'doctor'}
                      </span>
                    </div>
                    <div>
                      <span className="apt-detail-label">Email</span>
                      <span className="apt-detail-val">{user?.email || '-'}</span>
                    </div>
                    <div>
                      <span className="apt-detail-label">Phone</span>
                      <span className="apt-detail-val tabular-nums">{user?.phone || '-'}</span>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default DoctorPanel;
