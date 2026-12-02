import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

function ProtectedRoute() {
  const { accessToken, isInitializing } = useAuth();

  if (isInitializing) {
    return <p>Checking your session...</p>;
  }

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;