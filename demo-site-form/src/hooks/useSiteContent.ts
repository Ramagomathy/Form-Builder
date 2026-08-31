import { siteContent } from '../content/siteContent';
import type { SiteContent, SiteContentKey } from '../content/siteContent';

interface UseSiteContentState<T> {
  data: T;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Reads page content for the given page key.
 *
 * Content is local and static (see `src/content/siteContent.ts`), so there is
 * no network request: `loading` is always false, `error` is always null and
 * `refetch` is a no-op. The `{ data, loading, error, refetch }` shape is kept
 * so pages can render loading/error states without special casing.
 */
export function useSiteContent<K extends SiteContentKey>(
  pageKey: K
): UseSiteContentState<SiteContent[K]> {
  return {
    data: siteContent[pageKey],
    loading: false,
    error: null,
    refetch: async () => {},
  };
}

export default useSiteContent;
