import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import { clearUserFeedback, fetchUsers } from '../../redux/userSlice';
import { formatDate } from '../../utils/helpers';

function Dashboard() {
  const dispatch = useDispatch();
  const { users, loading, error } = useSelector((state) => state.users);

  useEffect(() => {
    dispatch(clearUserFeedback());
    dispatch(fetchUsers());
  }, [dispatch]);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive).length;
  const deactivatedUsers = users.filter((u) => !u.isActive).length;
  const adminUsers = users.filter((u) => u.role === 'admin').length;

  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">
            System overview and real-time user account statistics.
          </p>
        </div>
        <Link to="/admin/users" className="btn btn-primary">
          Manage All Users
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading && <div className="loading-bar">Loading dashboard statistics...</div>}

      <section className="stats-grid" aria-label="User statistics">
        <div className="stat-card">
          <span className="stat-label">Total Users</span>
          <strong className="stat-value">{totalUsers}</strong>
          <span className="stat-hint">All registered accounts</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Users</span>
          <strong className="stat-value">{activeUsers}</strong>
          <span className="stat-hint">Accounts enabled to sign in</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Deactivated Users</span>
          <strong className="stat-value">{deactivatedUsers}</strong>
          <span className="stat-hint">Accounts currently suspended</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Administrators</span>
          <strong className="stat-value">{adminUsers}</strong>
          <span className="stat-hint">Privileged admin accounts</span>
        </div>
      </section>

      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Recent Accounts Overview</h2>
            <p className="card-subtitle">
              Latest registered accounts in the system.
            </p>
          </div>
          <Link to="/admin/users" className="btn btn-secondary btn-sm">
            View Full Table
          </Link>
        </div>

        {recentUsers.length === 0 && !loading ? (
          <div className="empty-state">
            <p>No user accounts found.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <div className="table-user-cell">
                        <Avatar
                          src={account.profilePicture}
                          name={account.name}
                          size="sm"
                        />
                        <div>
                          <div className="table-user-name">{account.name}</div>
                          <div className="table-user-email">{account.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          account.role === 'admin' ? 'badge-solid' : 'badge-outline'
                        }`}
                      >
                        {account.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          account.isActive ? 'badge-solid' : 'badge-muted'
                        }`}
                      >
                        {account.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>{formatDate(account.createdAt)}</td>
                    <td>
                      <Link
                        to={`/admin/users/${account.id}`}
                        className="btn btn-secondary btn-xs"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
