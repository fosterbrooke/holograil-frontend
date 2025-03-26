import React, { useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import './LoginPage.css';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/userSlice';
import {
  loginUser,
  resendVerificationEmail,
  handleGoogleSignIn,
} from '../services/user.service';
import Spinner from '../components/Spinner';
import { FetchError } from '../utils/api';
import { TokenResponse, useGoogleLogin } from '@react-oauth/google';
import { UserResponse } from '../types/User';

const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [recaptchaToken, setRecaptchaToken] = useState<string>('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const { user } = await loginUser(email, password, recaptchaToken);
      await handleAfterLogin(user);
    } catch (error: unknown) {
      handleLoginError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleClick = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      try {
        const { user } = await handleGoogleSignIn(tokenResponse, recaptchaToken, "signin");
        await handleAfterLogin(user);
      } catch (error: unknown) {
        await handleLoginError(error);
      }
    },
    onError: () => alert('Failed Google Sign In')
  });

  const handleAfterLogin = async (user: UserResponse) => {
    dispatch(setUser(user));
    navigate('/accounts/overview');
  }

  const handleLoginError = async (error: unknown) => {
    if (error instanceof FetchError) {
      if (error.status === 403) {
        const errorMessage = JSON.parse(error.message) as { message: string; email: string }; // Type assertion
        const shouldResend = window.confirm(
          'Your email is not verified. Would you like us to resend the verification email?'
        );
        if (shouldResend) {
          await handleResendVerification(errorMessage.email);
        }
        return;
      }

      // Handle other errors
      switch (error.status) {
        case 400:
          alert(error.message);
          break;
        case 429:
          alert('Too many login attempts. Please try again later.');
          break;
        default:
          alert('An error occurred during login. Please try again.');
      }
    }
  };

  const handleResendVerification = async (email: string) => {
    try {
      setIsLoading(true);
      await resendVerificationEmail(email);
      alert('Verification email has been sent. Please check your inbox.');
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Resend verification error:', error);
        alert(error.message);
      } else {
        // Handle case where error is not an instance of Error
        console.error('Unexpected error:', error);
        alert('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center custom-radial-gradient">
      <div
        style={{ backgroundColor: 'rgba(88, 130, 193, 0.28)' }}
        className="flex flex-col rounded-lg shadow-lg rounded-[28.46px] items-center my-[21px]"
      >
        <Link to="/">
          <img
            src="/logo2.png"
            className="w-[213px] my-[40px] cursor-pointer"
            alt="Logo"
          />
        </Link>
        <div className="w-[302px] mx-[148px]">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col space-y-6">
              <div className="text-[24px] font-bold text-white h-[29px]">
                Login
              </div>
              <div className="text-[13px]">
                <label htmlFor="email" className="text-white">
                  Email
                </label>
                <input
                  placeholder="username@gmail.com"
                  type="email"
                  id="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                />
              </div>
              <div className="text-[13px]">
                {' '}
                {/* Relative positioning for the icon */}
                <label htmlFor="password" className="text-white">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'} // Toggle between text and password
                    id="password"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]" // Add padding to avoid overlap with icon
                  />
                  {/* Eye icon for toggling password visibility */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)} // Toggle password visibility
                    className="absolute inset-y-0 right-0 flex items-center pr-4"
                  >
                    {showPassword ? (
                      <FaEyeSlash className="text-gray-600 mt-2" />
                    ) : (
                      <FaEye className="text-gray-600 mt-2" />
                    )}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full flex justify-center items-center space-x-4 bg-[#003465] text-white pt-[8px] pb-[13px] rounded-[7.11px] hover:scale-[101%] transition duration-200 font-bold "
                disabled={isLoading}
              >
                <Spinner loading={isLoading} />
                <div className="text-[16px] h-[19px]">Login</div>
              </button>
              <div className="text-white text-[13px] text-center h-[16px]">
                or continue with
              </div>
              <button
                type="button"
                className="rounded-[7.11px] h-[35.08px] flex justify-center p-[9px] bg-white border border-[#BCBEC0]"
                onClick={() => handleGoogleClick()}
              >
                {' '}
                <img src="/signup/Group 2212.svg" />
              </button>
              {/* Google reCAPTCHA */}
              <div className="w-full">
                <ReCAPTCHA
                  sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                  onChange={token => setRecaptchaToken(token || "")}
                />
              </div>
              <div className="w-full text-center">
                <span className="text-[12px] text-white">
                  Don’t have an account yet?{' '}
                  <Link to="/signup" className="underline font-bold">
                    Register
                  </Link>{' '}
                  for free
                </span>
              </div>
            </div>
            <div className="w-full text-center">
                <span className="text-[12px] text-white">
                  If you forgot password, click{' '}
                  <Link to="/forgot-password" className="underline font-bold">
                    here!
                  </Link>{' '}
                </span>
              </div>
          </form>
        </div>
        <div className="text-[12px] text-white text-center my-[28px]">
          2024© TheGrail All rights reserved
          <br />
          Terms of Service | Privacy Policy | EULA
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
