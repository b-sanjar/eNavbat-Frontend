import apiService from './api.service';
import type { ApiResponse, Statistics } from '../types';

export interface AdminStats extends Statistics {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  monthlyRevenue: number;
}

export interface DoctorStats {
  todayAppointments: number;
  totalPatients: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface PatientStats {
  todayAppointments: number;
  totalAppointments: number;
  pendingAppointments: number;
}

export interface ReceptionStats {
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
}

class StatsService {
  async getAdminStats(): Promise<AdminStats> {
    const response = await apiService.get<ApiResponse<AdminStats>>('/stats/admin');
    return response.data;
  }

  async getDoctorStats(userId: string): Promise<DoctorStats> {
    const response = await apiService.get<ApiResponse<DoctorStats>>(`/stats/doctor/${userId}`);
    return response.data;
  }

  async getPatientStats(userId: string): Promise<PatientStats> {
    const response = await apiService.get<ApiResponse<PatientStats>>(`/stats/patient/${userId}`);
    return response.data;
  }

  async getReceptionStats(): Promise<ReceptionStats> {
    const response = await apiService.get<ApiResponse<ReceptionStats>>('/stats/reception');
    return response.data;
  }
}

export default new StatsService();
