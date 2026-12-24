import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homePathForRole } from '../context/authUtils';

export default function GuestRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return children;
  }

  return <Navigate to={homePathForRole(user.role)} replace />;
}
