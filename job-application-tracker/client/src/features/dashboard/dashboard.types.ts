
import type { ApplicationStatus } from "../applications/application.types";

export interface RecentApplication {
  id: string;
  company: string;
  jobTitle: string;
  status: ApplicationStatus;
  location: string | null;
  createdAt: string;
}

export interface DashboardStats {
  totalApplications: number;
  applicationsByStatus: Record<ApplicationStatus, number>;
  totalInterviews: number;
  upcomingInterviews: number;
  recentApplications: RecentApplication[];
}

export interface DashboardResponse {
  message: string;
  stats: DashboardStats;
}
