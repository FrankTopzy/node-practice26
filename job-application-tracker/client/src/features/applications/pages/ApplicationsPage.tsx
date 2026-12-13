
import { useState } from "react";
import useApplications from "../hooks/useApplications";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import ApplicationForm from "../components/ApplicationForm";
import { createApplication, updateApplication, deleteApplication, } from "../application.service";
import type { Application, CreateApplicationData, } from "../application.types";
import { useNavigate } from "react-router-dom";
import useDebounce from "../hooks/useDebounce";


function ApplicationsPage() {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortOrder, setSortOrder] = useState<string>("NEWEST");
  const navigate = useNavigate();
  const { applications, isLoading, error: fetchError, fetchApplications, setApplications, } = useApplications();
  const [error, setError] = useState<string | null>(null);


  const filteredApplications = applications 
  .filter((application) => {
    const matchesSearch =
      application.company.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      application.jobTitle.toLowerCase().includes(debouncedSearchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  })
  .sort((a, b) => {
    if (sortOrder === "NEWEST") {
      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    }

    if (sortOrder === "OLDEST") {
      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
      );
    }

    return a.company.localeCompare(b.company);
  });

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

    const previousApplications = [...applications];

    try {
      setIsSubmitting(true);
      setError(null);

      // Optimistically update the UI
      setApplications((prev) =>
        prev.map((application) =>
          application.id === selectedApplication.id
            ? { ...application, ...applicationData }
            : application
        )
      );

      await updateApplication(
        selectedApplication.id,
        applicationData
      );

      setSelectedApplication(null);
      setShowForm(false);

      await fetchApplications();
    } catch {
      setApplications(previousApplications);
      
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
        {/* Page Header */}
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

        {/* Application Form */}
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
                      jobDescription:
                        selectedApplication.jobDescription ?? "",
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

        {/* Error Message */}
        {(error || fetchError) && (
          <p className="mt-6 text-red-600">
            {error || fetchError}
          </p>
        )}

        {/* Loading State */}
        {isLoading && (
          <p className="mt-8 text-slate-600">
            Loading applications...
          </p>
        )}

        {/* Empty State */}
        {!isLoading && applications.length === 0 && !error && !fetchError && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              No Applications Yet
            </h2>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              You haven't added any job applications. Start tracking your job search
              by adding your first application.
            </p>

            <button
              onClick={() => {
                setSelectedApplication(null);
                setShowForm(true);
              }}
              className="mt-6 rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700"
            >
              Add Your First Application
            </button>
          </div>
        )}

        {/* Search and Filter */}
        {!isLoading && applications.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <label htmlFor="application-search" className="sr-only">
              Search applications by company or job title
            </label>

            <input
              type="text"
              placeholder="Search by company or job title..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 sm:flex-1"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="WISHLIST">Wishlist</option>
              <option value="APPLIED">Applied</option>
              <option value="ASSESSMENT">Assessment</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
              <option value="WITHDRAWN">Withdrawn</option>
            </select>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="NEWEST">Newest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="COMPANY">Company (A–Z)</option>
            </select>
          </div>
        )}

        {/* Applications Table */}
        {!isLoading && filteredApplications.length > 0 && (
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
                {filteredApplications.map((application) => (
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
                        ? new Date(
                            application.appliedAt
                          ).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() =>
                          navigate(`/applications/${application.id}`)
                        }
                        className="mr-4 font-medium text-green-600 hover:text-green-800"
                      >
                        View
                      </button>
                      <button
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowForm(true);
                        }}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteApplication(application.id)
                        }
                        className="ml-4 font-medium text-red-600 hover:text-red-800"
                        aria-label="Delete application"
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

        {/* No Search Results */}
        {!isLoading &&
          applications.length > 0 &&
          filteredApplications.length === 0 && (
            <p className="mt-8 text-slate-600">
              No applications match your search or selected status.
            </p>
          )}
      </div>
    </DashboardLayout>
  );
}

export default ApplicationsPage;
