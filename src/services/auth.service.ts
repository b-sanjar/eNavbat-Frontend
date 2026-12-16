import apiService from './api.service';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ApiResponse,
} from '../types';
import { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from '../constants/config';

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiService.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    );
    
    if (response.success && response.data) {
      this.saveAuthData(response.data);
    }
    
    return response.data;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await apiService.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      data
    );

    if (response.success && response.data) {
      this.saveAuthData(response.data);
    }

    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } finally {
      this.clearAuthData();
    }
  }

  async refreshToken(refreshToken: string): Promise<string> {
    const response = await apiService.post<ApiResponse<{ token: string }>>(
      '/auth/refresh',
      { refreshToken }
    );
    
    if (response.success && response.data) {
      localStorage.setItem(TOKEN_KEY, response.data.token);
      return response.data.token;
    }
    
    throw new Error('Failed to refresh token');
  }

  /** Asks the API to email a password reset link. The answer is the same whether or not the account exists. */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await apiService.post<ApiResponse<{ message: string }>>(
      '/auth/forgot-password',
      { email }
    );
    return response.data;
  }

  /** Sets a new password with the token from the emailed link. */
  async resetPassword(token: string, password: string): Promise<void> {
    await apiService.post<ApiResponse<{ ok: boolean }>>('/auth/reset-password', {
      token,
      password,
    });
  }

  private saveAuthData(data: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }

  private clearAuthData(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser() {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new AuthService();
