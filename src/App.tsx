import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import GetMoreSlide from './components/GetMoreSlide';
import BenefitSlide from './components/BenefitSlide';
import WhyChooseSlide from './components/WhyChooseSlide';
import PeopleSaySlide from './components/PeopleSaySlide';
import ChoosePlanSlide from './components/ChoosePlanSlide';
import VideoPlayer from './components/VideoPlayer';
import ScrollToTop from './components/ScrollToTop';
import HowItWorks from './pages/HowItWorks';
import CaseStudy from './pages/CaseStudy';
import Pricing from './pages/Pricing';
import Accessories from './pages/Accessories';
import React, { useEffect, useState } from 'react';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import Accounts from './pages/Accounts';
import VerifyEmail from './pages/VerifyEmail';
import ProtectedRoute from './components/ProtectedRoute';
import ShippingBillingPage from './pages/ShippingBillingPage';
import { initializeLocalStorage } from './utils/localStorageUtils';
import MainLayout from './layouts/MainLayout';
import { NotFoundWrapper } from './pages/NotFound';
import { updateHeaderVisibility } from './utils/headerUtils';
import { RootState } from './redux/store';
import { convertToSlug } from './utils/urlNormalization';
import CheckVerifyPage from './pages/CheckVerifyPage';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import ForgotPassword from './pages/ForgotPassword';
import NewPassword from './pages/NewPassword';
import CheckoutSuccess from './pages/CheckoutSuccess';
import ContactUs from './pages/ContactUs';

const stripePromise = loadStripe(
  'pk_test_51PyVRxJlIvt55eMlCZ4wz4ynhzzVKe9ggwGEhnDRlFU8lebqLnHvfMIvqZlDo8h4x650U3GgcuHHfcsCk0jxz4Cv006op5Ltks'
);

function App() {
  return (
    <div className="App text-dark-gray">
      <GetMoreSlide />
      <VideoPlayer videoUrl="https://www.youtube.com/embed/dNpaV0UcxsM" />
      <BenefitSlide />
      <WhyChooseSlide />
      <PeopleSaySlide />
      <ChoosePlanSlide />
    </div>
  );
}

const AppWrapper: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(true);
  const selectedAccountsItem = useSelector(
    (state: RootState) => state.user.selectedAccountsItem
  );

  useEffect(() => {
    initializeLocalStorage(dispatch, navigate);
  }, []);

  useEffect(() => {
    updateHeaderVisibility(pathname, dispatch);
    setLoading(false);

    // Handling popstate events (history back forward events capture)
    const handlePopState = () =>
      updateHeaderVisibility(pathname, dispatch);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [pathname]);

  if (loading) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center">
        <div>Loading...</div>
      </div>
    ); // Render a loading indicator or nothing
  }

  return (
    <MainLayout>
      <div className="overflow-hidden">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify-sent" element={<CheckVerifyPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/new-password/:token" element={<NewPassword />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route
            path="/accounts/*"
            element={
              <ProtectedRoute>
                <Accounts />
              </ProtectedRoute>
            }
          />
          {/* Redirecting /accounts to /accounts/overview */}
          <Route
            path="/accounts"
            element={
              selectedAccountsItem ? (
                <Navigate
                  to={`/accounts/${convertToSlug(selectedAccountsItem)}`}
                  replace
                />
              ) : (
                <Navigate to="/accounts/overview" replace />
              )
            }
          />
          <Route
            path="/shipping"
            element={
              <ProtectedRoute>
                <Elements stripe={stripePromise}>
                  <ShippingBillingPage />
                </Elements>
              </ProtectedRoute>
            }
          />
          <Route path="/case-study" element={<CaseStudy />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/accessories" element={<Accessories />} />
          <Route path="/contact-us" element={<ContactUs />} />

          {/* Catch-all route for 404 Not Found */}
          <Route path="*" element={<Navigate to="/404" replace />} />
          {/* Redirect to /404 */}
          <Route path="/404" element={<NotFoundWrapper />} />
        </Routes>
      </div>
    </MainLayout>
  );
};

export default AppWrapper;
