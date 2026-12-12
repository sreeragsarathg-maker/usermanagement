import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance, { getApiErrorMessage } from '../api/axiosInstance.js';
import { sanitizeUser } from './authSlice.js';

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/users');
      return data.map(sanitizeUser);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to fetch users.'));
    }
  }
);

export const fetchUserById = createAsyncThunk(
  'users/fetchUserById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/users/${id}`);
      return sanitizeUser(data);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to fetch user details.'));
    }
  }
);

export const updateUserById = createAsyncThunk(
  'users/updateUserById',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const payload = { ...updates };
      if (payload.name !== undefined) {
        payload.name = payload.name.trim();
      }
      if (payload.phone !== undefined) {
        payload.phone = payload.phone.trim();
      }
      if (payload.address !== undefined) {
        payload.address = payload.address.trim();
      }
      if (payload.email !== undefined) {
        const normalizedEmail = payload.email.trim().toLowerCase();
        const { data: allUsers } = await axiosInstance.get('/users');
        const duplicate = allUsers.find(
          (u) =>
            String(u.id) !== String(id) &&
            u.email.trim().toLowerCase() === normalizedEmail
        );
        if (duplicate) {
          return rejectWithValue('Another account already uses this email address.');
        }
        payload.email = normalizedEmail;
      }

      const { data } = await axiosInstance.patch(`/users/${id}`, payload);
      return sanitizeUser(data);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to update user.'));
    }
  }
);

export const toggleUserStatus = createAsyncThunk(
  'users/toggleUserStatus',
  async ({ id, isActive }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(`/users/${id}`, { isActive });
      return sanitizeUser(data);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to update user status.'));
    }
  }
);

export const deleteUserById = createAsyncThunk(
  'users/deleteUserById',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/users/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to delete user.'));
    }
  }
);

const initialState = {
  users: [],
  selectedUser: null,
  loading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearUserFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Single User
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedUser = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update User
      .addCase(updateUserById.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateUserById.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedUser = action.payload;
        state.users = state.users.map((u) =>
          String(u.id) === String(action.payload.id) ? action.payload : u
        );
        state.successMessage = 'User details updated successfully.';
      })
      .addCase(updateUserById.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Toggle User Status
      .addCase(toggleUserStatus.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.users = state.users.map((u) =>
          String(u.id) === String(action.payload.id) ? action.payload : u
        );
        if (
          state.selectedUser &&
          String(state.selectedUser.id) === String(action.payload.id)
        ) {
          state.selectedUser = action.payload;
        }
        state.successMessage = action.payload.isActive
          ? `${action.payload.name} has been activated.`
          : `${action.payload.name} has been deactivated.`;
      })
      .addCase(toggleUserStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Delete User
      .addCase(deleteUserById.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(deleteUserById.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.users = state.users.filter(
          (u) => String(u.id) !== String(action.payload)
        );
        if (
          state.selectedUser &&
          String(state.selectedUser.id) === String(action.payload)
        ) {
          state.selectedUser = null;
        }
        state.successMessage = 'User deleted successfully.';
      })
      .addCase(deleteUserById.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserFeedback, clearSelectedUser } = userSlice.actions;
export default userSlice.reducer;
