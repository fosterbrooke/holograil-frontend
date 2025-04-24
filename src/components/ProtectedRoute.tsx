import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { getLicenseByUser } from '../services/license.service';
import { LicenseTabStatus } from '../types/License';
import { setResourceTabActive, setResourceTabDisable } from '../redux/userSlice';
import Spinner from './Spinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  const location = useLocation();

  const [checkingLicense, setCheckingLicense] = useState(true);
  const [hasLicense, setHasLicense] = useState<boolean | null>(null);

  useEffect(() => {
    const checkLicenses = async () => {
      if (!user) return;

      try {
        const licenses = await getLicenseByUser(user.email, LicenseTabStatus.CURRENT);
        const valid = licenses.length > 0;

        if (valid) {
          dispatch(setResourceTabActive());
        } else {
          dispatch(setResourceTabDisable());
        }

        setHasLicense(valid);
      } catch (error) {
        console.error('Error checking license:', error);
        dispatch(setResourceTabDisable());
        setHasLicense(false);
      } finally {
        setCheckingLicense(false);
      }
    };

    checkLicenses();
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (checkingLicense) {
    return <div className="w-full flex justify-center items-center py-4 gap-x-2"><Spinner /><span>Loading...</span></div>;
  }

  // Redirect to 404 only if trying to access /accounts/resources and has no license
  if (hasLicense === false && location.pathname === '/accounts/resources') {
    return <Navigate to="/404" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
