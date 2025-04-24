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
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  avatar_url: string;
  is_email_verified: boolean;
  role: string;
}

export interface LoginResponse {
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    is_email_verified: boolean;
    avatar_url: string;
  };
  access_token: string;
}

export interface UserNameEmailUpdate {
  email: string;
  first_name: string;
  last_name: string;
}