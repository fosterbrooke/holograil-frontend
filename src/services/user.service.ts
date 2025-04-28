import { TokenResponse } from "@react-oauth/google"; // For better typing
import { UserNameEmailUpdate, UserRegister, UserResponse } from '../types/User';
import { fetchAPI, FetchError } from '../utils/api';

export const loginUser = async (email: string, password: string, recaptchaToken: string) => {
  return await fetchAPI('/users/signin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      user: {
        email, password
      },
      recaptchaToken,
    }),
  });
};

export const resendVerificationEmail = async (email: string): Promise<void> => {
  try {
    await fetchAPI(`/users/resend-verification?email=${email}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
    });
  } catch (error: unknown) {
    if (error instanceof FetchError) {
      switch (error.status) {
        case 404:
          throw new Error('User not found');
        case 429:
          throw new Error('Too many requests. Please try again later');
        case 400:
          throw new Error('Invalid email address');
        default:
          throw new Error('Failed to resend verification email');
      }
    }
  }
};

export const registerUser = async (user: UserRegister, recaptchaToken: string) => {
  try {
    return await fetchAPI('/users/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({ user, recaptchaToken }), // Empty body as per the sample
    });
  } catch (error: unknown) {
    if (error instanceof FetchError) {
      alert(error.message);
      throw new Error(error.message);
    }
  }
};

export const getAllUsersByRole = async (role: string = 'user') => {
  try {
    const response = await fetchAPI(
      `/users?role=${role}`,
      {
        method: 'GET',
      }
    );

    return response;
  } catch (error) {
    console.error('Error getting a user: ', error);
    throw error;
  }
}

export const getAvailableEmailsByQuery = async (query: string) => {
  try {
    const response = await fetchAPI(
      `/users/email?query=${query}`,
      {
        method: 'GET',
      }
    );

    return response;
  } catch (error) {
    console.error('Error getting a user: ', error);
    throw error;
  }
}

export const exportUserDataAsCSV = async () => {
  try {
    const endpoint = `${import.meta.env.VITE_APP_BACKEND_URL}/users/export`;

    return await fetch(endpoint, {
      method: 'GET',
    });
  } catch (error) {
    console.error('Error while exporting a user: ', error);
    throw error;
  }
}

export const verifyEmail = async (token: string): Promise<void> => {
  return await fetchAPI(`/users/verify-email/${token}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
  });
};

export const handleGoogleSignIn = async (res: TokenResponse, recaptchaToken: string, mode: string) => {
  const idToken: string = res.access_token;

  // Sending JSON data, so stringify the body
  return await fetchAPI(`/users/google-signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({
      id_token: idToken,
      recaptchaToken,
      mode
    }),
  });
}

export const sendResetPasswordLink = async (email: string): Promise<void> => {
  await fetchAPI(`/users/forgot-password?email=${email}`, {
    method: 'GET'
  });
};

export const verifyPassResetToken = async (token: string): Promise<{ email: string }> => {
  const response = await fetchAPI(`/users/verify-reset-password?token=${token}`, {
    method: 'GET'
  });

  return response;
};

export const sendNewPasswordRequest = async (email: string, new_pwd: string): Promise<void> => {
  return await fetchAPI(`/users/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({
      email, new_pwd,
    }),
  });
}

export const sendProfileUpdateRequest = async (user_id: string, data: UserNameEmailUpdate): Promise<{ user: UserResponse }> => {
  return await fetchAPI(`/users/${user_id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify(data),
  });
}