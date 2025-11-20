import React, { useState } from 'react';
import { authAPI } from '../services/api';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    apellido: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      if (isLogin) {
        response = await authAPI.login({
          email: formData.email,
          password: formData.password
        });
      } else {
        response = await authAPI.register({
          email: formData.email,
          password: formData.password,
          nombre: formData.nombre,
          apellido: formData.apellido
        });
      }

      console.log('✅ Autenticación SSO exitosa:', response.usuario);
      
      if (onLogin) {
        onLogin(response.usuario);
      }
      
    } catch (error) {
      setError(error.message || 'Error de autenticación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>{isLogin ? 'Iniciar Sesión' : 'Registrarse'}</h2>
        <p className="login-subtitle">Sistema de Gestión Académica - SSO</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="sso-notice">
          <strong>🔐 Autenticación Centralizada (SSO)</strong>
          <p>Usando servicio de autenticación seguro</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label>Nombre</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required={!isLogin}
                  placeholder="Tu nombre"
                />
              </div>
              <div className="form-group">
                <label>Apellido</label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  required={!isLogin}
                  placeholder="Tu apellido"
                />
              </div>
            </>
          )}
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="ejemplo@universidad.edu"
            />
          </div>
          
          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
              minLength="6"
            />
            <small className="password-hint">Mínimo 6 caracteres</small>
          </div>
          
          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <span>
                <span className="loading-spinner"></span>
                {isLogin ? 'Conectando con SSO...' : 'Registrando en SSO...'}
              </span>
            ) : (
              isLogin ? '🔐 Ingresar con SSO' : '📝 Registrarse en SSO'
            )}
          </button>
        </form>
        
        <div className="switch-mode">
          <p>
            {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
            <button 
              type="button" 
              className="link-btn"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setFormData({
                  email: '',
                  password: '',
                  nombre: '',
                  apellido: ''
                });
              }}
            >
              {isLogin ? 'Regístrate aquí' : 'Inicia Sesión'}
            </button>
          </p>
        </div>
        
        <div className="demo-credentials">
          <h4>👤 Credenciales de Prueba:</h4>
          <p><strong>Usuario:</strong> admin@universidad.edu</p>
          <p><strong>Contraseña:</strong> Admin123!</p>
          <p><em>O usa cualquier email y contraseña para registro</em></p>
        </div>
      </div>
    </div>
  );
};

export default Login;