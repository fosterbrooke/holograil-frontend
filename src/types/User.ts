export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  photoURL: string;
}

export interface UserRegister {
  username: string;
  email: string;
  password: string;
}

export interface UserResponse {
  _id: string;
  first_name: string;
  last_name: string;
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

export interface UserNameEmailUpdate {
  email: string;
  first_name: string;
  last_name: string;
}