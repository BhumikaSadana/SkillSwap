import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Status from './Status';

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <Status loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}