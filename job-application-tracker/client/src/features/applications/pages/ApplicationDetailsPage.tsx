
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import { getApplicationById } from "../application.service";
import type { Application } from "../application.types";

function ApplicationDetailsPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchApplication = async () => {
      if (!applicationId) {
        setError("Application ID is missing.");
        setIsLoading(false);
        return;
      }

      try {
        const data = await getApplicationById(applicationId);
        setApplication(data);
      } catch {
        setError("Failed to load application details.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplication();
  }, [applicationId]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <p className="text-slate-600">Loading application details...</p>
      </DashboardLayout>
    );
  }

  if (error || !application) {
    return (
      <DashboardLayout>
        <p className="text-red-600">
          {error || "Application not found."}
        </p>

        <button
          onClick={() => navigate("/applications")}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
        >
          Back to Applications
        </button>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <button
          onClick={() => navigate("/applications")}
          className="mb-6 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to Applications
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {application.jobTitle}
              </h1>

              <p className="mt-2 text-lg text-slate-600">
                {application.company}
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              {application.status.replace("_", " ")}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Location</p>
              <p className="mt-1 font-medium text-slate-900">
                {application.location || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Applied Date</p>
              <p className="mt-1 font-medium text-slate-900">
                {application.appliedAt
                  ? new Date(application.appliedAt).toLocaleDateString()
                  : "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Date Created</p>
              <p className="mt-1 font-medium text-slate-900">
                {new Date(application.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Last Updated</p>
              <p className="mt-1 font-medium text-slate-900">
                {new Date(application.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Job Description
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-slate-600">
              {application.jobDescription || "No description provided."}
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Notes
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-slate-600">
              {application.notes || "No notes added."}
            </p>
          </div>

          {application.jobUrl && (
            <div className="mt-8 border-t border-slate-200 pt-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Job Posting
              </h2>

              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-blue-600 hover:text-blue-800"
              >
                View Job Posting
              </a>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ApplicationDetailsPage;
