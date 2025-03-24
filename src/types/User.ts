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
  recaptchaToken: string;
}
