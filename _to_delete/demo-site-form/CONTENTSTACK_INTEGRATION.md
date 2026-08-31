# Contentstack Integration Guide

This guide shows how to integrate the Contentstack CMS with your banking application.

## 📦 Installation

```bash
npm install contentstack
```

## 🔧 Configuration

### 1. Create Contentstack Config

Create `src/config/contentstack.ts`:

```typescript
import Contentstack from 'contentstack';

const Stack = Contentstack.Stack({
  api_key: import.meta.env.VITE_CONTENTSTACK_API_KEY || '',
  delivery_token: import.meta.env.VITE_CONTENTSTACK_DELIVERY_TOKEN || '',
  environment: import.meta.env.VITE_CONTENTSTACK_ENVIRONMENT || 'production',
  region: (import.meta.env.VITE_CONTENTSTACK_REGION || 'us') as 'us' | 'eu' | 'azure-na' | 'azure-eu'
});

export default Stack;
```

### 2. Environment Variables

Create `.env`:

```env
VITE_CONTENTSTACK_API_KEY=bltxxxxxxxxxxxxxxxx
VITE_CONTENTSTACK_DELIVERY_TOKEN=csxxxxxxxxxxxxxxxx
VITE_CONTENTSTACK_ENVIRONMENT=production
VITE_CONTENTSTACK_REGION=us
```

## 🔄 Replace Data Services

### Services Data Service

Create `src/services/contentstackService.ts`:

```typescript
import Stack from '../config/contentstack';
import { Service } from '../data/servicesData';
import { Feature } from '../data/featuresData';
import { CompanyInfo, TeamMember, ContactInfo } from '../data/companyData';

// Fetch all services
export const fetchServices = async (): Promise<Service[]> => {
  try {
    const query = Stack.ContentType('service').Query();
    const result = await query
      .where('is_active', true)
      .ascending('order')
      .toJSON()
      .find();
    
    if (result && result[0]) {
      return result[0].map((entry: any) => ({
        id: entry.service_id,
        title: entry.title,
        description: entry.description,
        icon: entry.icon_type,
        link: entry.link,
        color: entry.color,
        features: entry.features || []
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
};

// Fetch all features
export const fetchFeatures = async (): Promise<Feature[]> => {
  try {
    const query = Stack.ContentType('feature').Query();
    const result = await query
      .where('is_active', true)
      .ascending('order')
      .toJSON()
      .find();
    
    if (result && result[0]) {
      return result[0].map((entry: any) => ({
        id: entry.feature_id,
        title: entry.title,
        description: entry.description,
        icon: entry.icon
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching features:', error);
    throw error;
  }
};

// Fetch company info (singleton)
export const fetchCompanyInfo = async (): Promise<CompanyInfo | null> => {
  try {
    const query = Stack.ContentType('company_info').Query();
    const result = await query.toJSON().find();
    
    if (result && result[0] && result[0][0]) {
      const entry = result[0][0];
      return {
        name: entry.company_name,
        tagline: entry.tagline,
        description: entry.description,
        founded: entry.founded,
        headquarters: entry.headquarters,
        employees: entry.employees,
        customers: entry.customers
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching company info:', error);
    throw error;
  }
};

// Fetch team members
export const fetchTeamMembers = async (): Promise<TeamMember[]> => {
  try {
    const query = Stack.ContentType('team_member').Query();
    const result = await query
      .where('is_active', true)
      .ascending('order')
      .toJSON()
      .find();
    
    if (result && result[0]) {
      return result[0].map((entry: any) => ({
        id: entry.uid,
        name: entry.name,
        position: entry.position,
        bio: entry.bio,
        image: entry.photo?.url || ''
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching team members:', error);
    throw error;
  }
};

// Fetch contact info (singleton)
export const fetchContactInfo = async (): Promise<ContactInfo | null> => {
  try {
    const query = Stack.ContentType('contact_info').Query();
    const result = await query.toJSON().find();
    
    if (result && result[0] && result[0][0]) {
      const entry = result[0][0];
      return {
        phone: entry.phone,
        email: entry.email,
        address: entry.address,
        hours: entry.hours
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching contact info:', error);
    throw error;
  }
};
```

## 🔄 Update Components to Use Contentstack

### Home Page

