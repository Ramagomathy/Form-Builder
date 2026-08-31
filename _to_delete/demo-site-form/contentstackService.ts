import Stack from '../lib/contentstack';

// Content Type UIDs (matching your content model)
export const CONTENT_TYPES = {
  SERVICE: 'service',
  FEATURE: 'feature',
  TEAM_MEMBER: 'team_member',
  COMPANY_INFO: 'company_info',
  CONTACT_INFO: 'contact_info',
  PAGE_CONTENT: 'page_content',
} as const;

/**
 * Generic fetch function for Contentstack entries
 */
async function fetchEntries<T>(contentType: string, query?: Record<string, string | number | boolean>): Promise<T[]> {
  try {
    const Query = Stack.ContentType(contentType).Query();

    // Apply query filters if provided
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        Query.where(key, value);
      });
    }

    // Execute query
    const result = await Query.toJSON().find();

    return result[0] as T[];
  } catch (error) {
    console.error(`Error fetching ${contentType}:`, error);
    throw error;
  }
}

/**
 * Generic fetch function for a single entry
 */
async function fetchEntry<T>(contentType: string, entryId?: string, query?: Record<string, string | number | boolean>): Promise<T | null> {
  try {
    if (entryId) {
      // Fetch by UID
      const entry = await Stack.ContentType(contentType)
        .Entry(entryId)
        .toJSON()
        .fetch();
      return entry as T;
    } else {
      // Fetch singleton or first entry matching query
      const Query = Stack.ContentType(contentType).Query();

      if (query) {
        Object.entries(query).forEach(([key, value]) => {
          Query.where(key, value);
        });
      }

      const result = await Query.toJSON().findOne();
      return result as T;
    }
  } catch (error) {
    console.error(`Error fetching single ${contentType}:`, error);
    throw error;
  }
}

// ==================== SERVICE METHODS ====================

export interface ContentstackService {
  uid: string;
  title: string;
  description: string;
  service_id: string;
  icon_type: string;
  color: string;
  link: string;
  features: string[];
  order: number;
  is_active: boolean;
}

export async function fetchServices(): Promise<ContentstackService[]> {
  const services = await fetchEntries<ContentstackService>(
    CONTENT_TYPES.SERVICE,
    { is_active: true }
  );
  return services.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function fetchServiceById(serviceId: string): Promise<ContentstackService | null> {
  const service = await fetchEntry<ContentstackService>(
    CONTENT_TYPES.SERVICE,
    undefined,
    { service_id: serviceId }
  );
  return service;
}

// ==================== FEATURE METHODS ====================

export interface ContentstackFeature {
  uid: string;
  title: string;
  description: string;
  feature_id: string;
  icon: string;
  order: number;
  is_active: boolean;
}

export async function fetchFeatures(): Promise<ContentstackFeature[]> {
  const features = await fetchEntries<ContentstackFeature>(
    CONTENT_TYPES.FEATURE,
    { is_active: true }
  );
  return features.sort((a, b) => (a.order || 0) - (b.order || 0));
}

// ==================== TEAM MEMBER METHODS ====================

export interface ContentstackTeamMember {
  uid: string;
  name: string;
  position: string;
  bio: string;
  photo?: {
    url: string;
    title: string;
  };
  order: number;
  is_active: boolean;
}

export async function fetchTeamMembers(): Promise<ContentstackTeamMember[]> {
  const members = await fetchEntries<ContentstackTeamMember>(
    CONTENT_TYPES.TEAM_MEMBER,
    { is_active: true }
  );
  return members.sort((a, b) => (a.order || 0) - (b.order || 0));
}

// ==================== COMPANY INFO METHODS ====================

export interface ContentstackCompanyInfo {
  uid: string;
  company_name: string;
  tagline: string;
  description: string;
  founded: string;
  headquarters: string;
  employees: string;
  customers: string;
  logo?: {
    url: string;
    title: string;
  };
}

export async function fetchCompanyInfo(): Promise<ContentstackCompanyInfo | null> {
  return await fetchEntry<ContentstackCompanyInfo>(CONTENT_TYPES.COMPANY_INFO);
}

// ==================== CONTACT INFO METHODS ====================

export interface ContentstackContactInfo {
  uid: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  emergency_phone?: string;
  map_embed?: string;
}

export async function fetchContactInfo(): Promise<ContentstackContactInfo | null> {
  return await fetchEntry<ContentstackContactInfo>(CONTENT_TYPES.CONTACT_INFO);
}

// ==================== PAGE CONTENT METHODS ====================

export interface ContentstackPageContent {
  uid: string;
  page_id: string;
  hero_title?: string;
  hero_subtitle?: string;
  hero_image?: {
    url: string;
    title: string;
  };
  content_blocks?: any[];
}

export async function fetchPageContent(pageId: string): Promise<ContentstackPageContent | null> {
  return await fetchEntry<ContentstackPageContent>(
    CONTENT_TYPES.PAGE_CONTENT,
    undefined,
    { page_id: pageId }
  );
}

