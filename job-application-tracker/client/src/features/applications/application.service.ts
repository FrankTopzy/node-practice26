import api from "../../lib/axios";
import type { Application, ApplicationsResponse, CreateApplicationData } from "./application.types";

export const getApplications = async (): Promise<ApplicationsResponse> => {
  const response = await api.get<ApplicationsResponse>("/applications");

  return response.data
}

export const createApplication = async (applicationData: CreateApplicationData): Promise<Application> => {
  const response = await api.post<{ message: string; application: Application;}>(
    "/applications", 
    applicationData
  );

  return response.data.application;
};

export const updateApplication = async ( applicationId: string,applicationData: Partial<CreateApplicationData>): Promise<Application> => {
  const response = await api.patch<{ message: string; application: Application;}>(
    `/applications/${applicationId}`, 
    applicationData
  );

  return response.data.application;
};

export const deleteApplication = async ( applicationId: string ): Promise<void> => {
  await api.delete(`/applications/${applicationId}`);
};

export const getApplicationById = async ( applicationId: string ): Promise<Application> => {
  const response = await api.get<{
    message: string;
    application: Application;
  }>(`/applications/${applicationId}`);

  return response.data.application;
};