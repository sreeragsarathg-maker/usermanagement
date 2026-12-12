import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/useTheme';
import { logout } from '../redux/authSlice';
import Avatar from './Avatar';
import { LogoutIcon, MenuIcon, MoonIcon, SunIcon } from './Icons';

function Navbar({ onToggleSidebar, showSidebarToggle = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    const wasAdmin = user?.role === 'admin';
    dispatch(logout());
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          {showSidebarToggle && (
            <button
              type="button"
              className="btn-icon sidebar-toggle-btn"
              onClick={onToggleSidebar}
              aria-label="Toggle admin navigation"
            >
              <MenuIcon />
            </button>
          )}
          <Link
            to={
              isAuthenticated
                ? user?.role === 'admin'
                  ? '/admin/dashboard'
                  : '/profile'
                : '/login'
            }
            className="navbar-brand"
          >
            <img
              src="/logo.png"
              alt="UserPortal logo"
              className="brand-logo"
            />
            <span className="brand-text">UserPortal</span>
          </Link>
        </div>

        <nav className="navbar-links" aria-label="Main navigation">
          {!isAuthenticated ? (
            <>
              <NavLink to="/login" className="nav-link">
                Login
              </NavLink>
              <NavLink to="/register" className="nav-link">
                Register
              </NavLink>
              <NavLink to="/admin/login" className="nav-link nav-link-bordered">
                Admin Login
              </NavLink>
            </>
          ) : (
            <>
              {user?.role === 'admin' ? (
                <>
                  <NavLink to="/admin/dashboard" className="nav-link">
                    Dashboard
                  </NavLink>
                  <NavLink to="/admin/users" className="nav-link">
                    Users
                  </NavLink>
                  <NavLink to="/profile" className="nav-link">
                    My Profile
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/profile" className="nav-link">
                    Profile
                  </NavLink>
                  <NavLink to="/edit-profile" className="nav-link">
                    Edit Profile
                  </NavLink>
                  <NavLink to="/change-password" className="nav-link">
                    Password
                  </NavLink>
                </>
              )}
            </>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <MoonIcon size={15} /> : <SunIcon size={15} />}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          {isAuthenticated && (
            <div className="navbar-user">
              <Avatar src={user?.profilePicture} name={user?.name} size="sm" />
              <div className="navbar-user-meta">
                <span className="navbar-user-name">{user?.name}</span>
                <span className="navbar-user-role">{user?.role}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                <LogoutIcon size={14} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
