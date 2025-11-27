import { api } from './api';
import { authService } from './auth';

export const reportsService = {
  async createReport(reportData) {
    const user = authService.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const reportWithUser = {
      ...reportData,
      usuario_id: user.id
    };

    const response = await api.post('/reports', reportWithUser);
    return response.data;
  },

  async getUserReports() {
    const user = authService.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const response = await api.get(`/reports/user/${user.id}`);
    return response.data;
  },

  async getAllReports() {
    const response = await api.get('/reports/all');
    return response.data;
  },

  async getUserReportsStats() {
    const user = authService.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const response = await api.get(`/reports/stats/${user.id}`);
    return response.data;
  }
};