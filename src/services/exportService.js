import { api } from './api';
import { authService } from './auth';

export const exportService = {
  async downloadUserReports(formato = 'pdf') {
    const user = authService.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    try {
      const response = await api.get(`/export/user/${user.id}?formato=${formato}`, {
        responseType: 'blob' // Importante para descargas
      });

      // Crear URL para descarga
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      
      // Crear elemento de descarga
      const link = document.createElement('a');
      link.href = url;
      
      // Nombre del archivo según formato
      const extension = formato.toLowerCase();
      const timestamp = new Date().toISOString().split('T')[0];
      link.download = `reportes_ambientales_${timestamp}.${extension}`;
      
      // Trigger descarga
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Liberar memoria
      window.URL.revokeObjectURL(url);

      return { success: true, formato };

    } catch (error) {
      console.error('Error descargando reportes:', error);
      throw new Error('Error al descargar los reportes: ' + (error.response?.data?.error || error.message));
    }
  },

  // Método para previsualizar estadísticas antes de descargar
  async getExportStats() {
    const user = authService.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const response = await api.get(`/reports/stats/${user.id}`);
    return response.data;
  }
};