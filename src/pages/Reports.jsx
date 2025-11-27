import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth';
import { reportsService } from '../services/reports';
import { exportService } from '../services/exportService';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportSuccess, setExportSuccess] = useState('');
  const navigate = useNavigate();

  // Verificar autenticación
  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
    }
  }, [navigate]);

  // Cargar datos
  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = async () => {
    try {
      setLoading(true);
      const user = authService.getUser();
      
      // Cargar estadísticas y reportes recientes
      const statsData = await reportsService.getUserReportsStats();
      setStats(statsData.stats);
      setRecentReports(statsData.recentReports);
      
      // Cargar todos los reportes del usuario
      const userReports = await reportsService.getUserReports();
      setReports(userReports);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar los reportes');
    } finally {
      setLoading(false);
    }
  };

  // Función para descargar reportes
  const descargarReportes = async (formato) => {
    setExportLoading(true);
    setError('');
    setExportSuccess('');

    try {
      await exportService.downloadUserReports(formato);
      setExportSuccess(`✅ Reportes descargados en formato ${formato.toUpperCase()}`);
      
      // Ocultar mensaje después de 5 segundos
      setTimeout(() => setExportSuccess(''), 5000);
    } catch (err) {
      setError('Error al descargar reportes: ' + err.message);
    } finally {
      setExportLoading(false);
    }
  };

  // Función para previsualizar estadísticas de exportación
  const previsualizarExportacion = () => {
    if (!stats || stats.total_reportes === 0) {
      setError('No hay reportes para exportar');
      return;
    }

    setExportSuccess(`📊 Listo para exportar: ${stats.total_reportes} reportes (${stats.pendientes} pendientes, ${stats.en_proceso} en proceso, ${stats.resueltos} resueltos)`);
    setTimeout(() => setExportSuccess(''), 4000);
  };

  const getStatusColor = (estado) => {
    switch (estado) {
      case 'pendiente': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'en_proceso': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resuelto': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (estado) => {
    switch (estado) {
      case 'pendiente': return 'Pendiente';
      case 'en_proceso': return 'En Proceso';
      case 'resuelto': return 'Resuelto';
      default: return estado;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-green to-primary-pink bg-clip-text text-transparent">
          Mis Reportes Ambientales
        </h1>
        <p className="text-gray-600 mt-2">Gestiona, sigue y exporta tus reportes</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {exportSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {exportSuccess}
        </div>
      )}

      {/* Dashboard de Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Total Reportes */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-primary-green/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Reportes</p>
              <p className="text-3xl font-bold text-primary-green">{stats?.total_reportes || 0}</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>

        {/* Pendientes */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-600">{stats?.pendientes || 0}</p>
            </div>
            <div className="text-3xl">⏳</div>
          </div>
        </div>

        {/* En Proceso */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En Proceso</p>
              <p className="text-3xl font-bold text-blue-600">{stats?.en_proceso || 0}</p>
            </div>
            <div className="text-3xl">🔄</div>
          </div>
        </div>

        {/* Resueltos */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resueltos</p>
              <p className="text-3xl font-bold text-green-600">{stats?.resueltos || 0}</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>
      </div>

      {/* Barra de Herramientas de Exportación */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-primary-pink/20 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Exportar Reportes</h2>
            <p className="text-gray-600 text-sm">Descarga tus reportes en diferentes formatos</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={previsualizarExportacion}
              disabled={!stats || stats.total_reportes === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition disabled:opacity-50"
            >
              <span>📊</span>
              <span>Previsualizar</span>
            </button>
            
            <button
              onClick={() => descargarReportes('pdf')}
              disabled={exportLoading || !stats || stats.total_reportes === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
            >
              <span>📄</span>
              <span>{exportLoading ? 'Generando...' : 'PDF'}</span>
            </button>
            
            <button
              onClick={() => descargarReportes('csv')}
              disabled={exportLoading || !stats || stats.total_reportes === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition disabled:opacity-50"
            >
              <span>📊</span>
              <span>{exportLoading ? 'Generando...' : 'CSV'}</span>
            </button>
            
            <button
              onClick={() => descargarReportes('json')}
              disabled={exportLoading || !stats || stats.total_reportes === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition disabled:opacity-50"
            >
              <span>🔧</span>
              <span>{exportLoading ? 'Generando...' : 'JSON'}</span>
            </button>
          </div>
        </div>

        {/* Información de exportación */}
        {stats && stats.total_reportes > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-primary-green">{stats.total_reportes}</div>
                <div className="text-gray-600">Total reportes</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-yellow-600">{stats.pendientes}</div>
                <div className="text-gray-600">Pendientes</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-blue-600">{stats.en_proceso}</div>
                <div className="text-gray-600">En proceso</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-green-600">{stats.resueltos}</div>
                <div className="text-gray-600">Resueltos</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de Reportes */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg border border-primary-green/20 overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex justify-between items-center p-6">
                <h2 className="text-xl font-semibold text-gray-800">Mis Reportes</h2>
                <Link 
                  to="/new-report" 
                  className="bg-gradient-to-r from-primary-green to-primary-pink text-white px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition"
                >
                  + Nuevo Reporte
                </Link>
              </div>
            </div>

            <div className="p-6">
              {reports.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No hay reportes aún</h3>
                  <p className="text-gray-500 mb-4">Comienza reportando un incidente ambiental en tu comunidad</p>
                  <Link 
                    to="/new-report" 
                    className="bg-gradient-to-r from-primary-green to-primary-pink text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition"
                  >
                    Crear Primer Reporte
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div 
                      key={report.id} 
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{report.icono}</span>
                          <div>
                            <h3 className="font-semibold text-gray-800">{report.titulo}</h3>
                            <p className="text-sm text-gray-600">{report.tipo_incidente}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.estado)}`}>
                          {getStatusText(report.estado)}
                        </span>
                      </div>
                      
                      <p className="text-gray-700 mb-3 truncate-2-lines">{report.descripcion}</p>
                      
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <span>📍 {report.ubicacion}</span>
                          <span>📅 {formatDate(report.fecha_reporte)}</span>
                        </div>
                        {report.imagen && (
                          <span className="text-primary-pink">📷 Con imagen</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Reportes Recientes y Acciones */}
        <div className="space-y-6">
          {/* Reportes Recientes */}
          <div className="bg-white rounded-2xl shadow-lg border border-primary-pink/20 overflow-hidden">
            <div className="border-b border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800 flex items-center">
                <span className="text-lg mr-2">🕒</span>
                Reportes Recientes
              </h3>
            </div>
            <div className="p-4">
              {recentReports.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No hay reportes recientes</p>
              ) : (
                <div className="space-y-3">
                  {recentReports.map((report) => (
                    <div key={report.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                      <span className="text-xl">{report.icono}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{report.titulo}</p>
                        <p className="text-xs text-gray-500">{formatDate(report.fecha_reporte)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(report.estado)}`}>
                        {getStatusText(report.estado).charAt(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Exportación Rápida */}
          <div className="bg-white rounded-2xl shadow-lg border border-primary-green/20 overflow-hidden">
            <div className="border-b border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800 flex items-center">
                <span className="text-lg mr-2">💾</span>
                Exportación Rápida
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <button 
                onClick={() => descargarReportes('pdf')}
                disabled={exportLoading || !stats || stats.total_reportes === 0}
                className="flex items-center space-x-3 p-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition w-full text-left disabled:opacity-50"
              >
                <span className="text-xl">📄</span>
                <div>
                  <span className="font-medium">Descargar PDF</span>
                  <p className="text-xs text-red-500">Formato legible</p>
                </div>
              </button>
              
              <button 
                onClick={() => descargarReportes('csv')}
                disabled={exportLoading || !stats || stats.total_reportes === 0}
                className="flex items-center space-x-3 p-3 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition w-full text-left disabled:opacity-50"
              >
                <span className="text-xl">📊</span>
                <div>
                  <span className="font-medium">Descargar CSV</span>
                  <p className="text-xs text-green-500">Para Excel/Sheets</p>
                </div>
              </button>

              <button 
                onClick={() => descargarReportes('json')}
                disabled={exportLoading || !stats || stats.total_reportes === 0}
                className="flex items-center space-x-3 p-3 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition w-full text-left disabled:opacity-50"
              >
                <span className="text-xl">🔧</span>
                <div>
                  <span className="font-medium">Descargar JSON</span>
                  <p className="text-xs text-purple-500">Para análisis de datos</p>
                </div>
              </button>
            </div>
          </div>

          {/* Acciones Rápidas */}
          <div className="bg-white rounded-2xl shadow-lg border border-primary-green/20 overflow-hidden">
            <div className="border-b border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800 flex items-center">
                <span className="text-lg mr-2">⚡</span>
                Acciones Rápidas
              </h3>
            </div>
            <div className="p-4 space-y-3">
              <Link 
                to="/new-report" 
                className="flex items-center space-x-3 p-3 bg-green-50 text-primary-green rounded-lg hover:bg-green-100 transition"
              >
                <span className="text-xl">📝</span>
                <span className="font-medium">Nuevo Reporte</span>
              </Link>
              
              <Link 
                to="/ai-assistant" 
                className="flex items-center space-x-3 p-3 bg-pink-50 text-primary-pink rounded-lg hover:bg-pink-100 transition"
              >
                <span className="text-xl">🤖</span>
                <span className="font-medium">Asistente IA</span>
              </Link>
              
              <button 
                onClick={loadReportsData}
                className="flex items-center space-x-3 p-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition w-full text-left"
              >
                <span className="text-xl">🔄</span>
                <span className="font-medium">Actualizar Datos</span>
              </button>
            </div>
          </div>

          {/* Información del Usuario */}
          <div className="bg-gradient-to-r from-primary-green to-primary-pink rounded-2xl p-6 text-white">
            <div className="text-center">
              <div className="text-4xl mb-2">🌿</div>
              <h3 className="font-semibold mb-1">¡Gracias por contribuir!</h3>
              <p className="text-sm opacity-90">
                Has creado {stats?.total_reportes || 0} reportes ambientales
              </p>
              <div className="mt-4 text-xs opacity-80">
                Cada reporte ayuda a mejorar nuestro ambiente
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;