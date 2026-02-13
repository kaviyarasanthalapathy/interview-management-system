import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:5000/api',
    timeout: 30000, // 30 seconds
});

// Add a request interceptor to attach token
instance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (!error.response) {
            console.error('Network Error: Server unreachable.');
        } else if (error.response.status === 401) {
            // Optional: Handle unauthorized globally
        }
        return Promise.reject(error);
    }
);

export default instance;
