import { Navigate } from 'react-router-dom';
import { useAuth, UserRole } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  allowedRoles?: UserRole[];
  redirectPath?: string;
}
export default function ProtectedRoute({ children, requiredRole, allowedRoles, redirectPath = '/' }: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] flex items-center justify-center">
        <div className="text-cyan-400 text-xl">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  const rolesToCheck = allowedRoles || (requiredRole ? [requiredRole] : undefined);

  if (rolesToCheck && (!user || !rolesToCheck.includes(user.role))) {
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
}

