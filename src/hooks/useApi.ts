import { useState, useCallback } from 'react';
import apiClient from '../api/client';
import { AxiosRequestConfig, AxiosError } from 'axios';

interface UseApiResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  execute: (config?: AxiosRequestConfig) => Promise<T | null>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

export function useApi<T = any>(
  initialUrl: string,
  initialMethod: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
  initialConfig?: AxiosRequestConfig
): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (configOverride?: AxiosRequestConfig): Promise<T | null> => {
      setIsLoading(true);
      setError(null);
      
      try {
        const config: AxiosRequestConfig = {
          url: initialUrl,
          method: initialMethod,
          ...initialConfig,
          ...configOverride,
        };

        const response = await apiClient.request<T>(config);
        setData(response.data);
        return response.data;
      } catch (err: any) {
        let errorMessage = 'Wystąpił błąd podczas łączenia z serwerem.';
        
        if (err instanceof AxiosError) {
          if (err.response) {
            errorMessage = err.response.data?.error || err.response.data?.message || `Błąd serwera: ${err.response.status}`;
          } else if (err.request) {
            errorMessage = 'Brak odpowiedzi od serwera. Sprawdź połączenie.';
          }
        }
        
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [initialUrl, initialMethod, initialConfig]
  );

  return { data, isLoading, error, execute, setData };
}
