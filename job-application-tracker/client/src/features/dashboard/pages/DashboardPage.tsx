import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import DashboardLayout from "../../../components/layout/DashboardLayout";

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <DashboardLayout>
      <h1>Welcome, {user?.name}</h1>

      <button onClick={handleLogout}>
        Logout
      </button>
    </DashboardLayout>
  );
}

export default DashboardPage;