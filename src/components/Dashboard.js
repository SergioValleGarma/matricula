import React from 'react';
import './Dashboard.css';

const Dashboard = ({ user, onLogout, onNavigate }) => {
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🎓 Gestión Académica</h1>
          <div className="user-info">
            <span className="welcome-text">Hola, <strong>{user?.nombre || 'Usuario'}</strong></span>
            <button onClick={onLogout} className="logout-btn">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="welcome-section">
          <h2>Bienvenido al Sistema de Gestión Académica</h2>
          <p>Selecciona una opción del menú para comenzar a gestionar</p>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => onNavigate('matriculas')}>
            <div className="card-icon">📚</div>
            <h3>Gestión de Matrículas</h3>
            <p>Registrar y gestionar matrículas de estudiantes en el sistema académico</p>
            <div className="card-action">Comenzar →</div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">👨‍🎓</div>
            <h3>Gestión de Estudiantes</h3>
            <p>Administrar información personal y académica de estudiantes</p>
            <div className="card-action">Próximamente</div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">📊</div>
            <h3>Reportes y Estadísticas</h3>
            <p>Generar reportes detallados y ver estadísticas del sistema</p>
            <div className="card-action">Próximamente</div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">⚙️</div>
            <h3>Configuración</h3>
            <p>Configurar parámetros y preferencias del sistema académico</p>
            <div className="card-action">Próximamente</div>
          </div>
        </div>

        <div className="quick-stats">
          <div className="stat-card">
            <h4>Matrículas Hoy</h4>
            <div className="stat-number">0</div>
          </div>
          <div className="stat-card">
            <h4>Estudiantes Activos</h4>
            <div className="stat-number">5</div>
          </div>
          <div className="stat-card">
            <h4>Secciones</h4>
            <div className="stat-number">3</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;