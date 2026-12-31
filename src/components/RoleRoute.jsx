import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';

export default function RoleRoute({ allowedRoles = [], children }) {
  const { user } = useContext(UserContext);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const role = user.role || 'user';
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
