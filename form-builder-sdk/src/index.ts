// Export the SDK
export * from './sdk/formBuilder';

// Export analytics SDK
export {
  analyticsSDK,
  injectTrackers,
  configureAnalytics,
  AnalyticsSDK,
} from './sdk/analytics';

// Export form processor
export {
  processForm,
  updateRenderMetadata,
  getFormConfig,
  type FormProcessorConfig,
} from './sdk/formProcessor';

// Export styling utilities
export {
  getComponentClasses,
  getInlineStyles,
  getDefaultCSS,
  defaultClasses,
  type CSSProperties,
} from './sdk/styling';

// Export renderer utilities
export {
  evaluateCondition,
  getRenderMetadata,
  generateHTMLString,
  parseFormToHTML,
  getPhoneInputCSS,
  getPhoneInputScript,
  getFieldAnalyticsScript,
  getAnalyticsSubmitScript,
  getVisibleComponents as getVisibleComponentsFromRenderer,
  validateComponent,
} from './sdk/renderer';

// Export form scripts (for manual initialization)
export {
  initializePhoneInputs,
  initializeFieldAnalytics,
  initializeAnalyticsSubmission,
  initializeFormScripts,
} from './sdk/formScripts';

// Export analytics handler
export {
  handleAnalyticsSubmit,
  startFormTimer,
  getFormCompletionTime,
  resetFormTimer,
  getUserIp,
} from './sdk/analyticsHandler';

// Export country codes
export {
  countryCodes,
  getAllCountryCodes,
  getCountryCodesByDialCodes,
  type CountryCode,
} from './constants/countryCodes';

// Export types
export * from './types/index';

// Export errors
export * from './errors/sdk-errors';

// Export constants
export * from './constants/error-messages';
