import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import EditUser from './pages/admin/EditUser';
import UserDetails from './pages/admin/UserDetails';
import Users from './pages/admin/Users';
import ChangePassword from './pages/user/ChangePassword';
import EditProfile from './pages/user/EditProfile';
import Login from './pages/user/Login';
import Profile from './pages/user/Profile';
import Register from './pages/user/Register';

function RootRedirect() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Navigate
      to={user.role === 'admin' ? '/admin/dashboard' : '/profile'}
      replace
    />
  );
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const isAdminPanelRoute =
    isAuthenticated &&
    user?.role === 'admin' &&
    location.pathname.startsWith('/admin') &&
    location.pathname !== '/admin/login';

  return (
    <div className="app-shell">
      <Navbar
        showSidebarToggle={isAdminPanelRoute}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="app-body">
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/edit-profile" element={<EditProfile />} />
            <Route path="/change-password" element={<ChangePassword />} />
          </Route>

          <Route element={<AdminProtectedRoute />}>
            <Route
              element={
                <AdminLayout
                  sidebarOpen={sidebarOpen}
                  onCloseSidebar={() => setSidebarOpen(false)}
                />
              }
            >
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/users/:id" element={<UserDetails />} />
              <Route path="/admin/edit-user/:id" element={<EditUser />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
