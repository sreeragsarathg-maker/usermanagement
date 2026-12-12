import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import ConfirmDialog from '../../components/ConfirmDialog';
import { SearchIcon } from '../../components/Icons';
import {
  clearUserFeedback,
  deleteUserById,
  fetchUsers,
  toggleUserStatus,
} from '../../redux/userSlice';
import { formatDate } from '../../utils/helpers';

function Users() {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { users, loading, actionLoading, error, successMessage } = useSelector(
    (state) => state.users
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    dispatch(clearUserFeedback());
    dispatch(fetchUsers());
    return () => {
      dispatch(clearUserFeedback());
    };
  }, [dispatch]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !query ||
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && u.isActive) ||
        (statusFilter === 'deactivated' && !u.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [users, searchTerm, statusFilter]);

  const isSelf = (account) =>
    currentUser && String(account.id) === String(currentUser.id);

  const handleToggleStatus = (account) => {
    if (isSelf(account)) return;
    dispatch(
      toggleUserStatus({
        id: account.id,
        isActive: !account.isActive,
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || isSelf(userToDelete)) return;
    const resultAction = await dispatch(deleteUserById(userToDelete.id));
    if (deleteUserById.fulfilled.match(resultAction)) {
      setUserToDelete(null);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p className="page-subtitle">
            Search, filter, inspect, edit, activate/deactivate, or remove user accounts.
          </p>
        </div>
        <span className="count-pill">
          Showing {filteredUsers.length} of {users.length} users
        </span>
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

      <div className="card">
        <div className="table-controls">
          <div className="search-input-wrap">
            <span className="search-input-icon">
              <SearchIcon size={16} />
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search users by name or email"
            />
          </div>

          <div className="filter-controls">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="deactivated">Deactivated Only</option>
            </select>

            {(searchTerm || statusFilter !== 'all') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-bar">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <p>No users match your current search or filter criteria.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((account) => {
                  const selfAccount = isSelf(account);
                  return (
                    <tr key={account.id}>
                      <td>
                        <div className="table-user-cell">
                          <Avatar
                            src={account.profilePicture}
                            name={account.name}
                            size="sm"
                          />
                          <div>
                            <div className="table-user-name">
                              {account.name}{' '}
                              {selfAccount && (
                                <span className="self-tag">(You)</span>
                              )}
                            </div>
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
                      <td>
                        {account.phone ? (
                          account.phone
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>{formatDate(account.createdAt)}</td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/admin/users/${account.id}`}
                            className="btn btn-secondary btn-xs"
                          >
                            View
                          </Link>
                          <Link
                            to={`/admin/edit-user/${account.id}`}
                            className="btn btn-secondary btn-xs"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-xs"
                            onClick={() => handleToggleStatus(account)}
                            disabled={actionLoading || selfAccount}
                            title={
                              selfAccount
                                ? 'You cannot deactivate your own account'
                                : account.isActive
                                  ? 'Deactivate user'
                                  : 'Activate user'
                            }
                          >
                            {account.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-xs"
                            onClick={() => setUserToDelete(account)}
                            disabled={actionLoading || selfAccount}
                            title={
                              selfAccount
                                ? 'You cannot delete your own account'
                                : 'Delete user'
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(userToDelete)}
        title="Delete User Account"
        message={
          userToDelete
            ? `Are you sure you want to permanently delete "${userToDelete.name}" (${userToDelete.email})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete User"
        loading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setUserToDelete(null)}
      />
    </div>
  );
}

export default Users;
