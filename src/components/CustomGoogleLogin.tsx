import React from 'react';
import { GoogleLogin } from 'react-google-login';

const CustomGoogleLogin = () => {
  const responseGoogle = (response: any) => {
    console.log(response);
  };

  return (
    <div className="custom-google-login-container">
      <GoogleLogin
        clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
        buttonText="Login with Google"
        onSuccess={responseGoogle}
        onFailure={responseGoogle}
        cookiePolicy="single_host_origin"
        theme="dark" // Optional: You can change the theme to 'dark' or 'light'
        render={(renderProps) => (
          <button
            {...renderProps}
            className="custom-google-btn"
            style={{
              padding: '10px 20px',
              backgroundColor: '#4285F4',
              color: '#fff',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            Login with Google
          </button>
        )}
      />
    </div>
  );
};

export default CustomGoogleLogin;
