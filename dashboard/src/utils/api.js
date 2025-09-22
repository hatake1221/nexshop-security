import axios from 'axios';

// URL base da API
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Interceptor para debug (comentado temporariamente)
// axios.interceptors.request.use(
//   (config) => {
//     console.log('Requisição enviada:', config.method?.toUpperCase(), config.url);
//     return config;
//   },
//   (error) => {
//     console.error('Erro na requisição:', error);
//     return Promise.reject(error);
//   }
// );

// axios.interceptors.response.use(
//   (response) => {
//     console.log('Resposta recebida:', response.status, response.config.url);
//     return response;
//   },
//   (error) => {
//     console.error('Erro na resposta:', error);
//     return Promise.reject(error);
//   }
// );

// Configurar token de autenticação para todas as requisições
export const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['x-auth-token'] = token;
  } else {
    delete axios.defaults.headers.common['x-auth-token'];
  }
};

// API de autenticação
export const authAPI = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/users/login`, { email, password });
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/users/register`, userData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  getCurrentUser: async () => {
    try {
      const response = await axios.get(`${API_URL}/users/me`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  }
};

// API de eventos de segurança
export const securityAPI = {
  getEvents: async (filters = {}) => {
    try {
      // Construir query string a partir dos filtros
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      const url = `${API_URL}/security/events?${queryParams.toString()}`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  getEventById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/security/events/${id}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  getStats: async (filters = {}) => {
    try {
      // Construir query string a partir dos filtros
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value);
        }
      });
      
      const response = await axios.get(`${API_URL}/security/stats?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  }
};

// API do dashboard
export const dashboardAPI = {
  getSummary: async (period = '30d') => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/summary?period=${period}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  getTrends: async (period = '30d', interval = 'day') => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/trends?period=${period}&interval=${interval}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  getAlerts: async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/alerts`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  }
};

// API de usuários
export const userAPI = {
  getUsers: async () => {
    try {
      const response = await axios.get(`${API_URL}/users`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  },
  
  updateUserSecurity: async (userId, securityData) => {
    try {
      const response = await axios.put(`${API_URL}/users/${userId}/security`, securityData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : { message: 'Erro de conexão com o servidor' };
    }
  }
};
