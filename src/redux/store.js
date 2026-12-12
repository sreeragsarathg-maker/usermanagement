import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import userReducer from './userSlice.js';

const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
  },
});

export default store;
