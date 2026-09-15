import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// For Android emulator to reach host localhost, we use 10.0.2.2
// For iOS simulator or web, localhost works fine.
// In production, this should be an actual domain.
const API_URL = 'http://10.0.2.2:80/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Bypass-Tunnel-Reminder': 'true', // Omija ekran ostrzegawczy Localtunnel
  },
});

// Request interceptor: dodawanie aktualnego Bearer tokena
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Flaga i kolejka oczekujących zapytań podczas cichego odświeżania tokena
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor: ciche odświeżanie tokena przy błędzie 401 (Silent Refresh)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthEndpoint =
      originalRequest?.url?.includes('/login') ||
      originalRequest?.url?.includes('/token/refresh');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        // Jeśli odświeżanie jest już w toku, oczekuj na nowy token w kolejce
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await SecureStore.getItemAsync('jwt_refresh_token');
        if (!refreshToken) {
          throw new Error('Brak refresh tokena w pamięci urządzenia');
        }

        // Używamy czystej instancji axios, aby uniknąć zapętlenia interceptora
        const refreshResponse = await axios.post(`${API_URL}/token/refresh`, {
          refresh_token: refreshToken,
        }, {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });

        const newToken = refreshResponse.data?.token;
        const newRefreshToken = refreshResponse.data?.refresh_token;

        if (!newToken) {
          throw new Error('Odpowiedź serwera nie zawiera nowego tokena');
        }

        await SecureStore.setItemAsync('jwt_token', newToken);
        if (newRefreshToken) {
          await SecureStore.setItemAsync('jwt_refresh_token', newRefreshToken);
        }

        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        await SecureStore.deleteItemAsync('jwt_token');
        await SecureStore.deleteItemAsync('jwt_refresh_token');
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
