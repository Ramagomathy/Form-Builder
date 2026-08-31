/**
 * Form Processor - Combines analytics tracking, styling, and rendering metadata
 * This is the main module that enhances form data with all SDK features
 */

import { injectTrackers as injectAnalyticsTrackers } from './analytics';
import { getComponentClasses, getInlineStyles } from './styling';
import { getRenderMetadata } from './renderer';
import {
  FormData,
  TrackedFormData,
  Component,
  TrackedComponent,
  ThemeConfig,
} from '../types/index';

/**
 * Configuration for form processing
 */
export interface FormProcessorConfig {
  enableAnalytics?: boolean;
  enableStyling?: boolean;
  theme?: ThemeConfig;
  formValues?: Record<string, any>;
}

/**
 * Process form data - inject analytics, styling, and render metadata
 * 
 * @param formData - Form data to process
 * @param config - Processing configuration
 * @returns Enhanced form data with all features
 * 
 * @example
 * ```typescript
 * import { processForm } from 'form-builder-sdk';
 * 
 * const enhancedForm = processForm(formData, {
 *   enableAnalytics: true,
 *   enableStyling: true,
 *   theme: {
 *     variant: 'modern',
 *     prefix: 'my-app-'
 *   }
 * });
 * ```
 */
export function processForm(
  formData: FormData,
  config: FormProcessorConfig = {},
): TrackedFormData {
  const {
    enableAnalytics = true,
    enableStyling = true,
    theme = { variant: 'default' },
    formValues = {},
  } = config;

  let processedForm: any = { ...formData };

  // Step 1: Inject analytics trackers if enabled
  if (enableAnalytics && formData.form.advanced_analytics) {
    processedForm = injectAnalyticsTrackers(formData);
  }

  // Step 2: Inject styling and render metadata if enabled
  if (enableStyling) {
    processedForm.pages = processedForm.pages.map((page: any) => ({
      ...page,
      components: enhanceComponents(page.components, theme, formValues),
    }));
  }

  return processedForm as TrackedFormData;
}

/**
 * Enhance components with styling and render metadata
 */
function enhanceComponents(
  components: (Component | TrackedComponent)[],
  theme: ThemeConfig,
  formValues: Record<string, any>,
): TrackedComponent[] {
  return components.map((component) => {
    const enhanced: TrackedComponent = { ...component };

    // Add CSS classes
    enhanced.cssClasses = getComponentClasses(component, theme);

    // Add inline styles based on theme variant
    if (theme.variant && theme.variant !== 'default') {
      enhanced.inlineStyles = getInlineStyles(component, theme.variant);
    }

    // Add render metadata
    enhanced.renderMetadata = getRenderMetadata(component, formValues);

    // Process nested components recursively
    if (component.children && component.children.length > 0) {
      enhanced.children = enhanceComponents(component.children, theme, formValues);
    }
    
    // Process condition children if they exist
    if (component.condition?.children && component.condition.children.length > 0) {
      if (!enhanced.condition) {
        enhanced.condition = { ...component.condition };
      }
      enhanced.condition.children = enhanceComponents(component.condition.children, theme, formValues);
    }

    return enhanced;
  });
}

/**
 * Update render metadata when form values change
 * This is useful for conditional rendering
 * 
 * @param form - Enhanced form data
 * @param formValues - Current form values
 * @returns Updated form data
 */
export function updateRenderMetadata(
  form: TrackedFormData,
  formValues: Record<string, any>,
): TrackedFormData {
  const updatedForm = { ...form };

  updatedForm.pages = updatedForm.pages.map((page) => ({
    ...page,
    components: updateComponentMetadata(page.components, formValues),
  }));

  return updatedForm;
}

/**
 * Update component metadata recursively
 */
function updateComponentMetadata(
  components: TrackedComponent[],
  formValues: Record<string, any>,
): TrackedComponent[] {
  return components.map((component) => {
    const updated: TrackedComponent = { ...component };

    // Update render metadata based on current form values
    updated.renderMetadata = getRenderMetadata(component, formValues);

    // Update nested components
    if (component.children && component.children.length > 0) {
      updated.children = updateComponentMetadata(
        component.children as TrackedComponent[],
        formValues,
      );
    }

    return updated;
  });
}

/**
 * Get only visible components from a page
 * 
 * @param components - Page components
 * @returns Only components that should be rendered
 */
export function getVisibleComponents(
  components: TrackedComponent[],
): TrackedComponent[] {
  return components.filter(
    (component) => component.renderMetadata?.shouldRender !== false,
  );
}

/**
 * Extract form configuration for easier access
 * 
 * @param form - Form data
 * @returns Form configuration object
 */
export function getFormConfig(form: FormData | TrackedFormData) {
  return {
    uid: form.form.uid,
    title: form.form.title,
    description: form.form.description,
    type: form.form.type,
    hasAnalytics: form.form.advanced_analytics,
    pageCount: form.pages.length,
    timestamp: form.timestamp,
    version: form.version,
    status: form.status,
  };
}

