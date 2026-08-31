const DOMAIN ="http://localhost:3006"
const ANALYTICS_DOMAIN = "http://localhost:4000"

const BASE_PATH = '/publish'
const TRACKER_PATH = '/api/analytics/track'
const SUBMIT_PATH = '/api/submissions/submit'

function getBaseUrl(): string {
  return DOMAIN;
}

function getBasePath(): string {
  return BASE_PATH;
}

function getAnalyticsUrl(): string {
  return ANALYTICS_DOMAIN;
}

function getTrackerPath(): string {
  return TRACKER_PATH;
}

function getSubmitPath(): string {
  return SUBMIT_PATH;
}

export { getBaseUrl, getBasePath, getAnalyticsUrl, getTrackerPath, getSubmitPath };
