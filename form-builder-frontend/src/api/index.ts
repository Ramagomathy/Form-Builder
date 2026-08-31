export { saveForm, publishForm } from './formOperations';

// Form Management (Create, Update Type, Delete)
export { createNewForm, updateFormType, deleteForm } from './formManagement';

// Forms API (Get, Search, Get Form Data)
export { getForms, getFormById, searchForms, getFormData } from './formsApi';

// Field Operations (Get, Create, Update, Delete)
export { 
  getAllFields, 
  getFieldById, 
  createField, 
  updateField,
  updatePageFields, 
  deleteField,
  deletePageApi,
  saveAllPages,
  updateFormAnalytics,
  updateFormAdvancedAnalytics
} from './formsApi';

// Project Connection (deploy target stored on the form)
export {
  saveProjectConnection,
  getProjectConnection,
  refreshEnvironments,
  fromConnectivityOptions,
  toConnectivityOptions,
  toEnvironments,
  DEFAULT_ENVIRONMENTS,
  PROJECT_REGIONS,
  type ProjectEnvironment,
  type ProjectConnection,
  type ConnectivityOptions,
} from './projectApi';

// Publish Operations (Get, Update, Delete, Republish)
export {
  getAllPublishes,
  getPublishById,
  updatePublish,
  deletePublish,
  republish,
  type ProjectConfiguration,
  type PublishData,
  type PublishResponse,
} from './publishApi';

// Re-export types
export type { FormTemplate } from '../templates/formTemplates';
export type { FormData } from '../templates/formDataTemplates';

