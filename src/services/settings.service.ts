import apiService from './api.service';
import type { ApiResponse } from '../types';

export interface Settings {
  id: string;
  clinicName: string;
  phone: string;
  email: string;
  address: string;
}

class SettingsService {
  async getSettings(): Promise<Settings> {
    const response = await apiService.get<ApiResponse<Settings>>('/settings');
    return response.data;
  }

  async updateSettings(data: Omit<Settings, 'id'>): Promise<Settings> {
    const response = await apiService.put<ApiResponse<Settings>>('/settings', data);
    return response.data;
  }
}

export default new SettingsService();
