import contentstack from 'contentstack';

// Region mapping for Contentstack API endpoints
const REGION_MAP = {
  us: 'us',
  eu: 'eu',
  'azure-na': 'azure-na',
  'gcp-na': 'gcp-na',
} as const;

// Get environment variables
const apiKey = import.meta.env.VITE_CONTENTSTACK_API_KEY;
const deliveryToken = import.meta.env.VITE_CONTENTSTACK_DELIVERY_TOKEN;
const environment = import.meta.env.VITE_CONTENTSTACK_ENVIRONMENT || 'development';
const region = (import.meta.env.VITE_CONTENTSTACK_REGION || 'us') as keyof typeof REGION_MAP;
const branch = import.meta.env.VITE_CONTENTSTACK_BRANCH;

// Validate required environment variables
if (!apiKey || !deliveryToken) {
  console.error('Missing Contentstack credentials. Please check your .env file.');
}

// Initialize Contentstack SDK
const Stack = contentstack.Stack({
  api_key: apiKey,
  delivery_token: deliveryToken,
  environment: environment,
  region: REGION_MAP[region] || REGION_MAP.us,
  ...(branch && { branch }),
});

// Enable live preview (optional, for preview mode)
if (import.meta.env.DEV) {
  Stack.livePreviewQuery({
    enable: true,
    host: 'rest-preview.contentstack.com',
  });
}

export default Stack;

