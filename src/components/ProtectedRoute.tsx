import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store'; // Adjust the import based on your project structure
import { getLicenseByUser } from '../services/license.service';
import { LicenseTabStatus } from '../types/License';
import { setResourceTabActive, setResourceTabDisable } from '../redux/userSlice';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const user = useSelector((state: RootState) => state.user.user);
  const loading = useSelector((state: RootState) => state.user.loading);
  const dispatch = useDispatch();

  useEffect(() => {
    const checkLicenses = async () => {
      if (user) {
        try {
          const licenses = await getLicenseByUser(user.email, LicenseTabStatus.CURRENT);
          if (licenses.length > 0) {
            dispatch(setResourceTabActive());
          } else {
            dispatch(setResourceTabDisable());
            if (window.location.pathname.includes("resources")) {
              history.back();
            }
          }
        } catch (error) {
          console.error('Error checking license:', error);
          dispatch(setResourceTabDisable());
          if (window.location.pathname.includes("resources")) {
            history.back();
          }
        }
      }
    };

    checkLicenses();
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
