// ============================================
// 🔌 AXIOS HTTP CLIENT
// ============================================
// We configure axios once here, and use this instance everywhere in our React app.
// This saves us from writing the base URL and authorization headers 100 times.

import axios from 'axios';

// Create a custom instance of Axios
const api = axios.create({
    // In development, this points to our Express server
    baseURL: 'http://localhost:5001/api',
    // Send cookies with requests (crucial for refresh tokens!)
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ============================================
// 🛡️ REQUEST INTERCEPTOR
// ============================================
// This code runs automatically BEFORE every single request is sent.
// We use it to attach our Access Token to the request headers.
api.interceptors.request.use(
    (config) => {
        // If we have an access token stored in localStorage, attach it
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ============================================
// 🔄 RESPONSE INTERCEPTOR (Token Rotation)
// ============================================
// This catches all incoming errors from the backend.
// If the error is a 401 (Unauthorized) because the access token expired,
// we automatically tell the backend to refresh it using our cookie!
api.interceptors.response.use(
    (response) => {
        // If the response is successful, just return it
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Check if error is 401 AND we haven't already tried to retry this request
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Mark as retried to prevent infinite loops

            try {
                // Automatically ask backend for a new access token
                const response = await axios.post(
                    'http://localhost:5001/api/auth/refresh',
                    {},
                    { withCredentials: true } // Need this to send the HTTP-only refresh cookie
                );

                const newAccessToken = response.data.data.accessToken;

                // Save the shiny new token
                localStorage.setItem('accessToken', newAccessToken);

                // Update the failed request with the new token and try again!
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);

            } catch (refreshError) {
                // If refreshing fails (e.g., refresh token is also expired or invalid),
                // we must force the user to log in again.
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');

                // Only redirect if we're not already on the login page!
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }

                return Promise.reject(refreshError);
            }
        }

        // Default error handling
        return Promise.reject(error);
    }
);

export default api;
