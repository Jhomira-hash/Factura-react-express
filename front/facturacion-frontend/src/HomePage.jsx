import React from 'react';
import { ShoppingCart, FileText, DollarSign } from 'lucide-react';
import './styles.css';

export default function HomePage({ onNavigate }) {
  return (
    <div className="page home-page">
      <div className="home-container">
        <FileText size={80} className="home-icon" />
        <h1 className="home-title">FacturaFácil</h1>
        <p className="home-subtitle">Sistema de facturación electrónica simple y eficiente</p>

        <div className="home-buttons">
          <button className="btn btn-primary btn-large" onClick={() => onNavigate('login')}>
            Iniciar Sesión
          </button>
          <button className="btn btn-success btn-large" onClick={() => onNavigate('register')}>
            Registrarse
          </button>
        </div>

        <div className="home-features">
          <div className="feature-card">
            <ShoppingCart size={48} className="feature-icon" />
            <h3>Facturación Rápida</h3>
            <p>Genera boletas y facturas en segundos</p>
          </div>
          <div className="feature-card">
            <DollarSign size={48} className="feature-icon" />
            <h3>Tipo de Cambio</h3>
            <p>Conversión automática PEN/USD</p>
          </div>
          <div className="feature-card">
            <FileText size={48} className="feature-icon" />
            <h3>PDF Automático</h3>
            <p>Descarga tus comprobantes al instante</p>
          </div>
        </div>
      </div>
    </div>
  );
}
