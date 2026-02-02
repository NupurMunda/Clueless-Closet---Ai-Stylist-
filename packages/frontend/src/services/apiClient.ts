import axios from 'axios';
import type {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  UpdateProfileRequest,
  AnalyzeProfileRequest,
  CreateWardrobeItemRequest,
  UpdateWardrobeItemRequest,
  GenerateOutfitsRequest,
  EvaluatePurchaseRequest,
  JobResponse,
} from '@clueless-closet/shared';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

console.log('[API Client] Initializing with URL:', API_URL);
console.log('[API Client] withCredentials:', true);

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // This sends cookies with cross-origin requests
});

// Request interceptor - Log all outgoing requests and add token from localStorage as fallback
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    console.log('[API Request] withCredentials:', config.withCredentials);

    // Fallback: If we have a token in localStorage, send it via Authorization header
    // This helps if cookies are blocked by browser
    const token = localStorage.getItem('auth_token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('[API Request] Added Authorization header from localStorage');
    }

    console.log('[API Request] Headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and log responses
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data, config } = error.response;
      console.error(`[API Error] ${status} ${config.url}`);
      console.error('[API Error] Response:', data);

      // If 401 and not on login/register, user is not authenticated
      if (status === 401) {
        console.error('[API Error] 401 Unauthorized - Token missing or invalid');
        console.error('[API Error] Check browser cookies for "token" cookie');
        console.error('[API Error] Check if withCredentials is true:', config.withCredentials);

        // Don't redirect on login/register failures
        if (!config.url?.includes('/auth/login') && !config.url?.includes('/auth/register')) {
          console.error('[API Error] User needs to log in again');
          // You can dispatch a logout action here if needed
        }
      }
    } else if (error.request) {
      console.error('[API Error] No response received:', error.request);
    } else {
      console.error('[API Error]', error.message);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: RegisterRequest) =>
    apiClient.post<AuthResponse>('/auth/register', data),

  login: (data: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', data),

  logout: () =>
    apiClient.post('/auth/logout'),

  me: () =>
    apiClient.get('/auth/me'),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', data),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.post<ResetPasswordResponse>('/auth/reset-password', data),
};

// Profile API
export const profileApi = {
  get: () =>
    apiClient.get('/profile'),

  update: (data: UpdateProfileRequest) =>
    apiClient.put('/profile', data),

  analyze: (data: AnalyzeProfileRequest) =>
    apiClient.post<JobResponse>('/profile/analyze', data),
};

// Wardrobe API
export const wardrobeApi = {
  getAll: () =>
    apiClient.get('/wardrobe'),

  create: (data: CreateWardrobeItemRequest) =>
    apiClient.post('/wardrobe', data),

  update: (id: string, data: UpdateWardrobeItemRequest) =>
    apiClient.put(`/wardrobe/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/wardrobe/${id}`),

  regenerateTryOn: (id: string) =>
    apiClient.post<JobResponse>(`/wardrobe/${id}/regenerate-tryon`),
};

// Stylist API
export const stylistApi = {
  generateOutfits: (data: GenerateOutfitsRequest) =>
    apiClient.post('/stylist/outfits', data),

  getOutfits: () =>
    apiClient.get('/stylist/outfits'),
};

// Shop API
export const shopApi = {
  evaluate: (data: EvaluatePurchaseRequest) =>
    apiClient.post('/shop/evaluate', data),
};

// Jobs API
export const jobsApi = {
  getStatus: (jobId: string) =>
    apiClient.get<JobResponse>(`/jobs/${jobId}`),
};
