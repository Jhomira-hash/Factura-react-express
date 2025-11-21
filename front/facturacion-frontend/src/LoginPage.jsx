import React, { useState } from 'react';

const LoginPage = ({ onNavigate, onLogin }) => {
  const [dni, setDni] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await onLogin(dni, contrasena);
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-container">
        <h2>Iniciar Sesión</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>DNI</label>
          <input
            type="text"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            maxLength="8"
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
          className="btn btn-primary btn-block"
        >
          {loading ? 'Cargando...' : 'Ingresar'}
        </button>

        <p className="auth-link">
          ¿No tienes cuenta?{' '}
          <button
            onClick={() => onNavigate('register')}
            className="link"
          >
            Regístrate
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
