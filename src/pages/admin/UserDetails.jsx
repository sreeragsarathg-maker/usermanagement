import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  clearSelectedUser,
  clearUserFeedback,
  deleteUserById,
  fetchUserById,
  toggleUserStatus,
} from '../../redux/userSlice';
import { formatDate } from '../../utils/helpers';

function UserDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { selectedUser, loading, actionLoading, error, successMessage } =
    useSelector((state) => state.users);

  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    dispatch(clearUserFeedback());
    dispatch(fetchUserById(id));
    return () => {
      dispatch(clearSelectedUser());
      dispatch(clearUserFeedback());
    };
  }, [dispatch, id]);

  const isSelf =
    currentUser && selectedUser && String(currentUser.id) === String(selectedUser.id);

  const handleToggleStatus = () => {
    if (!selectedUser || isSelf) return;
    dispatch(
      toggleUserStatus({
        id: selectedUser.id,
        isActive: !selectedUser.isActive,
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser || isSelf) return;
    const resultAction = await dispatch(deleteUserById(selectedUser.id));
    if (deleteUserById.fulfilled.match(resultAction)) {
      setConfirmOpen(false);
      navigate('/admin/users', { replace: true });
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>User Details</h1>
          <p className="page-subtitle">
            Inspect full account profile and manage account status.
          </p>
        </div>
        <Link to="/admin/users" className="btn btn-secondary">
          Back to Users
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {loading && <div className="loading-bar">Loading user details...</div>}

      {!loading && selectedUser && (
        <div className="profile-grid">
          <section className="card profile-summary-card">
            <div className="profile-avatar-wrap">
              <Avatar
                src={selectedUser.profilePicture}
                name={selectedUser.name}
                size="xl"
              />
            </div>
            <h2 className="profile-name">
              {selectedUser.name}{' '}
              {isSelf && <span className="self-tag">(You)</span>}
            </h2>
            <p className="profile-email">{selectedUser.email}</p>

            <div className="profile-badges">
              <span
                className={`badge ${
                  selectedUser.role === 'admin' ? 'badge-solid' : 'badge-outline'
                }`}
              >
                {selectedUser.role}
              </span>
              <span
                className={`badge ${
                  selectedUser.isActive ? 'badge-solid' : 'badge-muted'
                }`}
              >
                {selectedUser.isActive ? 'Active' : 'Deactivated'}
              </span>
            </div>

            <div className="detail-actions-stack">
              <Link
                to={`/admin/edit-user/${selectedUser.id}`}
                className="btn btn-primary btn-block"
              >
                Edit User Details
              </Link>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={handleToggleStatus}
                disabled={actionLoading || isSelf}
              >
                {selectedUser.isActive ? 'Deactivate Account' : 'Activate Account'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => setConfirmOpen(true)}
                disabled={actionLoading || isSelf}
              >
                Delete User
              </button>
              {isSelf && (
                <p className="help-text text-center">
                  You cannot deactivate or delete your own admin account.
                </p>
              )}
            </div>
          </section>

          <section className="card profile-details-card">
            <h3 className="card-title">Account Information</h3>
            <div className="detail-list">
              <div className="detail-item">
                <span className="detail-label">User ID</span>
                <span className="detail-value">#{selectedUser.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">{selectedUser.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{selectedUser.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">
                  {selectedUser.phone || <em className="text-muted">Not provided</em>}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Address</span>
                <span className="detail-value">
                  {selectedUser.address || <em className="text-muted">Not provided</em>}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Role</span>
                <span className="detail-value text-capitalize">
                  {selectedUser.role}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Status</span>
                <span className="detail-value">
                  {selectedUser.isActive ? 'Active' : 'Deactivated'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Registered On</span>
                <span className="detail-value">
                  {formatDate(selectedUser.createdAt)}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete User Account"
        message={
          selectedUser
            ? `Are you sure you want to permanently delete "${selectedUser.name}" (${selectedUser.email})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete User"
        loading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export default UserDetails;
