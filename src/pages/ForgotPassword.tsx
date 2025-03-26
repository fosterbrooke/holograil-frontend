import React, { FormEvent, useState } from 'react';
import { sendResetPasswordLink } from '../services/user.service';
import Spinner from '../components/Spinner';
import { FetchError } from '../utils/api';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEmailSent, setIsEmailSent] = useState<boolean>(false);

  const handleResetPassLink = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await sendResetPasswordLink(email);
      setIsEmailSent(true);
    } catch (error: unknown) {
      if (error instanceof FetchError) {
        switch (error.status) {
          case 404:
            throw new Error('User not found');
          default:
            throw new Error('Failed to resend verification email');
        }
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center custom-radial-gradient">
      <div
        style={{ backgroundColor: 'rgba(88, 130, 193, 0.28)' }}
        className="flex flex-col rounded-lg shadow-lg rounded-[28.46px] items-center my-[21px]"
      >
        <div className="w-[302px] mx-[148px] py-8">
          <form onSubmit={handleResetPassLink}>
            <div className="flex flex-col items-center space-y-6">
              <div className="text-[32px] font-bold text-white h-[29px] mb-6">
                Reset password
              </div>
              {
                !isEmailSent ?
                  <div className="flex flex-col space-y-6">
                    <input
                      placeholder="username@gmail.com"
                      type="email"
                      id="email"
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                    />
                    <button
                      type="submit"
                      className="w-full flex justify-center items-center space-x-4 bg-[#003465] text-white pt-[8px] pb-[13px] rounded-[7.11px] hover:scale-[101%] transition duration-200 font-bold "
                      disabled={isLoading}
                    >
                      <Spinner loading={isLoading} />
                      <div className="text-[16px] h-[19px]">Reset password</div>
                    </button>
                  </div>
                  : <div className="flex flex-col items-center text-white">
                    <span>The password reset link was sent to</span>
                    <span className="font-bold">{email}</span>
                  </div>
              }
              <div className="text-[12px] text-white text-center my-[28px]">
                2024© TheGrail All rights reserved
                <br />
                Terms of Service | Privacy Policy | EULA
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
