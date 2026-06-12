import apiService from './api.service';
import type { Department, ApiResponse } from '../types';

class DepartmentService {
  async getDepartments(): Promise<Department[]> {
    const response = await apiService.get<ApiResponse<Department[]>>('/departments');
    return response.data;
  }

  async getDepartmentById(id: string): Promise<Department> {
    const response = await apiService.get<ApiResponse<Department>>(`/departments/${id}`);
    return response.data;
  }

  async createDepartment(data: Omit<Department, 'id'>): Promise<Department> {
    const response = await apiService.post<ApiResponse<Department>>('/departments', data);
    return response.data;
  }

  async updateDepartment(id: string, data: Partial<Department>): Promise<Department> {
    const response = await apiService.put<ApiResponse<Department>>(`/departments/${id}`, data);
    return response.data;
  }

  async deleteDepartment(id: string): Promise<void> {
    await apiService.delete(`/departments/${id}`);
  }
}

export default new DepartmentService();
