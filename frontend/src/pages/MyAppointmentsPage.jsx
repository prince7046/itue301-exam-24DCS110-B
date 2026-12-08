import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CalendarPlus,
  CalendarX2,
  CheckCircle2,
  Filter,
  Video,
} from 'lucide-react';
import AppointmentCard from '../components/AppointmentCard';
import CustomSelect from '../components/CustomSelect';
import { useAuth } from '../context/AuthContext';
import { appointmentService } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  // Confirmation modal & cancellation feedback states
  const [confirmTargetNo, setConfirmTargetNo] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const fetchMyAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await appointmentService.getMyAppointments(token);
        setAppointments(res.data.appointments || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyAppointments();
  }, [token, logout, navigate]);

  const handleRequestCancel = (appointmentNo) => {
    setActionMessage('');
    setActionError('');
    setConfirmTargetNo(appointmentNo);
  };

  const handleConfirmCancel = async () => {
    if (!confirmTargetNo) return;
    const targetApt = appointments.find((apt) => apt.appointmentNo === confirmTargetNo);
    if (!targetApt) {
      setConfirmTargetNo(null);
      return;
    }

    setCancelling(true);
    setActionError('');
    try {
      const res = await appointmentService.cancelAppointment(targetApt._id, token);
      const updatedAppointment = res.data.appointment;

      // Update only this appointment in state from server response (no full refetch)
      setAppointments((prev) =>
        prev.map((apt) => (apt._id === updatedAppointment._id ? updatedAppointment : apt))
      );
      setActionMessage(`Appointment #${updatedAppointment.appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(
        err.response?.data?.message || 'Could not cancel the appointment. Please try again.'
      );
    } finally {
      setCancelling(false);
      setConfirmTargetNo(null);
    }
  };

  // Both filters work together on the already fetched appointments array without extra API calls
  const filteredAppointments = appointments.filter((apt) => {
    const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
    const matchesVisitType = visitTypeFilter === 'All' || apt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Track consultation status, filter by visit format, or cancel upcoming slots.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={16} />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {actionMessage && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} />
          <span>{actionMessage}</span>
        </div>
      )}
      {actionError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{actionError}</span>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-controls">
          <CustomSelect
            id="statusFilter"
            label="Status"
            value={statusFilter}
            options={STATUS_OPTIONS}
            onChange={setStatusFilter}
            icon={Filter}
          />
          <CustomSelect
            id="visitTypeFilter"
            label="Visit Type"
            value={visitTypeFilter}
            options={VISIT_TYPE_OPTIONS}
            onChange={setVisitTypeFilter}
            icon={Video}
          />
        </div>

        <span
          className="tabular-nums"
          style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}
        >
          Showing {filteredAppointments.length} of {appointments.length} appointments
        </span>
      </div>

      {loading ? (
        <div className="appointments-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="appointment-card" style={{ gap: '0.9rem' }}>
              <div className="skeleton" style={{ height: 18, width: '40%' }} />
              <div className="skeleton" style={{ height: 22, width: '70%' }} />
              <div className="skeleton" style={{ height: 88, width: '100%' }} />
              <div className="skeleton" style={{ height: 32, width: '50%' }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <CalendarX2 size={26} />
          </div>
          <h3 style={{ color: 'var(--navy-950)', fontSize: '1.1rem' }}>
            No appointments found
          </h3>
          <p style={{ maxWidth: '42ch', fontSize: '0.9rem' }}>
            {appointments.length === 0
              ? "You haven't booked any clinic consultations yet. Reserve your first slot in seconds."
              : 'No appointments match your current filter combination. Try clearing a filter.'}
          </p>
          {appointments.length === 0 ? (
            <Link to="/book" className="btn btn-teal btn-sm" style={{ marginTop: '0.5rem' }}>
              <CalendarPlus size={15} />
              <span>Book Your First Appointment</span>
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: '0.5rem' }}
              onClick={() => {
                setStatusFilter('All');
                setVisitTypeFilter('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((apt, index) => (
            <motion.div
              key={apt._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
            >
              <AppointmentCard
                appointmentNo={apt.appointmentNo}
                doctorName={apt.doctorId?.name || 'Doctor'}
                date={apt.date}
                timeSlot={apt.timeSlot}
                visitType={apt.visitType}
                status={apt.status}
                fee={apt.fee}
                onCancel={handleRequestCancel}
              />
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {confirmTargetNo && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="modal-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Cancel Appointment?</h3>
              <p>
                Are you sure you want to cancel appointment{' '}
                <strong className="tabular-nums">#{confirmTargetNo}</strong>? This time slot
                will be released immediately for other patients.
              </p>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setConfirmTargetNo(null)}
                  disabled={cancelling}
                >
                  Keep Appointment
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleConfirmCancel}
                  disabled={cancelling}
                >
                  {cancelling ? 'Cancelling...' : 'Yes, Cancel Slot'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MyAppointmentsPage;
