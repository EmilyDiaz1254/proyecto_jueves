import React from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/auth';

const Home = () => {
  const user = authService.getUser();

  return (
    <div className="text-center">
      <div className="bg-gradient-to-r from-primary-green to-primary-pink text-white py-20 rounded-3xl mb-12">
        <h1 className="text-5xl font-bold mb-6">🌿 cuidaAmbiental</h1>
        <p className="text-xl mb-8">Reporta incidentes ambientales y recibe ayuda inteligente en tiempo real</p>
        <div className="space-x-4">
          <Link 
            to="/new-report" 
            className="bg-white text-primary-green px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition"
          >
            Reportar Incidente
          </Link>
          <Link 
            to="/ai-assistant" 
            className="bg-primary-pink text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-pink-dark transition"
          >
            Asistente IA
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-primary-green/20">
          <div className="text-4xl mb-4">📝</div>
          <h3 className="text-xl font-semibold mb-2 text-primary-green">Reporta Incidentes</h3>
          <p className="text-gray-600">Registra problemas ambientales con ubicación y descripción detallada</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-primary-pink/20">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-xl font-semibold mb-2 text-primary-pink">Asistente IA</h3>
          <p className="text-gray-600">Recibe recomendaciones inteligentes y soluciones personalizadas</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-primary-green/20">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2 text-primary-green">Seguimiento</h3>
          <p className="text-gray-600">Monitorea el estado de tus reportes y contribuciones ambientales</p>
        </div>
      </div>

      {!user && (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-primary-pink/20 max-w-md mx-auto">
          <h3 className="text-xl font-semibold mb-4 text-primary-pink">¡Únete a nuestra comunidad!</h3>
          <p className="text-gray-600 mb-6">Regístrate para comenzar a reportar incidentes ambientales</p>
          <div className="space-y-3">
            <Link 
              to="/register" 
              className="block w-full bg-gradient-to-r from-primary-green to-primary-pink text-white py-3 rounded-lg font-semibold hover:opacity-90 transition text-center"
            >
              Crear Cuenta
            </Link>
            <Link 
              to="/login" 
              className="block w-full border border-primary-green text-primary-green py-3 rounded-lg font-semibold hover:bg-primary-green hover:text-white transition text-center"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;