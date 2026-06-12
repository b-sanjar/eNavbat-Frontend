import apiService from './api.service';
import type {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  ApiResponse,
  PaginatedResponse,
} from '../types';

class AppointmentService {
  async getAppointments(filters?: AppointmentFilters): Promise<PaginatedResponse<Appointment>> {
    const response = await apiService.get<ApiResponse<PaginatedResponse<Appointment>>>(
      '/appointments',
      { params: filters }
    );
    return response.data;
  }

  async getAppointmentById(id: string): Promise<Appointment> {
    const response = await apiService.get<ApiResponse<Appointment>>(
      `/appointments/${id}`
    );
    return response.data;
  }

  async createAppointment(data: Partial<Appointment>): Promise<Appointment> {
    const response = await apiService.post<ApiResponse<Appointment>>(
      '/appointments',
      data
    );
    return response.data;
  }

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<Appointment> {
    const response = await apiService.put<ApiResponse<Appointment>>(
      `/appointments/${id}`,
      data
    );
    return response.data;
  }

  async updateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const response = await apiService.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/status`,
      { status }
    );
    return response.data;
  }

  async cancelAppointment(id: string, reason?: string): Promise<Appointment> {
    const response = await apiService.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/cancel`,
      { reason }
    );
    return response.data;
  }

  async rateAppointment(id: string, rating: number, review?: string): Promise<Appointment> {
    const response = await apiService.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/rate`,
      { rating, review }
    );
    return response.data;
  }

  async deleteAppointment(id: string): Promise<void> {
    await apiService.delete<ApiResponse<{ ok: boolean }>>(`/appointments/${id}`);
  }

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    const response = await apiService.get<ApiResponse<Appointment[]>>(
      `/appointments/patient/${patientId}`
    );
    return response.data;
  }

  async getDoctorAppointments(doctorId: string, date?: string): Promise<Appointment[]> {
    const response = await apiService.get<ApiResponse<Appointment[]>>(
      `/appointments/doctor/${doctorId}`,
      { params: { date } }
    );
    return response.data;
  }

  async getTodayAppointments(): Promise<Appointment[]> {
    const response = await apiService.get<ApiResponse<Appointment[]>>(
      '/appointments/today'
    );
    return response.data;
  }
}

export default new AppointmentService();
