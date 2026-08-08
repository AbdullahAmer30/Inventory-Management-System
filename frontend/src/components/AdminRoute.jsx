import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps PrivateRoute-protected pages that should only be reachable by admins.
// Staff who navigate here directly are bounced back to the dashboard.
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

export default AdminRoute;