Update `src/pages/Home.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import { fetchServices, fetchFeatures } from '../services/contentstackService';
import { Service } from '../data/servicesData';
import { Feature } from '../data/featuresData';
import './Home.css';

const Home = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [servicesData, featuresData] = await Promise.all([
          fetchServices(),
          fetchFeatures()
        ]);
        setServices(servicesData);
        setFeatures(featuresData);
      } catch (err) {
        setError('Failed to load content');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  // ... rest of component with services and features data
};

export default Home;
```

### About Page

Update `src/pages/About.tsx`:

```typescript
import { useState, useEffect } from 'react';
import Card from '../components/Card';
import { fetchCompanyInfo, fetchTeamMembers } from '../services/contentstackService';
import { CompanyInfo, TeamMember } from '../data/companyData';
import './ContentPages.css';

const About = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [company, team] = await Promise.all([
          fetchCompanyInfo(),
          fetchTeamMembers()
        ]);
        setCompanyInfo(company);
        setTeamMembers(team);
      } catch (err) {
        console.error('Failed to load about data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div className="page-container"><div className="loading">Loading...</div></div>;

  // ... rest of component
};

export default About;
```

## 🎯 Fallback Strategy

Use data files as fallback when Contentstack is not available:

```typescript
import { fetchServices } from '../services/contentstackService';
import { services as fallbackServices } from '../data/servicesData';

const loadServices = async () => {
  try {
    const data = await fetchServices();
    return data.length > 0 ? data : fallbackServices;
  } catch (error) {
    console.warn('Using fallback data');
    return fallbackServices;
  }
};
```

## 🚀 Caching Strategy

Add caching to improve performance:

```typescript
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class ContentCache {
  private cache: Map<string, CacheEntry<any>> = new Map();

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    const isExpired = Date.now() - entry.timestamp > CACHE_DURATION;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const contentCache = new ContentCache();

// Usage
export const fetchServices = async (): Promise<Service[]> => {
  const cached = contentCache.get<Service[]>('services');
  if (cached) return cached;

  try {
    const data = await fetchServicesFromContentstack();
    contentCache.set('services', data);
    return data;
  } catch (error) {
    throw error;
  }
};
```

## 🔍 Error Handling

Comprehensive error handling:

```typescript
export class ContentstackError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ContentstackError';
  }
}

export const fetchWithRetry = async <T>(
  fetcher: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> => {
  try {
    return await fetcher();
  } catch (error) {
    if (retries === 0) throw error;
    
    await new Promise(resolve => setTimeout(resolve, delay));
    return fetchWithRetry(fetcher, retries - 1, delay * 2);
  }
};
```

## 📊 Loading States

Create a loading component:

```typescript
// src/components/LoadingState.tsx
const LoadingState = () => (
  <div className="loading-container">
    <div className="spinner"></div>
    <p>Loading content...</p>
  </div>
);

// src/components/LoadingState.css
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #117ACA;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
```

## 🧪 Testing

Test Contentstack integration:

```typescript
// src/services/__tests__/contentstackService.test.ts
import { fetchServices } from '../contentstackService';

describe('Contentstack Service', () => {
  it('should fetch services', async () => {
    const services = await fetchServices();
    expect(services).toBeInstanceOf(Array);
    expect(services.length).toBeGreaterThan(0);
  });

  it('should handle errors gracefully', async () => {
    // Mock failed API call
    // Test fallback behavior
  });
});
```

## 📝 Content Preview (Optional)

Enable live preview in Contentstack:

```typescript
// Enable live preview
if (import.meta.env.DEV) {
  Stack.livePreviewQuery({
    enable: true,
    host: 'api.contentstack.io'
  });
}
```

## ✅ Checklist

- [ ] Install Contentstack SDK
- [ ] Create content types in Contentstack
- [ ] Create sample entries
- [ ] Set up environment variables
- [ ] Create Contentstack config
- [ ] Create content service layer
- [ ] Update components to use API
- [ ] Add loading states
- [ ] Add error handling
- [ ] Implement caching
- [ ] Test with real data
- [ ] Deploy and monitor

## 🎯 Benefits of Contentstack Integration

✅ **No Code Deployments** - Update content without redeploying  
✅ **Content Management** - Non-technical users can update content  
✅ **Multi-language** - Easy localization support  
✅ **Scheduled Publishing** - Schedule content updates  
✅ **Content Workflows** - Approval process for content  
✅ **Asset Management** - Centralized media library  
✅ **Version Control** - Track content changes  
✅ **API-First** - Fast, scalable content delivery  

---

Ready to integrate? Start with creating the content types in Contentstack!

