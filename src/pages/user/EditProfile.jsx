import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProfilePhotoUploader from '../../components/ProfilePhotoUploader';
import { clearAuthFeedback, updateOwnProfile } from '../../redux/authSlice';

function EditProfile() {
  const dispatch = useDispatch();
  const { user, loading, error, successMessage } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    profilePicture: user?.profilePicture || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [imageError, setImageError] = useState('');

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

  const handlePhotoChange = (newPhoto) => {
    setFormData((prev) => ({ ...prev, profilePicture: newPhoto }));
    if (error || successMessage) {
      dispatch(clearAuthFeedback());
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || imageError) return;

    await dispatch(
      updateOwnProfile({
        id: user.id,
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        profilePicture: formData.profilePicture,
      })
    );
  };

  return (
    <div className="page-container narrow-container">
      <div className="page-header">
        <div>
          <h1>Edit Profile</h1>
          <p className="page-subtitle">
            Update your personal details and profile picture.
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
          <ProfilePhotoUploader
            src={formData.profilePicture}
            name={formData.name || user.name}
            inputId="profile-picture-input"
            error={imageError}
            onChange={handlePhotoChange}
            onError={setImageError}
          />

          <div className="form-group">
            <label htmlFor="edit-email">Email Address</label>
            <input
              id="edit-email"
              type="email"
              value={user.email}
              disabled
              className="input-disabled"
            />
            <span className="help-text">Email address cannot be changed from here.</span>
          </div>

          <div className="form-group">
            <label htmlFor="edit-name">Full Name</label>
            <input
              id="edit-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={fieldErrors.name ? 'input-error' : ''}
            />
            {fieldErrors.name && (
              <span className="field-error">{fieldErrors.name}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="edit-phone">Phone Number</label>
            <input
              id="edit-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +1 555 012 3456"
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-address">Address</label>
            <textarea
              id="edit-address"
              name="address"
              rows={3}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your street address, city, or region"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving Changes...' : 'Save Changes'}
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

export default EditProfile;
