import { useState, useEffect } from 'react';
import {
  fetchServices,
  fetchFeatures,
  fetchTeamMembers,
  fetchCompanyInfo,
  fetchContactInfo,
  fetchServiceById,
  fetchPageContent,
  type ContentstackService,
  type ContentstackFeature,
  type ContentstackTeamMember,
  type ContentstackCompanyInfo,
  type ContentstackContactInfo,
  type ContentstackPageContent,
} from '../services/contentstackService';

interface UseContentstackState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Generic hook for fetching Contentstack data
 */
function useContentstackData<T>(
  fetchFunction: () => Promise<T>,
  initialData: T | null = null
): UseContentstackState<T> {
  const [data, setData] = useState<T | null>(initialData);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFunction();
      setData(result);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching Contentstack data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, error, refetch: fetchData };
}

/**
 * Hook to fetch all services
 */
export function useServices() {
  return useContentstackData<ContentstackService[]>(fetchServices, []);
}

/**
 * Hook to fetch a single service by ID
 */
export function useService(serviceId: string) {
  return useContentstackData<ContentstackService | null>(
    () => fetchServiceById(serviceId),
    null
  );
}

/**
 * Hook to fetch all features
 */
export function useFeatures() {
  return useContentstackData<ContentstackFeature[]>(fetchFeatures, []);
}

/**
 * Hook to fetch team members
 */
export function useTeamMembers() {
  return useContentstackData<ContentstackTeamMember[]>(fetchTeamMembers, []);
}

/**
 * Hook to fetch company info (singleton)
 */
export function useCompanyInfo() {
  return useContentstackData<ContentstackCompanyInfo | null>(
    fetchCompanyInfo,
    null
  );
}

/**
 * Hook to fetch contact info (singleton)
 */
export function useContactInfo() {
  return useContentstackData<ContentstackContactInfo | null>(
    fetchContactInfo,
    null
  );
}

/**
 * Hook to fetch page content by page ID
 */
export function usePageContent(pageId: string) {
  return useContentstackData<ContentstackPageContent | null>(
    () => fetchPageContent(pageId),
    null
  );
}

/**
 * Hook to fetch multiple content types at once
 */
export function useMultipleContent() {
  const services = useServices();
  const features = useFeatures();
  const companyInfo = useCompanyInfo();
  const contactInfo = useContactInfo();

  return {
    services,
    features,
    companyInfo,
    contactInfo,
    isLoading:
      services.loading ||
      features.loading ||
      companyInfo.loading ||
      contactInfo.loading,
    hasError:
      services.error || features.error || companyInfo.error || contactInfo.error,
  };
}

