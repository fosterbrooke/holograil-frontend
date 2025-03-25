export interface User {
  id: string;
  name: string;
  email: string;
  photoURL: string;
}

export interface UserRegister {
  username: string;
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar_url: string;
  google_id: string;
  auth_provider: string;
  is_email_verified: boolean;
  email_verification_token: string;
  email_verification_expires: Date;
  created_at: Date;
  updated_at: Date;
}

export interface LoginResponse {
  user: UserResponse;
  access_token: string;
}