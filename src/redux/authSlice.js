import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosInstance, { getApiErrorMessage } from '../api/axiosInstance.js';

const AUTH_STORAGE_KEY = 'ums_auth_user';

export const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
};

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const saveStoredUser = (user) => {
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data: existingUsers } = await axiosInstance.get('/users');
      const emailExists = existingUsers.some(
        (u) => u.email.trim().toLowerCase() === normalizedEmail
      );

      if (emailExists) {
        return rejectWithValue('An account with this email already exists.');
      }

      const newUser = {
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'user',
        profilePicture: '',
        phone: '',
        address: '',
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      const { data } = await axiosInstance.post('/users', newUser);
      return sanitizeUser(data);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Registration failed.'));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data: users } = await axiosInstance.get('/users');
      const found = users.find(
        (u) => u.email.trim().toLowerCase() === normalizedEmail
      );

      if (!found || found.password !== password) {
        return rejectWithValue('Invalid email or password.');
      }

      if (!found.isActive) {
        return rejectWithValue(
          'Your account has been deactivated. Please contact an administrator.'
        );
      }

      const safeUser = sanitizeUser(found);
      saveStoredUser(safeUser);
      return safeUser;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Login failed.'));
    }
  }
);

export const adminLoginUser = createAsyncThunk(
  'auth/adminLoginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data: users } = await axiosInstance.get('/users');
      const found = users.find(
        (u) => u.email.trim().toLowerCase() === normalizedEmail
      );

      if (!found || found.password !== password) {
        return rejectWithValue('Invalid administrator email or password.');
      }

      if (found.role !== 'admin') {
        return rejectWithValue('Access denied. Administrator role is required.');
      }

      if (!found.isActive) {
        return rejectWithValue('This administrator account is deactivated.');
      }

      const safeUser = sanitizeUser(found);
      saveStoredUser(safeUser);
      return safeUser;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Admin login failed.'));
    }
  }
);

export const syncCurrentUser = createAsyncThunk(
  'auth/syncCurrentUser',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/users/${id}`);
      if (!data.isActive) {
        saveStoredUser(null);
        return rejectWithValue(
          'Your account has been deactivated by an administrator.'
        );
      }
      const safeUser = sanitizeUser(data);
      saveStoredUser(safeUser);
      return safeUser;
    } catch (error) {
      if (error.response?.status === 404) {
        saveStoredUser(null);
        return rejectWithValue('Your account no longer exists.');
      }
      return rejectWithValue(getApiErrorMessage(error, 'Failed to load profile.'));
    }
  }
);

export const updateOwnProfile = createAsyncThunk(
  'auth/updateOwnProfile',
  async ({ id, name, phone, address, profilePicture }, { rejectWithValue }) => {
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        profilePicture,
      };
      const { data } = await axiosInstance.patch(`/users/${id}`, payload);
      const safeUser = sanitizeUser(data);
      saveStoredUser(safeUser);
      return safeUser;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to update profile.'));
    }
  }
);

export const changeOwnPassword = createAsyncThunk(
  'auth/changeOwnPassword',
  async ({ id, currentPassword, newPassword }, { rejectWithValue }) => {
    try {
      const { data: currentUser } = await axiosInstance.get(`/users/${id}`);

      if (currentUser.password !== currentPassword) {
        return rejectWithValue('Current password is incorrect.');
      }

      if (newPassword === currentPassword) {
        return rejectWithValue(
          'New password must be different from your current password.'
        );
      }

      await axiosInstance.patch(`/users/${id}`, { password: newPassword });
      return 'Password updated successfully.';
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Failed to change password.'));
    }
  }
);

const storedUser = loadStoredUser();

const initialState = {
  user: storedUser,
  isAuthenticated: Boolean(storedUser),
  loading: false,
  error: null,
  successMessage: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.successMessage = null;
      saveStoredUser(null);
    },
    clearAuthFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.successMessage = 'Registration successful! You can now log in.';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // User Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Admin Login
      .addCase(adminLoginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(adminLoginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(adminLoginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Sync Current User
      .addCase(syncCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(syncCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(syncCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        if (
          action.payload?.includes('deactivated') ||
          action.payload?.includes('no longer exists')
        ) {
          state.user = null;
          state.isAuthenticated = false;
        }
      })

      // Update Own Profile
      .addCase(updateOwnProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateOwnProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.successMessage = 'Profile updated successfully.';
      })
      .addCase(updateOwnProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Change Own Password
      .addCase(changeOwnPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(changeOwnPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(changeOwnPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Keep auth.user in sync if admin updates their own record in Admin Management
      .addMatcher(
        (action) => action.type === 'users/updateUserById/fulfilled',
        (state, action) => {
          if (state.user && String(state.user.id) === String(action.payload.id)) {
            state.user = action.payload;
            saveStoredUser(action.payload);
          }
        }
      );
  },
});

export const { logout, clearAuthFeedback } = authSlice.actions;
export default authSlice.reducer;
