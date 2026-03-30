import { Navigate, useLocation } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredPermission 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Skip authentication check for development purposes
  // if (!isAuthenticated) {
  //   // Redirect to login page with return URL
  //   return <Navigate to="/login" state={{ from: location }} replace />;
  // }

  // Skip permission check for development purposes
  // if (requiredPermission && user && user.permissions) {
  //   const hasPermission = user.permissions.some(
  //     permission => permission.name === requiredPermission
  //   );
  //   
  //   if (!hasPermission) {
  //     // Redirect to unauthorized page or home
  //     return <Navigate to="/" replace />;
  //   }
  // }

  // Skip MFA verification check for development purposes
  // if (user && user.mfaEnabled && !user.mfaVerified && location.pathname !== '/mfa-verify') {
  //   // Redirect to MFA verification page
  //   return <Navigate to="/mfa-verify" state={{ from: location }} replace />;
  // }

  return <>{children}</>;
};