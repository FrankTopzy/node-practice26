export type ApplicationStatus =
  | "WISHLIST"
  | "APPLIED"
  | "ASSESSMENT"
  | "INTERVIEW"
  | "OFFER"
  | "REJECTED"
  | "WITHDRAWN";

export interface Application {
  id: string;
  userId: string;
  company: string;
  jobTitle: string;
  jobUrl: string | null;
  jobDescription: string | null;
  location: string | null;
  status: ApplicationStatus;
  appliedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationsResponse {
  message: string;
  count: number;
  applications: Application[];
}

export interface CreateApplicationData {
  company: string;
  jobTitle: string;
  jobUrl?: string | null;
  jobDescription?: string | null;
  location?: string | null;
  status?: ApplicationStatus;
  appliedAt?: string | null;
  notes?: string | null;
}