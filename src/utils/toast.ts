import axios from 'axios';
import { toast, type ToastOptions } from 'react-toastify';
import { describeApiError } from './apiErrors';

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

/**
 * Message to show when something fails. API errors become short Uzbek text;
 * errors thrown by the app itself keep their own (already Uzbek) message.
 */
export const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    const message =
      data && typeof data === 'object' && 'message' in data && typeof (data as { message?: unknown }).message === 'string'
        ? (data as { message: string }).message
        : undefined;
    return describeApiError(
      { status: error.response?.status, message, timedOut: error.code === 'ECONNABORTED' },
      fallback
    );
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
};
