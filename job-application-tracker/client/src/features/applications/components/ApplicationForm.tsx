
import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  CreateApplicationData,
  ApplicationStatus,
} from "../application.types";


interface ApplicationFormState {
  company: string;
  jobTitle: string;
  jobUrl: string;
  jobDescription: string;
  location: string;
  status: ApplicationStatus;
  appliedAt: string;
  notes: string;
}

interface ApplicationFormProps {
  onSubmit: (data: CreateApplicationData) => Promise<void>;
  isSubmitting: boolean;
  initialData?: CreateApplicationData;
  submitLabel?: string;
}

function ApplicationForm({onSubmit, isSubmitting, initialData, submitLabel = "Save Application", }: ApplicationFormProps) {

  const [formData, setFormData] = useState<ApplicationFormState>({
    company: initialData?.company ?? "",
    jobTitle: initialData?.jobTitle ?? "",
    jobUrl: initialData?.jobUrl ?? "",
    jobDescription: initialData?.jobDescription ?? "",
    location: initialData?.location ?? "",
    status: initialData?.status ?? "WISHLIST",
    appliedAt: initialData?.appliedAt ?? "",
    notes: initialData?.notes ?? "",
  });

  const companyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    companyInputRef.current?.focus();
  }, [])

  const handleChange = ( event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data: CreateApplicationData = {
      company: formData.company.trim(),
      jobTitle: formData.jobTitle.trim(),
      jobUrl: formData.jobUrl?.trim() || null,
      jobDescription: formData.jobDescription?.trim() || null,
      location: formData.location?.trim() || null,
      status: formData.status,
      appliedAt: formData.appliedAt
        ? new Date(`${formData.appliedAt}T00:00:00.000Z`).toISOString()
        : null,
      notes: formData.notes?.trim() || null,
    };

    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="company" className="mb-2 block text-sm font-medium">Company</label>

        <input
          id="company" name="company" value={formData.company}
          onChange={handleChange} required
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
          placeholder="e.g. Google"
          ref={companyInputRef}
        />
      </div>

      <div>
        <label htmlFor="jobTitle" className="mb-2 block text-sm font-medium">Job Title </label>

        <input
          id="jobTitle" name="jobTitle" value={formData.jobTitle}
          onChange={handleChange} required
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
          placeholder="e.g. Frontend Developer"
        />
      </div>

      <div>
        <label htmlFor="jobUrl" className="mb-2 block text-sm font-medium">Job URL</label>

        <input
          id="jobUrl" name="jobUrl" type="url" value={formData.jobUrl}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
          placeholder="https://example.com/job"
        />
      </div>

      <div>
        <label htmlFor="location" className="mb-2 block text-sm font-medium">Location</label>

        <input
          id="location" name="location" value={formData.location}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
          placeholder="e.g. Remote"
        />
      </div>

      <div>
        <label htmlFor="status" className="mb-2 block text-sm font-medium">Status</label>

        <select
          id="status" name="status" value={formData.status}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
        >
          <option value="WISHLIST">Wishlist</option>
          <option value="APPLIED">Applied</option>
          <option value="ASSESSMENT">Assessment</option>
          <option value="INTERVIEW">Interview</option>
          <option value="OFFER">Offer</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      <div>
        <label htmlFor="appliedAt" className="mb-2 block text-sm font-medium">Applied Date</label>

        <input
          id="appliedAt" name="appliedAt" type="date" value={formData.appliedAt ?? ""}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="jobDescription" className="mb-2 block text-sm font-medium">Job Description</label>

        <textarea
          id="jobDescription" name="jobDescription" value={formData.jobDescription}
          onChange={handleChange}
          rows={4}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
        />
      </div>

      <div>
        <label htmlFor="notes" className="mb-2 block text-sm font-medium">Notes</label>

        <textarea
          id="notes" name="notes" value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-4 py-2"
        />
      </div>

      <button type="submit" disabled={isSubmitting}
        className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default ApplicationForm;
