import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a clear, user-friendly error message from an Axios error.
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response) {
    if (error.response.status === 404) {
      return 'Requested record was not found.';
    }
    return error.response.data?.message || `Server error (${error.response.status}).`;
  }
  if (error.request) {
    return 'Unable to connect to the server. Please make sure JSON Server is running on http://localhost:3000.';
  }
  return error.message || fallback;
};

export default axiosInstance;
