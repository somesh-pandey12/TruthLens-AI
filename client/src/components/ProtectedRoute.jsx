import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="py-24 text-center text-sm text-slate-500">Loading…</p>;
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}