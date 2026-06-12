import apiService from './api.service';
import type { ApiResponse, User } from '../types';

class UserService {
  async getUsers(role?: string): Promise<User[]> {
    const response = await apiService.get<ApiResponse<User[]>>('/users', { params: { role } });
    return response.data;
  }

  async getUserById(id: string): Promise<User> {
    const response = await apiService.get<ApiResponse<User>>(`/users/${id}`);
    return response.data;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const response = await apiService.put<ApiResponse<User>>(`/users/${id}`, data);
    return response.data;
  }
}

export default new UserService();
