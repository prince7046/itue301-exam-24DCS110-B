import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guards routes based on authentication and optional allowedRoles.
 * - Unauthenticated users are redirected to '/'.
 * - Logged-in users without the required role (e.g. non-doctor accessing /doctor)
 *   are redirected to '/my-appointments'.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
};

export default ProtectedRoute;
