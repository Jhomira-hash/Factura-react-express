import React from 'react';
import { FileText, LogOut, User } from 'lucide-react';
import './styles.css';

const HeaderComponent = ({ user, onLogout }) => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="header-brand">
          <FileText size={28} />
          <h1>FacturaFácil</h1>
        </div>
        {user && (
          <div className="header-user">
            <div className="user-info">
              <User size={20} />
              <span>{user.nombre} {user.apellido}</span>
            </div>
            <button onClick={onLogout} className="btn btn-logout">
              <LogOut size={18} />
              Salir
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default HeaderComponent;