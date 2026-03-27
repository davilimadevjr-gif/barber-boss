import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface RequireAuthProps {
  children: React.ReactNode;
  role?: "admin" | "cliente";
}

/**
 * Route guard — redirects to login if unauthenticated.
 * Shows loading while checking session. Optionally checks user role.
 */
const RequireAuth = ({ children, role }: RequireAuthProps) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Wait for auth check before redirecting
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Verificando autenticação...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    // Redirect to appropriate area based on actual role
    const target = user.role === "admin" ? "/dashboard" : "/cliente";
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};

export default RequireAuth;
