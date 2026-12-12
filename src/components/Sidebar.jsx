import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';
import {
  CloseIcon,
  DashboardIcon,
  LogoutIcon,
  UserIcon,
  UsersIcon,
} from './Icons';

function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    onClose?.();
    navigate('/admin/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div>
            <p className="sidebar-eyebrow">Administration</p>
            <h2 className="sidebar-title">Control Panel</h2>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Admin sidebar navigation">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
            onClick={onClose}
          >
            <span className="sidebar-link-icon">
              <DashboardIcon />
            </span>
            <span>Dashboard Overview</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
            onClick={onClose}
          >
            <span className="sidebar-link-icon">
              <UsersIcon />
            </span>
            <span>User Management</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
            onClick={onClose}
          >
            <span className="sidebar-link-icon">
              <UserIcon />
            </span>
            <span>My Admin Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-account-card">
            <p className="sidebar-account-label">Signed in as</p>
            <p className="sidebar-account-name">{user?.name}</p>
            <p className="sidebar-account-email">{user?.email}</p>
          </div>
          <button
            type="button"
            className="sidebar-signout-btn"
            onClick={handleLogout}
          >
            <LogoutIcon size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
