import api from "../../lib/axios";
import type { DashboardResponse } from "./dashboard.types";

export const getDashboardStats = async (): Promise<DashboardResponse> => {
  const response = await api.get<DashboardResponse>(
    "/dashboard"
  );

  return response.data
}