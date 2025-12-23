const API_BASE_URL = '/api';

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Ошибка запроса');
  }
  
  return response.json();
};

export const authAPI = {
  login: (login, password) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    }),
    
  register: (userData) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
    
  getProfile: () => apiRequest('/auth/profile'),
    
  changePassword: (oldPassword, newPassword) =>
    apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    }),
};

export const usersAPI = {
  getCurrentUser: () => apiRequest('/users/profile'),
  updateUser: (id, userData) =>
    apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),
};

export const subscriptionsAPI = {
  getAll: () => apiRequest('/subscriptions'),
  buy: (subscriptionId) =>
    apiRequest(`/subscriptions/buy/${subscriptionId}`, {
      method: 'POST',
    }),
  getActive: () => apiRequest('/subscriptions/active'),
};

export const scheduleAPI = {
  getAll: () => apiRequest('/schedules'),
  getGroupSchedule: (groupId) => apiRequest(`/groups/${groupId}/schedule`),
};

export const studiosAPI = {
  getAll: () => apiRequest('/studios'),
};

export const directionsAPI = {
  getAll: () => apiRequest('/directions'),
};

export const registrationsAPI = {
  getAll: () => apiRequest('/registrations'),
  getMy: () => apiRequest('/registrations/my'),
  create: (registrationData) =>
    apiRequest('/registrations', {
      method: 'POST',
      body: JSON.stringify(registrationData),
    }),
  cancel: (id) =>
    apiRequest(`/registrations/${id}`, {
      method: 'DELETE',
    }),
};