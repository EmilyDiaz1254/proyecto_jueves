import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';
import { reportsService } from '../services/reports';
import { aiService } from '../services/aiService';

const NewReport = () => {
  const [formData, setFormData] = useState({
    tipo_incidente_id: '',
    titulo: '',
    descripcion: '',
    ubicacion: '',
    latitud: '',
    longitud: '',
    imagen: ''
  });
  const [tiposIncidente, setTiposIncidente] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAIRecommendations, setShowAIRecommendations] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const tipos = [
      { id: 1, nombre: 'Ruido', icono: '🔊' },
      { id: 2, nombre: 'Basura', icono: '🗑️' },
      { id: 3, nombre: 'Humo', icono: '💨' },
      { id: 4, nombre: 'Agua', icono: '💧' },
      { id: 5, nombre: 'Aire', icono: '🌫️' },
      { id: 6, nombre: 'Deforestación', icono: '🌳' },
      { id: 7, nombre: 'Químicos', icono: '⚠️' },
      { id: 8, nombre: 'Otro', icono: '❓' }
    ];
    setTiposIncidente(tipos);
  }, []);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getAIRecommendations = async () => {
    if (!formData.descripcion) {
      setError('Por favor, escribe una descripción primero');
      return;
    }

    setAiLoading(true);
    setError('');

    try {
      const tipoNombre = tiposIncidente.find(t => t.id == formData.tipo_incidente_id)?.nombre || '';
      const result = await aiService.getRecommendations({
        descripcion: formData.descripcion,
        tipo_incidente: tipoNombre,
        ubicacion: formData.ubicacion
      });

      setAiRecommendations(result.recomendacion);
      setShowAIRecommendations(true);
    } catch (err) {
      setError('Error al obtener recomendaciones de IA: ' + (err.response?.data?.error || err.message));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await reportsService.createReport(formData);
      setSuccess('¡Reporte creado exitosamente!');
      
      setFormData({
        tipo_incidente_id: '',
        titulo: '',
        descripcion: '',
        ubicacion: '',
        latitud: '',
        longitud: '',
        imagen: ''
      });

      setTimeout(() => {
        navigate('/reports');
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el reporte');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitud: position.coords.latitude,
            longitud: position.coords.longitude
          }));
        },
        (error) => {
          console.error('Error obteniendo ubicación:', error);
          setError('No se pudo obtener la ubicación automática');
        }
      );
    } else {
      setError('La geolocalización no es soportada por este navegador');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-primary-green/20">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-green to-primary-pink bg-clip-text text-transparent">
            Nuevo Reporte Ambiental
          </h2>
          <p className="text-gray-600 mt-2">Reporta un incidente ambiental en tu comunidad</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Incidente *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {tiposIncidente.map((tipo) => (
                <button
                  key={tipo.id}
                  type="button"
                  onClick={() => setFormData({...formData, tipo_incidente_id: tipo.id})}
                  className={`p-3 border-2 rounded-lg text-center transition ${
                    formData.tipo_incidente_id == tipo.id
                      ? 'border-primary-pink bg-pink-50 text-primary-pink'
                      : 'border-gray-200 hover:border-primary-green hover:bg-green-50'
                  }`}
                >
                  <div className="text-2xl mb-1">{tipo.icono}</div>
                  <div className="text-sm font-medium">{tipo.nombre}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título del Reporte *
            </label>
            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Ej: Acumulación de basura en el parque central"
              maxLength="200"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción Detallada *
            </label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              required
              rows="4"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Describe el problema ambiental en detalle..."
            />
            
            <div className="flex justify-between items-center mt-2">
              <button
                type="button"
                onClick={getAIRecommendations}
                disabled={aiLoading || !formData.descripcion}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-pink text-white rounded-lg hover:bg-primary-pink-dark transition disabled:opacity-50"
              >
                <span>🤖</span>
                <span>{aiLoading ? 'Obteniendo recomendaciones...' : 'Obtener recomendaciones IA'}</span>
              </button>
            </div>
          </div>

          {showAIRecommendations && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-green-800 flex items-center">
                  <span className="text-lg mr-2">🌿</span>
                  Recomendaciones de IA
                </h4>
                <button
                  onClick={() => setShowAIRecommendations(false)}
                  className="text-green-600 hover:text-green-800"
                >
                  ✕
                </button>
              </div>
              <div className="text-green-700 whitespace-pre-line">
                {aiRecommendations}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ubicación *
            </label>
            <input
              type="text"
              name="ubicacion"
              value={formData.ubicacion}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Ej: Parque Central, Calle Principal #123"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Latitud
              </label>
              <input
                type="number"
                step="any"
                name="latitud"
                value={formData.latitud}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
                placeholder="Ej: 4.710989"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Longitud
              </label>
              <input
                type="number"
                step="any"
                name="longitud"
                value={formData.longitud}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
                placeholder="Ej: -74.072092"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={getCurrentLocation}
            className="flex items-center space-x-2 px-4 py-2 border border-primary-green text-primary-green rounded-lg hover:bg-primary-green hover:text-white transition"
          >
            <span>📍</span>
            <span>Usar mi ubicación actual</span>
          </button>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL de Imagen (Opcional)
            </label>
            <input
              type="url"
              name="imagen"
              value={formData.imagen}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="https://ejemplo.com/imagen.jpg"
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !formData.tipo_incidente_id}
              className="flex-1 bg-gradient-to-r from-primary-green to-primary-pink text-white py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Creando Reporte...' : 'Crear Reporte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewReport;