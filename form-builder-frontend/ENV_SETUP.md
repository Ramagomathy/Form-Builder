# Environment Setup Guide

## Overview

This project uses environment variables to configure the API endpoints and the identity headers sent with every request. Different configurations are needed for development and production.

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_API_URL` | Yes | Base URL of the form-builder-service API (forms, fields, publish) |
| `VITE_ORGANIZATION_UID` | Yes | Sent as the `organization_uid` header on every service request |
| `VITE_USER_ID` | Yes | Sent as the `user_id` header on every service request |
| `VITE_ANALYTICS_URL` | Yes | Base URL of the analytics service (submissions, field analytics) |

No other variables are read by the app. Installing dependencies needs nothing more than `npm install` against the public npm registry.

## Environment Files

### Development (`.env.development`)

Create a file named `.env.development` in the project root with:

```env
# Development - Uses Vite proxy
VITE_API_URL=/api

# Your credentials
VITE_ORGANIZATION_UID=your_organization_uid_here
VITE_USER_ID=your_user_id_here

# Analytics service
VITE_ANALYTICS_URL=http://localhost:4000
```

**Note**: In development, the `/api` path will be proxied to `http://16.170.110.241:3008` by Vite (configured in `vite.config.ts`)

### Production (`.env.production`)

Create a file named `.env.production` in the project root with:

```env
# Production - Must use HTTPS
VITE_API_URL=https://16.170.110.241:3008

# OR use a domain with SSL certificate
# VITE_API_URL=https://api.yourdomain.com

# Your credentials
VITE_ORGANIZATION_UID=your_organization_uid_here
VITE_USER_ID=your_user_id_here

# Analytics service - must also use HTTPS
VITE_ANALYTICS_URL=https://analytics.yourdomain.com
```

**Important**: For production, you MUST use HTTPS to avoid mixed content errors.

## How It Works

### Development Mode
```
Frontend (localhost:5173) 
    ↓ calls /api/forms
Vite Dev Server (proxy)
    ↓ forwards to http://16.170.110.241:3008/forms
Backend API
```

### Production Mode
```
Frontend (https://form-builder.yourdomain.com)
    ↓ calls https://16.170.110.241:3008/forms
Backend API (must have SSL)
```

## Setup Instructions

1. **Create `.env.development` file**:
   ```bash
   cat > .env.development << EOF
   VITE_API_URL=/api
   VITE_ORGANIZATION_UID=your_org_id
   VITE_USER_ID=your_user_id
   VITE_ANALYTICS_URL=http://localhost:4000
   EOF
   ```

2. **Create `.env.production` file**:
   ```bash
   cat > .env.production << EOF
   VITE_API_URL=https://your-backend-url.com
   VITE_ORGANIZATION_UID=your_org_id
   VITE_USER_ID=your_user_id
   VITE_ANALYTICS_URL=https://your-analytics-url.com
   EOF
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   The proxy will handle API calls automatically.

4. **Build for production**:
   ```bash
   npm run build
   ```
   This will use the production environment variables.

## Proxy Configuration

The Vite proxy is configured in `vite.config.ts`:

- **Path**: `/api/*` → proxied to backend
- **Target**: `http://16.170.110.241:3008`
- **Rewrite**: Removes `/api` prefix before forwarding

Example:
- Frontend calls: `/api/forms`
- Proxy forwards to: `http://16.170.110.241:3008/forms`

## Troubleshooting

### Mixed Content Error in Production
If you see "Mixed Content" errors in production:
1. Ensure your backend supports HTTPS
2. Update `VITE_API_URL` in `.env.production` to use `https://`
3. Rebuild and redeploy

### Proxy Not Working in Development
1. Check that `.env.development` has `VITE_API_URL=/api`
2. Restart the dev server: `npm run dev`
3. Check browser console for proxy logs

### Backend Connection Issues
1. Verify backend is running: `curl http://16.170.110.241:3008/forms`
2. Check firewall settings allow connections
3. Verify CORS is configured on the backend

## Security Notes

- Never commit `.env` files to git (they're in `.gitignore`)
- Use different credentials for development and production
- Always use HTTPS in production
- Keep your API keys and user IDs secure

