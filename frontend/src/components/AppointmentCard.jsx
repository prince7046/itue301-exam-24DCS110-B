import { Calendar, Clock, MapPin, Video, XCircle } from 'lucide-react';

// Required status-to-colour map: booked=blue, checked-in=teal, in-consultation=orange, completed=green, cancelled=grey
const STATUS_COLOR_MAP = {
  booked: { background: '#dbeafe', color: '#1d4ed8', dot: '#2563eb' }, // blue
  'checked-in': { background: '#ddf5f1', color: '#118480', dot: '#16a6a1' }, // teal
  'in-consultation': { background: '#ffedd5', color: '#c2410c', dot: '#ea580c' }, // orange
  completed: { background: '#dcfce7', color: '#15803d', dot: '#16a34a' }, // green
  cancelled: { background: '#e2e8f0', color: '#475569', dot: '#64748b' }, // grey
};

/**
 * Formats an ISO date string or Date object strictly as DD/MM/YYYY using UTC date parts.
 */
const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '--/--/----';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '--/--/----';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Reusable presentational appointment card.
 * Does not call APIs directly; delegates cancellation to onCancel(appointmentNo).
 */
const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const statusColors = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="appointment-card">
      <div>
        <div className="apt-card-top">
          <div>
            <div className="apt-number tabular-nums">#{appointmentNo}</div>
            <h3 className="apt-doctor">{doctorName}</h3>
          </div>
          <div className="badge-group">
            {visitType === 'video' && (
              <span className="video-tag">
                <Video size={11} />
                <span>VIDEO</span>
              </span>
            )}
            <span
              className="status-pill"
              style={{
                backgroundColor: statusColors.background,
                color: statusColors.color,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: statusColors.dot,
                }}
              />
              <span>{status}</span>
            </span>
          </div>
        </div>

        <div className="apt-details" style={{ marginTop: '0.95rem' }}>
          <div>
            <span className="apt-detail-label">
              <Calendar size={12} />
              <span>Date</span>
            </span>
            <span className="apt-detail-val tabular-nums">{formatDateDDMMYYYY(date)}</span>
          </div>
          <div>
            <span className="apt-detail-label">
              <Clock size={12} />
              <span>Time Slot</span>
            </span>
            <span className="apt-detail-val tabular-nums">{timeSlot}</span>
          </div>
          <div>
            <span className="apt-detail-label">
              {visitType === 'video' ? <Video size={12} /> : <MapPin size={12} />}
              <span>Visit Type</span>
            </span>
            <span className="apt-detail-val" style={{ textTransform: 'capitalize' }}>
              {visitType}
            </span>
          </div>
          <div>
            <span className="apt-detail-label">Consultation Fee</span>
            <span className="apt-detail-val tabular-nums">₹{fee}</span>
          </div>
        </div>
      </div>

      <div className="apt-card-footer">
        <div>
          <span className="apt-fee-label">Consultation Total</span>
          <span className="apt-fee tabular-nums">₹{fee}</span>
        </div>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            <XCircle size={14} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
