import apiService from './api.service';
import type { ApiResponse, Notification } from '../types';

class NotificationService {
  async getNotifications(params?: { userId?: string; role?: string; isRead?: boolean }): Promise<Notification[]> {
    const response = await apiService.get<ApiResponse<Notification[]>>('/notifications', { params });
    return response.data;
  }

  async markRead(id: string): Promise<Notification> {
    const response = await apiService.patch<ApiResponse<Notification>>(`/notifications/${id}/read`);
    return response.data;
  }

  async markAllRead(payload: { userId?: string; role?: string }): Promise<void> {
    await apiService.patch('/notifications/read-all', payload);
  }
}

export default new NotificationService();
