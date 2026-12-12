import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { changeOwnPassword, clearAuthFeedback } from '../../redux/authSlice';

function ChangePassword() {
  const dispatch = useDispatch();
  const { user, loading, error, successMessage } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthFeedback());
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  if (!user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error || successMessage) {
      dispatch(clearAuthFeedback());
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }

    if (!formData.newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (formData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters.';
    }

    if (!formData.confirmNewPassword) {
      errors.confirmNewPassword = 'Please confirm your new password.';
    } else if (formData.confirmNewPassword !== formData.newPassword) {
      errors.confirmNewPassword = 'New passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const resultAction = await dispatch(
      changeOwnPassword({
        id: user.id,
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })
    );

    if (changeOwnPassword.fulfilled.match(resultAction)) {
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    }
  };

  return (
    <div className="page-container narrow-container">
      <div className="page-header">
        <div>
          <h1>Change Password</h1>
          <p className="page-subtitle">
            Keep your account secure by updating your password.
          </p>
        </div>
        <Link to="/profile" className="btn btn-secondary">
          Back to Profile
        </Link>
      </div>

      <div className="card">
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

        <form onSubmit={handleSubmit} noValidate className="form-stack">
          <div className="form-group">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
              className={fieldErrors.currentPassword ? 'input-error' : ''}
              autoComplete="current-password"
            />
            {fieldErrors.currentPassword && (
              <span className="field-error">{fieldErrors.currentPassword}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
              className={fieldErrors.newPassword ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {fieldErrors.newPassword && (
              <span className="field-error">{fieldErrors.newPassword}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirm-new-password">Confirm New Password</label>
            <input
              id="confirm-new-password"
              type="password"
              name="confirmNewPassword"
              value={formData.confirmNewPassword}
              onChange={handleChange}
              placeholder="Re-enter new password"
              className={fieldErrors.confirmNewPassword ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {fieldErrors.confirmNewPassword && (
              <span className="field-error">{fieldErrors.confirmNewPassword}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
            <Link to="/profile" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ChangePassword;
