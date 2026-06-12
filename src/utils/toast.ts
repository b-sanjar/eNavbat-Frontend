import axios from 'axios';
import { toast, type ToastOptions } from 'react-toastify';

const DEFAULT_OPTIONS: ToastOptions = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const notifySuccess = (message: string, options?: ToastOptions) =>
  toast.success(message, { ...DEFAULT_OPTIONS, ...options });

export const notifyError = (message: string, options?: ToastOptions) =>
  toast.error(message, { ...DEFAULT_OPTIONS, ...options });

export const notifyInfo = (message: string, options?: ToastOptions) =>
  toast.info(message, { ...DEFAULT_OPTIONS, ...options });

export const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
};
