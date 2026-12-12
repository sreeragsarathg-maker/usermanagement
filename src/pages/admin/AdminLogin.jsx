import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { adminLoginUser, clearAuthFeedback } from '../../redux/authSlice';
import { EMAIL_REGEX } from '../../utils/helpers';

function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthFeedback());
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/profile'}
        replace
      />
    );
  }

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Administrator email is required.';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) {
      dispatch(clearAuthFeedback());
    }
  };

  const handleFillDemo = () => {
    setFormData({
      email: 'admin@gmail.com',
      password: 'admin123',
    });
    setFieldErrors({});
    if (error) {
      dispatch(clearAuthFeedback());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const resultAction = await dispatch(
      adminLoginUser({
        email: formData.email,
        password: formData.password,
      })
    );

    if (adminLoginUser.fulfilled.match(resultAction)) {
      navigate('/admin/dashboard', { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-badge auth-badge-solid">Administrator Access</span>
          <h1>Admin Sign In</h1>
          <p>Sign in with an administrator account to manage system users.</p>
        </div>

        <div className="demo-credentials-box">
          <div>
            <p className="demo-title">Demo Admin Account</p>
            <p className="demo-line">
              Email: <code>admin@gmail.com</code>
            </p>
            <p className="demo-line">
              Password: <code>admin123</code>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleFillDemo}
          >
            Fill Demo
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="form-stack">
          <div className="form-group">
            <label htmlFor="admin-email">Admin Email</label>
            <input
              id="admin-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@gmail.com"
              className={fieldErrors.email ? 'input-error' : ''}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter admin password"
              className={fieldErrors.password ? 'input-error' : ''}
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Verifying Admin...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Regular user? <Link to="/login">Go to User Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
