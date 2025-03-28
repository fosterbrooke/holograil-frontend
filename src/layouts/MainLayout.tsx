import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import '../App.css';
import HeaderBar from '../components/HeaderBar';
import Footer from '../components/Footer';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { TermsModalProvider } from '../components/terms-and-conditions/TermsModalContext';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const headerVisible = useSelector(
    (state: RootState) => state.user.headerVisible
  );

  return (
    <div className="App text-dark-gray">
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID}>
        <TermsModalProvider>
          {headerVisible && <HeaderBar />}
          {children}
          {headerVisible && <Footer />}
        </TermsModalProvider>
      </GoogleOAuthProvider>
    </div>
  );
};

export default MainLayout;
