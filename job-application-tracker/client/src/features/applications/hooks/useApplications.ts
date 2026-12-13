
import { useCallback, useEffect, useState } from "react";
import { getApplications } from "../application.service";
import type { Application } from "../application.types";

const useApplications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setError(null);

      const data = await getApplications();

      setApplications(data.applications);
    } catch {
      setError("Failed to load applications. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);  

  return { applications, isLoading, error, fetchApplications, setApplications};
};

export default useApplications;
