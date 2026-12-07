
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export function ProtectedRoute({ children, allowedRole = 'ADMIN' }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>Verificando acesso...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}
