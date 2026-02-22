import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { Alert } from 'react-native';

const API_BASE_URL = 'https://bitcipher.onrender.com/api';
if (!API_BASE_URL.startsWith('https://')) {
  throw new Error('Insecure API URL blocked. HTTPS is required.');
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor with enhanced error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle rate limiting
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      const message = retryAfter 
        ? `Rate limit exceeded. Please try again in ${retryAfter} seconds.`
        : 'Rate limit exceeded. Please try again later.';
      Alert.alert('Rate Limit', message);
      return Promise.reject(new Error('RATE_LIMIT_EXCEEDED'));
    }
    
    // Handle specific HTTP status codes
    if (error.response?.status === 400) {
      const errorMessage = (error.response.data as any)?.error || 'Invalid request parameters';
      Alert.alert('Bad Request', errorMessage);
      return Promise.reject(new Error('BAD_REQUEST'));
    } else if (error.response?.status === 401) {
      Alert.alert('Unauthorized', 'Invalid credentials or session expired');
      return Promise.reject(new Error('UNAUTHORIZED'));
    } else if (error.response?.status === 403) {
      Alert.alert('Forbidden', 'Access denied');
      return Promise.reject(new Error('FORBIDDEN'));
    } else if (error.response?.status === 404) {
      Alert.alert('Not Found', 'Requested resource not found');
      return Promise.reject(new Error('NOT_FOUND'));
    } else if (error.response?.status === 500) {
      Alert.alert('Server Error', 'Internal server error. Please try again later.');
      return Promise.reject(new Error('SERVER_ERROR'));
    } else if (error.response?.status === 502 || error.response?.status === 503) {
      Alert.alert('Service Unavailable', 'Service temporarily unavailable. Please try again later.');
      return Promise.reject(new Error('SERVICE_UNAVAILABLE'));
    }
    
    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || !error.response) {
      Alert.alert('Network Error', 'Please check your internet connection and try again.');
      return Promise.reject(new Error('NETWORK_ERROR'));
    }
    
    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      Alert.alert('Timeout', 'Request timed out. Please try again.');
      return Promise.reject(new Error('TIMEOUT'));
    }
    
    // Generic error
    Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    return Promise.reject(new Error('UNKNOWN_ERROR'));
  }
);

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

// Enhanced password generation with validation
export async function generateStrongPassword(length: number = 16): Promise<{ password: string; success: boolean; error?: string }> {
  try {
    // Validate length parameter
    if (isNaN(length) || length < 8 || length > 128) {
      return { 
        password: '', 
        success: false, 
        error: 'Password length must be between 8 and 128 characters' 
      };
    }
    
    const response = await api.post('/generate-password', { length: Math.floor(length) });
    
    if (!response.data?.password) {
      throw new Error('Invalid response from server');
    }
    
    // Validate generated password meets requirements
    if (response.data.password.length !== length) {
      throw new Error('Generated password length does not match requested length');
    }
    
    return { 
      password: response.data.password, 
      success: true 
    };
  } catch (error: any) {
    const errorMessage = error.message || 'Password generation failed';
    return { 
      password: '', 
      success: false, 
      error: errorMessage 
    };
  }
}

// Utility function to check if API is reachable
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await api.get('/health');
    return response.status === 200;
  } catch (error) {
    return false;
  }
}
