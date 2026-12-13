
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import { getDashboardStats } from "../dashboard.service";
import type { DashboardStats } from "../dashboard.types";

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Fetch dashboard data
  const fetchDashboardStats = useCallback(async () => {
    try {
      setError("");
      const data = await getDashboardStats();
      setStats(data.stats);
    } catch {
      setError("Failed to load dashboard statistics.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  const statusLabels = [
    { key: "WISHLIST", label: "Wishlist" },
    { key: "APPLIED", label: "Applied" },
    { key: "ASSESSMENT", label: "Assessment" },
    { key: "INTERVIEW", label: "Interview" },
    { key: "OFFER", label: "Offer" },
    { key: "REJECTED", label: "Rejected" },
    { key: "WITHDRAWN", label: "Withdrawn" },
  ] as const;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here's an overview of your job applications.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Logout
        </button>
      </div>

      {isLoading && <p className="mt-6">Loading dashboard...</p>}

      {error && <p className="mt-6 text-red-600">{error}</p>}

      {stats && (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {/* Summary Cards */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Applications
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {stats.totalApplications}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Interviews
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {stats.totalInterviews}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Upcoming Interviews
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {stats.upcomingInterviews}
            </h2>
          </div>

          {/* Applications by Status */}
          <div className="col-span-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Applications by Status
            </h2>

            <div className="mt-6 space-y-5">
              {statusLabels.map(({ key, label }) => {
                const count = stats.applicationsByStatus[key];

                const percentage =
                  stats.totalApplications > 0
                    ? (count / stats.totalApplications) * 100
                    : 0;

                return (
                  <div key={key}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        {label}
                      </span>

                      <span className="text-sm font-semibold text-gray-900">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Applications */}
          <div className="col-span-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Applications
              </h2>

              <button
                onClick={() => navigate("/applications")}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                View all
              </button>
            </div>

            {stats.recentApplications.length === 0 ? (
              <p className="mt-6 text-sm text-gray-500">
                You haven't added any applications yet.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200 text-sm text-gray-500">
                      <th className="pb-3 font-medium">Company</th>
                      <th className="pb-3 font-medium">Job Title</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date Added</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.recentApplications.map((application) => (
                      <tr
                        key={application.id}
                        className="border-b border-gray-100"
                      >
                        <td className="py-4 text-sm font-medium text-gray-900">
                          {application.company}
                        </td>

                        <td className="py-4 text-sm text-gray-600">
                          {application.jobTitle}
                        </td>

                        <td className="py-4 text-sm text-gray-600">
                          {application.status.replace("_", " ")}
                        </td>

                        <td className="py-4 text-sm text-gray-600">
                          {new Date(
                            application.createdAt
                          ).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;
