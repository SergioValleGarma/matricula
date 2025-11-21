import React, { useState, useEffect } from 'react';
import { matriculaAPI, estudianteAPI, verificarConexionBackend } from '../services/api';
import './Matriculas.css';

const Matriculas = ({ user, onNavigate }) => {
  const [matriculas, setMatriculas] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [conexionStatus, setConexionStatus] = useState({ conectado: false, mensaje: '' });
  const [formData, setFormData] = useState({
    estudianteId: '',
    seccionId: '1',
    costo: '',
    metodoPago: 'EFECTIVO'
  });

  // FUNCIÓN ÚNICA - eliminar cualquier otra definición duplicada
  const cargarMatriculas = async () => {
    try {
      const datosMatriculas = await matriculaAPI.listar();
      setMatriculas(datosMatriculas);
    } catch (error) {
      console.error('Error cargando matrículas:', error);
      // Si hay error, la lista queda vacía
    }
  };

  useEffect(() => {
    verificarConexion();
    cargarEstudiantes();
    cargarMatriculas(); // Llamar la función aquí
  }, []);

  const verificarConexion = async () => {
    const status = await verificarConexionBackend();
    setConexionStatus(status);
    
    if (!status.conectado) {
      console.warn('⚠️ ' + status.mensaje);
    }
  };

  const cargarEstudiantes = async () => {
    try {
      const datosEstudiantes = await estudianteAPI.listar();
      setEstudiantes(datosEstudiantes);
    } catch (error) {
      console.error('Error cargando estudiantes:', error);
      setEstudiantes([
        { estudianteId: 1, nombre: 'Juan Pérez', email: 'juan@email.com' },
        { estudianteId: 2, nombre: 'María García', email: 'maria@email.com' },
        { estudianteId: 19, nombre: 'Carla Perez', email: 'Carla@gmail.com' },
        { estudianteId: 20, nombre: 'Dina Perez00', email: 'dina@gmail.com' },
        { estudianteId: 24, nombre: 'Luis Roca', email: 'lroca@gmail.com' },
        { estudianteId: 25, nombre: 'Luis Roca', email: 'lroca@gmail.com' }
      ]);
    }
  };

  // Resto del código permanece igual...
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const matriculaData = {
        ...formData,
        costo: parseFloat(formData.costo)
      };

      console.log('📤 Enviando datos al backend:', matriculaData);

      const response = await matriculaAPI.registrar(matriculaData);
      
      alert(`✅ Matrícula registrada exitosamente!\n\n` +
            `ID: ${response.matriculaId}\n` +
            `Estudiante: ${response.nombreCompletoEstudiante}\n` +
            `Sección: ${response.seccionId}\n` +
            `Costo: $${response.costo}\n` +
            `Estado: ${response.estado}\n\n` +
            `📧 Se enviará un correo de confirmación al estudiante.`);
      
      setFormData({
        estudianteId: '',
        seccionId: '1',
        costo: '',
        metodoPago: 'EFECTIVO'
      });
      setShowForm(false);
      
      setMatriculas(prev => [response, ...prev]);
      
      setConexionStatus({ conectado: true, mensaje: 'Backend conectado correctamente' });
      
    } catch (error) {
      console.error('❌ Error completo:', error);
      
      let mensajeError = 'Error registrando matrícula';
      
      if (error.message.includes('No se pudo conectar al servidor')) {
        mensajeError = '❌ No se pudo conectar al backend\n\n' +
                      'Verifica que:\n' +
                      '• El backend esté ejecutándose en http://localhost:7069\n' +
                      '• No haya errores en la consola del backend\n' +
                      '• El puerto 7069 esté disponible';
      } else if (error.message) {
        mensajeError = error.message;
      }
      
      alert(mensajeError);
      
      const simularExito = window.confirm(
        '¿Deseas simular una matrícula exitosa para continuar con la demo?'
      );
      
      if (simularExito) {
        const estudiante = estudiantes.find(e => e.estudianteId === parseInt(formData.estudianteId));
        const matriculaSimulada = {
          matriculaId: Math.floor(Math.random() * 1000) + 100,
          estudianteId: formData.estudianteId,
          seccionId: formData.seccionId,
          costo: parseFloat(formData.costo),
          estado: "PENDIENTE",
          nombreCompletoEstudiante: estudiante ? estudiante.nombre : 'Estudiante Demo'
        };
        
        setMatriculas(prev => [matriculaSimulada, ...prev]);
        setFormData({
          estudianteId: '',
          seccionId: '1',
          costo: '',
          metodoPago: 'EFECTIVO'
        });
        setShowForm(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getSeccionNombre = (seccionId) => {
    const secciones = {
      '1': 'Matemáticas - Sección A',
      '2': 'Ciencias - Sección B', 
      '3': 'Literatura - Sección C'
    };
    return secciones[seccionId] || `Sección ${seccionId}`;
  };

  const getMetodoPagoNombre = (metodo) => {
    const metodos = {
      'EFECTIVO': 'Efectivo',
      'TARJETA': 'Tarjeta',
      'TRANSFERENCIA': 'Transferencia',
      'PAYPAL': 'PayPal'
    };
    return metodos[metodo] || metodo;
  };

  return (
    <div className="matriculas-container">
      <header className="matriculas-header">
        <div>
          <button 
            onClick={() => onNavigate('dashboard')}
            className="btn-back"
          >
            ← Volver al Dashboard
          </button>
          <h1>📚 Gestión de Matrículas</h1>
          <div className={`conexion-status ${conexionStatus.conectado ? 'conectado' : 'desconectado'}`}>
            {conexionStatus.conectado ? '✅ Backend Conectado' : '⚠️ Backend Desconectado'}
          </div>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          + Nueva Matrícula
        </button>
      </header>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Registrar Nueva Matrícula</h2>
              <button 
                onClick={() => setShowForm(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Estado de Conexión</label>
                <div className={`conexion-badge ${conexionStatus.conectado ? 'conectado' : 'desconectado'}`}>
                  {conexionStatus.conectado ? '✅ Conectado al Backend' : '❌ Backend No Disponible'}
                </div>
                {!conexionStatus.conectado && (
                  <div className="conexion-alert">
                    <strong>Modo Demo:</strong> Las matrículas se simularán localmente.
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Estudiante *</label>
                  <select
                    name="estudianteId"
                    value={formData.estudianteId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar Estudiante</option>
                    {estudiantes.map(est => (
                      <option key={est.estudianteId} value={est.estudianteId}>
                        {est.nombre} - {est.email} (ID: {est.estudianteId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Sección *</label>
                  <select
                    name="seccionId"
                    value={formData.seccionId}
                    onChange={handleChange}
                    required
                  >
                    <option value="1">Matemáticas - Sección A</option>
                    <option value="2">Ciencias - Sección B</option>
                    <option value="3">Literatura - Sección C</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Costo ($) *</label>
                  <input
                    type="number"
                    name="costo"
                    value={formData.costo}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label>Método de Pago *</label>
                  <select
                    name="metodoPago"
                    value={formData.metodoPago}
                    onChange={handleChange}
                    required
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TARJETA">Tarjeta de Crédito/Débito</option>
                    <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                    <option value="PAYPAL">PayPal</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={() => setShowForm(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? '⌛ Enviando...' : '📤 Registrar Matrícula'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="matriculas-content">
        <div className="matriculas-list">
          <h2>Matrículas Registradas</h2>
          {matriculas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No hay matrículas registradas</h3>
              <p>Haz clic en "Nueva Matrícula" para registrar la primera matrícula</p>
              {!conexionStatus.conectado && (
                <div className="demo-notice">
                  <strong>Modo Demo:</strong> Las matrículas se guardarán localmente en el navegador.
                </div>
              )}
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Estudiante</th>
                    <th>Sección</th>
                    <th>Costo</th>
                    <th>Método Pago</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {matriculas.map(matricula => (
                    <tr key={matricula.matriculaId}>
                      <td className="matricula-id">#{matricula.matriculaId}</td>
                      <td className="estudiante-name">{matricula.nombreCompletoEstudiante}</td>
                      <td>{getSeccionNombre(matricula.seccionId)}</td>
                      <td className="costo">${matricula.costo?.toFixed(2)}</td>
                      <td>{getMetodoPagoNombre(matricula.metodoPago)}</td>
                      <td>
                        <span className={`status ${matricula.estado?.toLowerCase()}`}>
                          {matricula.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Matriculas;