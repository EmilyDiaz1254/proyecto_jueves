import { api } from './api';
import { authService } from './auth';

export const aiService = {
  async getRecommendations(reportData) {
    const user = authService.getUser();
    const data = {
      ...reportData,
      usuario_id: user?.id
    };

    const response = await api.post('/ai/recommendations', data);
    return response.data;
  },

  async chatWithAI(mensaje, historial = []) {
    const user = authService.getUser();
    const data = {
      mensaje,
      historial,
      usuario_id: user?.id
    };

    const response = await api.post('/ai/chat', data);
    return response.data;
  },

  // Nuevo método para opciones específicas
  async getSpecificOption(mensajeOriginal, opcionSeleccionada) {
    const user = authService.getUser();
    const data = {
      mensaje: `Profundizar en esta opción: ${opcionSeleccionada}. Contexto original: ${mensajeOriginal}`,
      usuario_id: user?.id
    };

    const response = await api.post('/ai/chat', data);
    return response.data;
  }
};