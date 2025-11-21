import React, { useState, useEffect } from 'react';
import { ShoppingCart, FileText, LogOut, User, DollarSign } from 'lucide-react';
import './styles.css';
import ProductosComponent from './ProductosComponent';
import HeaderComponent from './HeaderComponent';
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";
import HomePage from './HomePage';
import DashboardPage from './DashboardPage';



// Hook 1: useAuth
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (dni, contrasena) => {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dni, contrasena })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    const data = await response.json();
    setUser(data.usuario);
    localStorage.setItem('user', JSON.stringify(data.usuario));
    return data;
  };

  const register = async (userData) => {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    return await response.json();
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return { user, login, register, logout, loading };
};





export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const authData = useAuth();

  useEffect(() => {
    if (!authData.loading && authData.user && currentPage === 'home') {
      setCurrentPage('dashboard');
    }
  }, [authData.loading, authData.user]);

  if (authData.loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'login':
        return <LoginPage onNavigate={setCurrentPage} onLogin={authData.login} />;
      case 'register':
        return <RegisterPage onNavigate={setCurrentPage} onRegister={authData.register} />;
      case 'dashboard':
        return authData.user ? (
          <>
            <HeaderComponent
              user={authData.user}
              onLogout={() => {
                authData.logout();
                setCurrentPage('home');
              }}
            />
            <DashboardPage />
          </>
        ) : (
          <HomePage onNavigate={setCurrentPage} />
        );
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return <div className="app">{renderPage()}</div>;
}