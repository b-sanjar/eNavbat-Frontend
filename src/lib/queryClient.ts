import axios from 'axios';
import { QueryClient } from '@tanstack/react-query';

/**
 * Shared cache for server data. Lists stay fresh for 30 seconds and reload
 * when the tab comes back into focus. A failed request is retried only when
 * the network or the server failed, never for a refused or invalid request.
 */
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          if (axios.isAxiosError(error) && error.response && error.response.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
    },
  });

export const queryClient = createQueryClient();
