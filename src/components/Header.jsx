import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = authService.getUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/');
    window.location.reload();
  };

  const navItems = user ? [
    { path: '/', label: 'Inicio', icon: '🏠' },
    { path: '/new-report', label: 'Nuevo Reporte', icon: '📝' },
    { path: '/ai-assistant', label: 'Asistente IA', icon: '🤖' },
    { path: '/reports', label: 'Mis Reportes', icon: '📊' },
  ] : [
    { path: '/', label: 'Inicio', icon: '🏠' },
    { path: '/login', label: 'Login', icon: '👤' },
    { path: '/register', label: 'Registro', icon: '📝' },
  ];

  return (
    <header className="bg-white shadow-sm border-b border-primary-green/20">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">🌿</span>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-green to-primary-pink bg-clip-text text-transparent">
              cuidaAmbiental
            </span>
          </Link>
          
          <nav className="flex items-center space-x-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition ${
                  location.pathname === item.path
                    ? 'bg-primary-green text-white'
                    : 'text-gray-600 hover:bg-primary-green/10 hover:text-primary-green'
                }`}
              >
                <span>{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            ))}
            
            {user && (
              <div className="flex items-center space-x-4 ml-4">
                <span className="text-sm text-gray-600 hidden sm:inline">
                  Hola, {user.nombre}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition"
                >
                  <span>🚪</span>
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;