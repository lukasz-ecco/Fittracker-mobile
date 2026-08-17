import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// For Android emulator to reach host localhost, we use 10.0.2.2
// For iOS simulator or web, localhost works fine.
// In production, this should be an actual domain.
//const API_URL = Platform.OS === 'android' ? 'http://10.0.0.53/api' : 'http://localhost/api';
const API_URL = 'https://fittracker-api-twojanazwa.loca.lt/api';


const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Bypass-Tunnel-Reminder': 'true', // Omija ekran ostrzegawczy Localtunnel
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default apiClient;
