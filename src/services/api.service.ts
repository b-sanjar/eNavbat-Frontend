import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_BASE_URL, TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from '../constants/config';

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /** The refresh in progress, shared by every request that got a 401 meanwhile. */
  private refreshing: Promise<string> | null = null;

  /**
   * Gets a new access token. Each refresh token works only once, so requests
   * that fail together share one refresh, and the new refresh token is saved.
   */
  private refreshAccessToken(): Promise<string> {
    if (!this.refreshing) {
      this.refreshing = this.requestNewTokens().finally(() => {
        this.refreshing = null;
      });
    }
    return this.refreshing;
  }

  private async requestNewTokens(retried = false): Promise<string> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      throw new Error('No refresh token');
    }
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
      const token = response.data?.data?.token;
      if (!token) {
        throw new Error('Invalid refresh response');
      }
      localStorage.setItem(TOKEN_KEY, token);
      const nextRefreshToken = response.data?.data?.refreshToken;
      if (nextRefreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, nextRefreshToken);
      }
      return token;
    } catch (error) {
      // Another tab may have just used this refresh token and saved a newer one.
      const latest = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!retried && latest && latest !== refreshToken) {
        return this.requestNewTokens(true);
      }
      throw error;
    }
  }

  private setupInterceptors() {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        const requestUrl = (originalRequest?.url ?? '').toString();
        const isAuthRequest =
          requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
        if (isAuthRequest) {
          return Promise.reject(error);
        }

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const token = await this.refreshAccessToken();
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return this.axiosInstance(originalRequest);
          } catch (refreshError) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(REFRESH_TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.get(url, config);
    return response.data;
  }

  public async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.post(url, data, config);
    return response.data;
  }

  public async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.put(url, data, config);
    return response.data;
  }

  public async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.patch(url, data, config);
    return response.data;
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.delete(url, config);
    return response.data;
  }
}

export default new ApiService();
