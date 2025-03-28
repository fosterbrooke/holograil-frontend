import React, { FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { sendNewPasswordRequest, verifyPassResetToken } from "../services/user.service";
import Spinner from "../components/Spinner";
import { FetchError } from "../utils/api";

const NewPassword: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>("");
  const [oldPassword, setOldPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [status, setStatus] = useState<'loading' | 'success' | 'fail'>('loading');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const isReqSent = useRef<boolean>(false);

  useEffect(() => {
    const verify = async () => {
      if (isReqSent.current) return
      isReqSent.current = true

      if (token) {
        try {
          const { email } = await verifyPassResetToken(token);
          setEmail(email);
          setStatus("success");
        } catch (error) {
          console.error("Token verification failed:", error);
          setStatus("fail");
        }
      }
    };
    verify();
  }, []);

  const handleSetNewPassword = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirmation do not match.");
      setIsLoading(false);
      return;
    }

    try {
      await sendNewPasswordRequest(email, oldPassword, newPassword);
      alert("Password reset successful! You can now log in.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      navigate("/login");
    } catch (error: unknown) {
      if (error instanceof FetchError) {
        setMessage(error.message)
      } else {
        setMessage("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center custom-radial-gradient">
      <div className="flex flex-col rounded-lg shadow-lg bg-opacity-30 bg-blue-500 items-center my-5 p-6">
        <div className="w-full max-w-md">
          <form onSubmit={handleSetNewPassword} className="flex flex-col space-y-6">
            {status === "loading" && (
              <div className="text-center text-white">
                <Spinner loading={true} size="sm" />
                <p className="text-lg">Verifying your reset link...</p>
              </div>
            )}

            {status === "success" && (
              <>
                <h2 className="text-[32px] font-bold text-white text-center">Reset Password</h2>

                {message && (
                  <div className="text-center text-white bg-red-500 py-2 px-4 rounded">
                    {message}
                  </div>
                )}

                <div className="flex flex-col space-y-4">
                  <div className="flex flex-col space-y-2">
                    <label htmlFor="oldPassword" className="text-white">Old Password</label>
                    <input
                      type="password"
                      id="oldPassword"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                      className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                    />
                  </div>

                  <div className="flex flex-col space-y-2">
                    <label htmlFor="newPassword" className="text-white">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                    />
                  </div>

                  <div className="flex flex-col space-y-2">
                    <label htmlFor="confirmPassword" className="text-white">Confirm New Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="mt-2 w-full h-[32px] border border-[#BCBEC0] rounded-[5px] p-2 px-[16px]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex justify-center items-center space-x-4 bg-[#003465] text-white pt-[8px] pb-[13px] rounded-[7.11px] hover:scale-[101%] transition duration-200 font-bold"
                    disabled={isLoading}
                  >
                    {isLoading && <Spinner loading={true} />}
                    Reset Password
                  </button>
                </div>
              </>
            )}

            {status === "fail" && (
              <div className="text-center text-white">
                <h2 className="text-2xl font-bold text-red-600 mb-2">Verification Failed</h2>
                <p>Sorry, we couldn&#39;t verify your link.</p>
                <p className="text-sm text-gray-500 mt-2">
                  The link may have expired or is invalid.
                </p>
              </div>
            )}

            <div className="text-[12px] text-white text-center mt-6">
              2024© TheGrail All rights reserved
              <br />
              Terms of Service | Privacy Policy | EULA
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewPassword;
