
import { Route, Routes } from "react-router-dom";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import ApplicationsPage from "../features/applications/pages/ApplicationsPage";
import ApplicationDetailsPage from "../features/applications/pages/ApplicationDetailsPage";

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<h1>Welcome</h1>} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route
          path="/applications/:applicationId"
          element={<ApplicationDetailsPage />}
        />
      </Route>
    </Routes>
  );
}

export default AppRouter;
