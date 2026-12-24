import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homePathForRole, normalizeRole } from '../context/authUtils';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const userRole = normalizeRole(user.role);

  if (requiredRole && userRole !== normalizeRole(requiredRole)) {
    return <Navigate to={homePathForRole(userRole)} replace />;
  }

  return children;
}
