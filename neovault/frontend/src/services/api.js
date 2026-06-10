import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:3001/api' });

// Attach token on every request
API.interceptors.request.use(config => {
  const token = localStorage.getItem('nv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nv_token');
      localStorage.removeItem('nv_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  me: () => API.get('/auth/me'),
  logout: () => API.post('/auth/logout'),
};

export const accountsAPI = {
  getAll: () => API.get('/accounts'),
  getById: (id) => API.get(`/accounts/${id}`),
  getTransactions: (id, params) => API.get(`/accounts/${id}/transactions`, { params }),
};

export const transfersAPI = {
  send: (data) => API.post('/transfers', data),
  getById: (id) => API.get(`/transfers/${id}`),
};

export const kycAPI = {
  submit: (data) => API.post('/kyc/submit', data),
  getStatus: () => API.get('/kyc/status'),
};

export default API;
