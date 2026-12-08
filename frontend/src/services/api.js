import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
};

export const doctorService = {
  getAllDoctors: () => api.get('/doctors'),
  updateDoctor: (id, payload, token) =>
    api.patch(`/doctors/${id}`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export const appointmentService = {
  bookAppointment: (payload, token) =>
    api.post('/appointments', payload, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  getMyAppointments: (token) =>
    api.get('/appointments/my', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  getAllAppointments: (token) =>
    api.get('/appointments', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  cancelAppointment: (id, token) =>
    api.patch(
      `/appointments/${id}/cancel`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    ),
  updateAppointmentStatus: (id, status, token) =>
    api.patch(
      `/appointments/${id}/status`,
      { status },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    ),
};

export default api;
