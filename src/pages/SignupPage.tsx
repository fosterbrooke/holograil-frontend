import React, { useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useGoogleLogin, TokenResponse } from "@react-oauth/google";
import './SignupPage.css';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import {
  registerUser,
  handleGoogleSignIn,
} from '../services/user.service';
import Spinner from '../components/Spinner';
import { FetchError } from '../utils/api';
import { setUser } from '../redux/userSlice';
import { UserResponse } from '../types/User';

const SignupPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string>('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const userToRegister = {
        username, email, password
      };

      const { user } = await registerUser(userToRegister, recaptchaToken);
      await handleAfterRegister(user);

    } catch (error: unknown) {
      if (error instanceof FetchError) {
        switch (error.status) {
          case 400:
            if (error.message === 'Email already registered') {
              alert(
                'This email is already registered. Please try logging in instead.'
              );
            } else {
              alert('Invalid signup data. Please check your information.');
            }
            break;
          case 429:
            alert('Too many signup attempts. Please try again later.');
            break;
          default:
            alert('An error occurred during signup. Please try again.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleClick = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      try {
        const { user } = await handleGoogleSignIn(tokenResponse, recaptchaToken, "signup");
        await handleAfterRegister(user);
      } catch (error: unknown) {
        if (error instanceof FetchError) {
          alert(error.message);
          throw new Error(error.message);
        }
      }
    },
    onError: () => alert('Failed Google Sign Up')
  });

  const handleAfterRegister = async (user: UserResponse) => {
    if (user.is_email_verified) {
      const storedSelectedAccountsItem = localStorage.getItem(
        'selectedAccountsItem'
      );
      dispatch(setUser(user));

      if (storedSelectedAccountsItem) {
        navigate(`/accounts/${storedSelectedAccountsItem}`);
      } else {
        navigate('/accounts/overview');
      }
    } else {
      navigate(`/verify-sent?email=${user.email}`);
    }
  }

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
                Sign Up
              </div>
              <div className="text-[13px]">
                <label htmlFor="username" className="text-white">
                  User Name
                </label>
                <input
                  placeholder="User Name"
                  type="text"
                  id="username"
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                />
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
                <label htmlFor="password" className="text-white">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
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
                disabled={isLoading}
                className="w-full flex justify-center items-center space-x-4 bg-[#003465] text-white pt-[8px] pb-[13px] rounded-[7.11px] hover:scale-[101%] transition duration-200 font-bold disabled:opacity-50"
              >
                <Spinner loading={isLoading} size="sm" color="white" />
                <div className="text-[16px] h-[19px]">Sign Up</div>
              </button>
              <div className="text-white text-[13px] text-center h-[16px]">
                or continue with
              </div>

              <button
                className="rounded-[7.11px] h-[35.08px] flex justify-center p-[9px] bg-white border border-[#BCBEC0]"
                onClick={() => handleGoogleClick()}
              >
                <img src="/signup/Group 2212.svg" alt="Google Sign In" />
              </button>

              <div className="w-full">
                <ReCAPTCHA
                  sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                  onChange={token => setRecaptchaToken(token || "")}
                />
              </div>
            </div>
          </form>
        </div>
        <div className="text-[10px] text-white text-center my-[28px]">
          2024© TheGrail All rights reserved
          <br />
          Terms of Service | Privacy Policy | EULA
        </div>
      </div >
    </div >
  );
};

export default SignupPage;
