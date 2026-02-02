// API Request/Response types

// Auth
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
  };
  token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

// Profile
export interface UpdateProfileRequest {
  name?: string;
  photo?: string;
  preferences?: string;
}

export interface AnalyzeProfileRequest {
  photo: string;
  preferences?: string;
}

// Wardrobe
export interface CreateWardrobeItemRequest {
  image: string;
  name?: string;
  occasions?: string[];
}

export interface UpdateWardrobeItemRequest {
  name?: string;
  description?: string;
  occasions?: string[];
  category?: 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear' | 'one-piece';
  subCategory?: string;
}

// Stylist
export interface GenerateOutfitsRequest {
  occasion: string;
}

// Shop
export interface EvaluatePurchaseRequest {
  image: string;
  itemName?: string;
}

// Jobs
export type JobStatus = 'pending' | 'active' | 'completed' | 'failed';

export interface Job {
  id: string;
  userId: string;
  type: 'profile_analysis' | 'try_on_generation' | 'clean_image';
  status: JobStatus;
  progress?: number;
  result?: any;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobResponse {
  jobId: string;
  status: JobStatus;
  result?: any;
  error?: string;
}
