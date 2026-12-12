import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

function AdminProtectedRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated || !user || !user.isActive) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/profile" replace />;
  }

  return children || <Outlet />;
}

export default AdminProtectedRoute;
