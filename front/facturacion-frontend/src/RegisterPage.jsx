import React, { useState } from 'react';

//hooks local permite la solicitud y manejo de errores de la api
const useApiData = () => {
  const consultarDNI = async (dni) => {
    try {
      const response = await fetch(`http://localhost:3000/api/reniec/${dni}`);
      if (!response.ok) throw new Error('Error consultando DNI');
      return response.json();
    } catch (err) {
      throw err;
    }
  };

  return { consultarDNI };
};

const RegisterPage = ({ onNavigate, onRegister }) => {
  const [dni, setDni] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [consultando, setConsultando] = useState(false);

  const { consultarDNI } = useApiData();

  const handleDNIBlur = async () => {
    if (dni.length === 8) {
      setConsultando(true);
      try {
        const data = await consultarDNI(dni);
        setNombre(data.nombres);
        setApellido(`${data.apellidoPaterno} ${data.apellidoMaterno}`);
      } catch (err) {
        setError('No se pudo consultar el DNI');
      } finally {
        setConsultando(false);
      }
    }
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await onRegister({ dni, nombre, apellido, correo, contrasena });
      alert('Registro exitoso. Por favor inicia sesión.');
      onNavigate('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-container">
        <h2>Registro</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>DNI</label>
          <input
            type="text"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            onBlur={handleDNIBlur}
            maxLength="8"
            className="input"
          />
          {consultando && <p className="help-text">Consultando RENIEC...</p>}
        </div>

        <div className="form-group">
          <label>Nombres</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="input"
          />
        </div>

        <div className="form-group">
          <label>Apellidos</label>
          <input
            type="text"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            className="input"
          />
        </div>

        <div className="form-group">
          <label>Correo</label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="input"
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            className="input"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn btn-success btn-block"
        >
          {loading ? 'Registrando...' : 'Registrarse'}
        </button>

        <p className="auth-link">
          ¿Ya tienes cuenta?{' '}
          <button onClick={() => onNavigate('login')} className="link">
            Inicia sesión
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
