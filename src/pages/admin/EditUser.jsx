import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import ProfilePhotoUploader from '../../components/ProfilePhotoUploader';
import {
  clearSelectedUser,
  clearUserFeedback,
  fetchUserById,
  updateUserById,
} from '../../redux/userSlice';
import { EMAIL_REGEX } from '../../utils/helpers';

function EditUserForm({ selectedUser, currentUser, actionLoading, error, successMessage }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: selectedUser.name || '',
    email: selectedUser.email || '',
    phone: selectedUser.phone || '',
    address: selectedUser.address || '',
    profilePicture: selectedUser.profilePicture || '',
    role: selectedUser.role || 'user',
    isActive: Boolean(selectedUser.isActive),
    newPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [imageError, setImageError] = useState('');

  const isSelf =
    currentUser && String(currentUser.id) === String(selectedUser.id);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error || successMessage) {
      dispatch(clearUserFeedback());
    }
  };

  const handlePhotoChange = (newPhoto) => {
    setFormData((prev) => ({ ...prev, profilePicture: newPhoto }));
    if (error || successMessage) {
      dispatch(clearUserFeedback());
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || imageError) return;

    const updates = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      profilePicture: formData.profilePicture,
      role: isSelf ? selectedUser.role : formData.role,
      isActive: isSelf ? true : formData.isActive,
    };

    if (formData.newPassword) {
      updates.password = formData.newPassword;
    }

    const resultAction = await dispatch(
      updateUserById({ id: selectedUser.id, updates })
    );

    if (updateUserById.fulfilled.match(resultAction) && formData.newPassword) {
      setFormData((prev) => ({ ...prev, newPassword: '' }));
    }
  };

  return (
    <div className="card">
      <form onSubmit={handleSubmit} noValidate className="form-stack">
        <ProfilePhotoUploader
          src={formData.profilePicture}
          name={formData.name || selectedUser.name}
          inputId="admin-edit-picture-input"
          error={imageError}
          onChange={handlePhotoChange}
          onError={setImageError}
        />

        <div className="form-group">
          <label htmlFor="admin-edit-name">Full Name</label>
          <input
            id="admin-edit-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={fieldErrors.name ? 'input-error' : ''}
          />
          {fieldErrors.name && (
            <span className="field-error">{fieldErrors.name}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="admin-edit-email">Email Address</label>
          <input
            id="admin-edit-email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={fieldErrors.email ? 'input-error' : ''}
          />
          {fieldErrors.email && (
            <span className="field-error">{fieldErrors.email}</span>
          )}
        </div>

        <div className="form-row-two">
          <div className="form-group">
            <label htmlFor="admin-edit-phone">Phone Number</label>
            <input
              id="admin-edit-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Optional phone number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-edit-role">Account Role</label>
            <select
              id="admin-edit-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isSelf}
            >
              <option value="user">User</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="admin-edit-address">Address</label>
          <textarea
            id="admin-edit-address"
            name="address"
            rows={3}
            value={formData.address}
            onChange={handleChange}
            placeholder="Optional address"
          />
        </div>

        <div className="form-group">
          <label htmlFor="admin-edit-password">Reset Password (Optional)</label>
          <input
            id="admin-edit-password"
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Leave blank to keep existing password"
            className={fieldErrors.newPassword ? 'input-error' : ''}
            autoComplete="new-password"
          />
          {fieldErrors.newPassword && (
            <span className="field-error">{fieldErrors.newPassword}</span>
          )}
        </div>

        <div className="form-group">
          <label className="checkbox-row">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              disabled={isSelf}
            />
            <span>Account is Active (uncheck to deactivate user)</span>
          </label>
          {isSelf && (
            <span className="help-text">
              You cannot deactivate or change the role of your own admin account.
            </span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={actionLoading}
          >
            {actionLoading ? 'Saving Changes...' : 'Save Changes'}
          </button>
          <Link to="/admin/users" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

function EditUser() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { selectedUser, loading, actionLoading, error, successMessage } =
    useSelector((state) => state.users);

  useEffect(() => {
    dispatch(clearUserFeedback());
    dispatch(fetchUserById(id));
    return () => {
      dispatch(clearSelectedUser());
      dispatch(clearUserFeedback());
    };
  }, [dispatch, id]);

  return (
    <div className="admin-page narrow-container">
      <div className="page-header">
        <div>
          <h1>Edit User Profile</h1>
          <p className="page-subtitle">
            Update user profile photo, personal details, role, password, and status.
          </p>
        </div>
        <div className="header-actions">
          <Link to={`/admin/users/${id}`} className="btn btn-secondary">
            View Details
          </Link>
          <Link to="/admin/users" className="btn btn-secondary">
            Back to Users
          </Link>
        </div>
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

      {loading && <div className="loading-bar">Loading user record...</div>}

      {!loading && selectedUser && (
        <EditUserForm
          key={selectedUser.id}
          selectedUser={selectedUser}
          currentUser={currentUser}
          actionLoading={actionLoading}
          error={error}
          successMessage={successMessage}
        />
      )}
    </div>
  );
}

export default EditUser;
