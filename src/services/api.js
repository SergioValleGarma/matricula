import axios from 'axios';

// Configurar axios base URL - CONEXIÓN REAL AL BACKEND DE MATRÍCULAS
const API_BASE_URL = 'http://localhost:7069/api';

// Configurar axios para SSO - CONEXIÓN REAL AL SERVICIO SSO
const SSO_BASE_URL = 'https://localhost:7072/api'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

const ssoApi = axios.create({
  baseURL: SSO_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para agregar el token JWT automáticamente a las requests del backend
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sso_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Servicios de autenticación - CONEXIÓN REAL AL SSO
export const authAPI = {
  login: async (credentials) => {
    try {
      console.log('🔐 Iniciando sesión con SSO...');
      const response = await ssoApi.post('/auth/login', {
        username: credentials.email, // El SSO espera "username"
        password: credentials.password
      });
      
      // Guardar token y datos del usuario
      localStorage.setItem('sso_token', response.data.token);
      localStorage.setItem('sso_refresh_token', response.data.refreshToken);
      localStorage.setItem('sso_user', JSON.stringify(response.data.user));
      
      console.log('✅ Login SSO exitoso:', response.data.user);
      return {
        success: true,
        usuario: response.data.user,
        token: response.data.token
      };
    } catch (error) {
      console.error('❌ Error en login SSO:', error);
      throw new Error(error.response?.data?.message || 'Error de autenticación');
    }
  },
  
  register: async (userData) => {
    try {
      console.log('📝 Registrando usuario con SSO...');
      const response = await ssoApi.post('/auth/register', {
        username: userData.email.split('@')[0], // Generar username del email
        email: userData.email,
        password: userData.password,
        firstName: userData.nombre,
        lastName: userData.apellido || ''
      });
      
      // Guardar token y datos del usuario
      localStorage.setItem('sso_token', response.data.token);
      localStorage.setItem('sso_refresh_token', response.data.refreshToken);
      localStorage.setItem('sso_user', JSON.stringify(response.data.user));
      
      console.log('✅ Registro SSO exitoso:', response.data.user);
      return {
        success: true,
        message: "Usuario registrado exitosamente",
        usuario: response.data.user,
        token: response.data.token
      };
    } catch (error) {
      console.error('❌ Error en registro SSO:', error);
      throw new Error(error.response?.data?.message || 'Error en registro');
    }
  },

  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('sso_refresh_token');
      if (refreshToken) {
        await ssoApi.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      // Limpiar localStorage
      localStorage.removeItem('sso_token');
      localStorage.removeItem('sso_refresh_token');
      localStorage.removeItem('sso_user');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem('sso_refresh_token');
      if (!refreshToken) throw new Error('No refresh token available');
      
      const response = await ssoApi.post('/auth/refresh', { refreshToken });
      
      // Actualizar tokens
      localStorage.setItem('sso_token', response.data.token);
      localStorage.setItem('sso_refresh_token', response.data.refreshToken);
      
      return response.data;
    } catch (error) {
      console.error('❌ Error refrescando token:', error);
      // Forzar logout si el refresh falla
      authAPI.logout();
      throw error;
    }
  }
};

// Interceptor para manejar tokens expirados en el backend de matrículas
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        console.log('🔄 Token expirado, intentando refrescar...');
        // Intentar refrescar el token
        await authAPI.refreshToken();
        // Reintentar la request original
        return api(error.config);
      } catch (refreshError) {
        console.error('❌ Error refrescando token, redirigiendo al login...');
        // Si el refresh falla, redirigir al login
        authAPI.logout();
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Servicios de estudiantes - CONEXIÓN REAL AL BACKEND
export const estudianteAPI = {
  listar: async () => {
    try {
      console.log('📋 Obteniendo lista de estudiantes desde backend...');
      const response = await api.get('/estudiante');
      return response.data;
    } catch (error) {
      console.error('❌ Error cargando estudiantes desde backend:', error);
      // Fallback a datos de ejemplo si el backend falla
      return [
        { estudianteId: 1, nombre: 'Juan Pérez', email: 'juan@email.com' },
        { estudianteId: 2, nombre: 'María García', email: 'maria@email.com' },
        { estudianteId: 3, nombre: 'Carlos López', email: 'carlos@email.com' },
        { estudianteId: 4, nombre: 'Ana Martínez', email: 'ana@email.com' },
        { estudianteId: 5, nombre: 'Luis Rodríguez', email: 'luis@email.com' }
      ];
    }
  }
};

// Servicios de matrículas - CONEXIÓN REAL AL BACKEND
export const matriculaAPI = {
  registrar: async (matriculaData) => {
    try {
      console.log('📤 Enviando matrícula al backend:', matriculaData);
      
      const response = await api.post('/matricula/registrar', matriculaData);
      
      console.log('✅ Matrícula registrada exitosamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error registrando matrícula:', error);
      
      if (error.response) {
        console.error('📡 Respuesta del servidor:', error.response.data);
        throw new Error(error.response.data.message || 'Error del servidor');
      } else if (error.request) {
        console.error('🌐 No se pudo conectar al servidor');
        throw new Error('No se pudo conectar al servidor. Verifica que el backend esté ejecutándose.');
      } else {
        throw new Error('Error de configuración: ' + error.message);
      }
    }
  },
  
  listar: async () => {
    try {
      console.log('📋 Obteniendo lista de matrículas desde backend...');
      const response = await api.get('/matricula');
      return response.data;
    } catch (error) {
      console.error('❌ Error cargando matrículas desde backend:', error);
      return []; // Retorna array vacío si hay error
    }
  },

  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/matricula/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error obteniendo matrícula ${id}:`, error);
      throw error;
    }
  }
};

// Función para verificar la conexión con el backend de matrículas
export const verificarConexionBackend = async () => {
  try {
    await api.get('/');
    return { conectado: true, mensaje: 'Backend conectado correctamente' };
  } catch (error) {
    return { 
      conectado: false, 
      mensaje: 'No se pudo conectar al backend. Verifica que esté ejecutándose en http://localhost:7069' 
    };
  }
};

// Función para verificar la conexión con el SSO
export const verificarConexionSSO = async () => {
  try {
    await ssoApi.get('/auth/health');
    return { conectado: true, mensaje: 'SSO conectado correctamente' };
  } catch (error) {
    return { 
      conectado: false, 
      mensaje: 'No se pudo conectar al SSO. Verifica que esté ejecutándose en https://localhost:7072' 
    };
  }
};

export default api;