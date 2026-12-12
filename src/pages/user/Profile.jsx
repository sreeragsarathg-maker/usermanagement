import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import { logout, syncCurrentUser } from '../../redux/authSlice';
import { formatDate } from '../../utils/helpers';

function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?.id) {
      dispatch(syncCurrentUser(user.id));
    }
  }, [dispatch, user?.id]);

  const handleLogout = () => {
    const wasAdmin = user?.role === 'admin';
    dispatch(logout());
    navigate(wasAdmin ? '/admin/login' : '/login');
  };

  if (!user) return null;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="page-subtitle">
            View your account details, status, and registration information.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/edit-profile" className="btn btn-primary">
            Edit Profile
          </Link>
          <Link to="/change-password" className="btn btn-secondary">
            Change Password
          </Link>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {loading && <div className="loading-bar">Refreshing profile data...</div>}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="profile-grid">
        <section className="card profile-summary-card">
          <div className="profile-avatar-wrap">
            <Avatar src={user.profilePicture} name={user.name} size="xl" />
          </div>
          <h2 className="profile-name">{user.name}</h2>
          <p className="profile-email">{user.email}</p>

          <div className="profile-badges">
            <span className={`badge ${user.role === 'admin' ? 'badge-solid' : 'badge-outline'}`}>
              {user.role === 'admin' ? 'Administrator' : 'User'}
            </span>
            <span className={`badge ${user.isActive ? 'badge-solid' : 'badge-muted'}`}>
              {user.isActive ? 'Active Account' : 'Deactivated'}
            </span>
          </div>

          <div className="profile-quick-meta">
            <div>
              <span className="meta-label">Member Since</span>
              <span className="meta-value">{formatDate(user.createdAt)}</span>
            </div>
            <div>
              <span className="meta-label">User ID</span>
              <span className="meta-value">#{user.id}</span>
            </div>
          </div>
        </section>

        <section className="card profile-details-card">
          <h3 className="card-title">Personal &amp; Account Information</h3>
          <div className="detail-list">
            <div className="detail-item">
              <span className="detail-label">Full Name</span>
              <span className="detail-value">{user.name}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email Address</span>
              <span className="detail-value">{user.email}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Phone Number</span>
              <span className="detail-value">
                {user.phone ? user.phone : <em className="text-muted">Not provided</em>}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Address</span>
              <span className="detail-value">
                {user.address ? user.address : <em className="text-muted">Not provided</em>}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Account Role</span>
              <span className="detail-value text-capitalize">{user.role}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Account Status</span>
              <span className="detail-value">
                {user.isActive ? 'Active' : 'Deactivated'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Registration Date</span>
              <span className="detail-value">{formatDate(user.createdAt)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;
