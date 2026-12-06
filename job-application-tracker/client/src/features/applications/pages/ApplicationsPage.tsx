
import { useEffect, useState } from "react";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import ApplicationForm from "../components/ApplicationForm";
import { createApplication, getApplications, updateApplication, deleteApplication, } from "../application.service";
import type { Application, CreateApplicationData, } from "../application.types";

function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  const fetchApplications = async () => {
    try {
      setError(null);
      const data = await getApplications();
      setApplications(data.applications);
    } catch {
      setError("Failed to load applications. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleCreateApplication = async ( applicationData: CreateApplicationData ) => {
    try {
      setIsSubmitting(true);
      setError(null);

      await createApplication(applicationData);

      setShowForm(false);
      await fetchApplications();
    } catch {
      setError("Failed to create application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateApplication = async ( applicationData: CreateApplicationData ) => {
    if (!selectedApplication) return;

    try {
      setIsSubmitting(true);
      setError(null);

      await updateApplication(
        selectedApplication.id,
        applicationData
      );

      setSelectedApplication(null);
      setShowForm(false);

      await fetchApplications();
    } catch {
      setError("Failed to update application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteApplication = async (applicationId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      setError(null);

      await deleteApplication(applicationId);

      await fetchApplications();
    } catch {
      setError("Failed to delete application. Please try again.");
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Applications
            </h1>
            <p className="mt-2 text-slate-600">
              Manage and track your job applications.
            </p>
          </div>

          <button
            onClick={() => {
            setShowForm((previous) => !previous);
            setSelectedApplication(null);
          }}
            className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700"
          >
            {showForm ? "Cancel" : "Add Application"}
          </button>
        </div>

        {showForm && (
          <div className="mt-8 max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-6 text-xl font-semibold text-slate-900">
              {selectedApplication ? "Edit Application" : "New Application"}
            </h2>

            <ApplicationForm
              key={selectedApplication?.id ?? "new"}
              onSubmit={
                selectedApplication
                  ? handleUpdateApplication
                  : handleCreateApplication
              }
              isSubmitting={isSubmitting}
              submitLabel={
                selectedApplication
                  ? "Update Application"
                  : "Create Application"
              }
              initialData={
                selectedApplication
                  ? {
                      company: selectedApplication.company,
                      jobTitle: selectedApplication.jobTitle,
                      jobUrl: selectedApplication.jobUrl ?? "",
                      jobDescription: selectedApplication.jobDescription ?? "",
                      location: selectedApplication.location ?? "",
                      status: selectedApplication.status,
                      appliedAt: selectedApplication.appliedAt
                        ? selectedApplication.appliedAt.slice(0, 10)
                        : "",
                      notes: selectedApplication.notes ?? "",
                    }
                  : undefined
              }
            />
          </div>
        )}

        {error && (
          <p className="mt-6 text-red-600">
            {error}
          </p>
        )}

        {isLoading && (
          <p className="mt-8 text-slate-600">
            Loading applications...
          </p>
        )}

        {!isLoading && applications.length === 0 && !error && (
          <p className="mt-8 text-slate-600">
            You haven't added any applications yet.
          </p>
        )}

        {!isLoading && applications.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Company
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Job Title
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Location
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Applied Date
                  </th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr
                    key={application.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {application.company}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.jobTitle}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        {application.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.location ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.appliedAt
                        ? new Date(application.appliedAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <button onClick={() => { setSelectedApplication(application); setShowForm(true);}} className="font-medium text-blue-600 hover:text-blue-800">
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteApplication(application.id)}
                        className="ml-4 font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ApplicationsPage;
