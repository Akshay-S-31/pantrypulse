import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loading } from './States.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  // Remember the requested page so login can return to it.
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
