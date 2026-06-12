import apiService from './api.service';
import type { Doctor, ApiResponse, DaySchedule } from '../types';

class DoctorService {
  async getDoctors(departmentId?: string): Promise<Doctor[]> {
    const response = await apiService.get<ApiResponse<Doctor[]>>(
      '/doctors',
      { params: { departmentId } }
    );
    return response.data;
  }

  async getDoctorById(id: string): Promise<Doctor> {
    const response = await apiService.get<ApiResponse<Doctor>>(
      `/doctors/${id}`
    );
    return response.data;
  }

  async getDoctorByUser(userId: string): Promise<Doctor> {
    const response = await apiService.get<ApiResponse<Doctor>>(
      `/doctors/by-user/${userId}`
    );
    return response.data;
  }

  async getDoctorSchedule(doctorId: string, date: string): Promise<DaySchedule> {
    const response = await apiService.get<ApiResponse<DaySchedule>>(
      `/doctors/${doctorId}/schedule`,
      { params: { date } }
    );
    return response.data;
  }

  async createDoctor(data: Partial<Doctor> & { password?: string }): Promise<Doctor> {
    const response = await apiService.post<ApiResponse<Doctor>>('/doctors', data);
    return response.data;
  }

  async updateDoctorProfile(id: string, data: Partial<Doctor>): Promise<Doctor> {
    const response = await apiService.put<ApiResponse<Doctor>>(
      `/doctors/${id}`,
      data
    );
    return response.data;
  }

  async updateWorkingHours(id: string, workingHours: Doctor['workingHours']): Promise<Doctor> {
    const response = await apiService.patch<ApiResponse<Doctor>>(
      `/doctors/${id}/working-hours`,
      { workingHours }
    );
    return response.data;
  }
}

export default new DoctorService();
