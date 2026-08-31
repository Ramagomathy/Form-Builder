import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout, cbModal, ModalBody, ModalFooter, ModalHeader, Button } from "@/components/ui";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import CSLoader from "../components/CSLoader";
import AnalyticsConsentModal from "../components/AnalyticsConsentModal";
import {
  setConnection,
  setEnvironments,
  setLoading,
  setError,
  disconnect,
} from "../store/projectSlice";
import { setFormType } from "../store/formSlice";
import { enableAnalytics, disableAnalytics, enableAdvancedAnalytics, disableAdvancedAnalytics } from "../store/analyticsSlice";
import { setPages } from "../store/pagesSlice";
import {
  saveProjectConnection,
  getProjectConnection,
  refreshEnvironments,
  updateFormType as apiUpdateFormType,
  getFormData,
  deleteForm,
  updateFormAnalytics,
  updateFormAdvancedAnalytics,
  DEFAULT_ENVIRONMENTS,
  PROJECT_REGIONS,
  type ProjectEnvironment,
} from "../api";
import type { FormComponent } from "../context/FormContext";
import "./Settings.css";

type SettingsSection = "form" | "project" | "environment" | "analytics";

const Settings = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    isConnected,
    projectKey,
    region,
    projectName,
    environments,
    isLoading,
    error,
  } = useAppSelector((state) => state.project);

  const [activeSection, setActiveSection] = useState<SettingsSection>("form");
  const [selectedEnvironment, setSelectedEnvironment] =
    useState<ProjectEnvironment | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showAdvancedModal, setShowAdvancedModal] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [showDisableAdvancedModal, setShowDisableAdvancedModal] = useState(false);

  // Get current form details from Redux
  const currentForm = useAppSelector((state) => state.form.currentForm);
  const showAnalytics = useAppSelector((state) => state.analytics.showAnalytics);
  const advancedAnalytics = useAppSelector((state) => state.analytics.advancedAnalytics);

  const [fetchedFormData, setFetchedFormData] = useState<{
    uid: string;
    title: string;
    description: string;
    type: 'single' | 'multiple';
  } | null>(null);
  const [isFetchingForm, setIsFetchingForm] = useState(false);
  const [formFetchError, setFormFetchError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    projectKey: "",
    accessToken: "",
    region: "us",
    projectName: "",
  });

  // Environments are declared by the user rather than discovered remotely
  const [environmentNames, setEnvironmentNames] = useState<string[]>([
    ...DEFAULT_ENVIRONMENTS,
  ]);
  const [newEnvironmentName, setNewEnvironmentName] = useState("");

  // Modal helper functions
  interface ModalComponentProps {
    closeModal: () => void;
  }

  const showErrorModal = (message: string) => {
    cbModal({
      component: (props: ModalComponentProps) => (
        <>
          <ModalHeader title="Error" closeModal={props.closeModal} />
          <ModalBody>
            <p>{message}</p>
          </ModalBody>
          <ModalFooter>
            <Button onClick={props.closeModal} buttonType="primary" version="v2">
              OK
            </Button>
          </ModalFooter>
        </>
      ),
      modalProps: {
        size: 'small',
        shouldCloseOnEscape: true,
        shouldCloseOnOverlayClick: true,
      },
    });
  };

  const showSuccessModal = (message: string) => {
    cbModal({
      component: (props: ModalComponentProps) => (
        <>
          <ModalHeader title="Success" closeModal={props.closeModal} />
          <ModalBody>
            <p>{message}</p>
          </ModalBody>
          <ModalFooter>
            <Button onClick={props.closeModal} buttonType="primary" version="v2">
              OK
            </Button>
          </ModalFooter>
        </>
      ),
      modalProps: {
        size: 'small',
        shouldCloseOnEscape: true,
        shouldCloseOnOverlayClick: true,
      },
    });
  };

  const showConfirmModal = (message: string, onConfirm: () => void) => {
    cbModal({
      component: (props: ModalComponentProps) => (
        <>
          <ModalHeader title="Confirm" closeModal={props.closeModal} />
          <ModalBody>
            <p style={{ fontFamily: 'inherit' }}>{message}</p>
          </ModalBody>
          <ModalFooter>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', width: '100%' }}>
            <Button onClick={props.closeModal} buttonType="secondary" version="v2">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                props.closeModal();
                onConfirm();
              }} 
              buttonType="primary" 
              version="v2"
            >
              Confirm
            </Button>
            </div>
          </ModalFooter>
        </>
      ),
      modalProps: {
        size: 'small',
        shouldCloseOnEscape: true,
        shouldCloseOnOverlayClick: true,
      },
    });
  };

  useEffect(() => {
    const fetchForm = async () => {
      if (!currentForm.uid) {
        setFetchedFormData(null);
        return;
      }

      const formId = currentForm.uid;

      setIsFetchingForm(true);
      setFormFetchError(null);

      try {
        const data = await getFormData(formId);
        if (data && data.form) {
          setFetchedFormData({
            uid: data.form.uid,
            title: data.form.title,
            description: data.form.description,
            type: data.form.type,
          });

          // Sync analytics state from form data to Redux
          if (data.form.analytics !== undefined) {
            if (data.form.analytics) {
              dispatch(enableAnalytics());
            } else {
              dispatch(disableAnalytics());
            }
          }
          
          if (data.form.advanced_analytics !== undefined) {
            if (data.form.advanced_analytics) {
              dispatch(enableAdvancedAnalytics());
            } else {
              dispatch(disableAdvancedAnalytics());
            }
          }

          try {
            const connection = await getProjectConnection(formId);

            if (connection) {
              setFormData({
                projectKey: connection.projectKey,
                accessToken: connection.accessToken,
                region: connection.region,
                projectName: connection.projectName,
              });
              setEnvironmentNames(connection.environments.map((env) => env.name));

              if (connection.projectKey && connection.accessToken) {
                dispatch(setConnection({
                  projectKey: connection.projectKey,
                  accessToken: connection.accessToken,
                  region: connection.region,
                  projectName: connection.projectName,
                }));

                dispatch(setEnvironments(connection.environments));
              }
            }
          } catch (connectionError) {
            console.error('Failed to load the project connection:', connectionError);
            dispatch(setError('Failed to load environments. Please reconnect in Project Settings.'));
          }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to fetch form data";
        setFormFetchError(errorMessage);
        console.error("Error fetching form data:", err);
      } finally {
        setIsFetchingForm(false);
      }
    };

    fetchForm();
  }, [currentForm.uid, dispatch]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handler for adding an environment to the declared list
  const handleAddEnvironment = () => {
    const name = newEnvironmentName.trim();
    if (!name) return;

    const isDuplicate = environmentNames.some(
      (existing) => existing.toLowerCase() === name.toLowerCase()
    );

    if (isDuplicate) {
      dispatch(setError(`Environment "${name}" already exists`));
      return;
    }

    setEnvironmentNames((prev) => [...prev, name]);
    setNewEnvironmentName("");
    dispatch(setError(null));
  };

  // Handler for removing an environment from the declared list
  const handleRemoveEnvironment = (name: string) => {
    setEnvironmentNames((prev) => prev.filter((existing) => existing !== name));
  };

  // Environments to persist, falling back to the defaults when none are declared
  const environmentsToSave = () =>
    environmentNames.length > 0 ? environmentNames : [...DEFAULT_ENVIRONMENTS];

  // Handler for saving the project connection
  const handleConnect = async () => {
    // Validation
    if (!formData.projectKey || !formData.accessToken) {
      dispatch(setError("Project Key and Access Token are required"));
      return;
    }

    if (!currentForm.uid) {
      dispatch(setError("No form selected. Please open a form first."));
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      // Persists connectivity options on the form and returns the environments
      const { environments: savedEnvironments } = await saveProjectConnection(
        currentForm.uid,
        {
          projectKey: formData.projectKey,
          accessToken: formData.accessToken,
          region: formData.region,
          projectName: formData.projectName,
          environments: environmentsToSave(),
        }
      );

      dispatch(setConnection(formData));
      dispatch(setEnvironments(savedEnvironments));
      setEnvironmentNames(savedEnvironments.map((env) => env.name));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to connect";
      dispatch(setError(errorMessage));
      console.error("Connection error:", err);
    } finally {
      dispatch(setLoading(false));
    }
  };

  // Handler for disconnecting
  const handleDisconnect = () => {
    showConfirmModal("Are you sure you want to disconnect this project?", () => {
      dispatch(disconnect());
      setFormData({
        projectKey: "",
        accessToken: "",
        region: "us",
        projectName: "",
      });
      setEnvironmentNames([...DEFAULT_ENVIRONMENTS]);
      setNewEnvironmentName("");
    });
  };

  // Handler for saving the declared environments of a connected project
  const handleSaveEnvironments = async () => {
    if (!currentForm.uid) {
      dispatch(setError("No form selected. Please open a form first."));
      return;
    }

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const { environments: savedEnvironments } = await saveProjectConnection(
        currentForm.uid,
        {
          projectKey: formData.projectKey,
          accessToken: formData.accessToken,
          region: formData.region,
          projectName: formData.projectName,
          environments: environmentsToSave(),
        }
      );

      dispatch(setEnvironments(savedEnvironments));
      setEnvironmentNames(savedEnvironments.map((env) => env.name));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to save environments";
      dispatch(setError(errorMessage));
    } finally {
      dispatch(setLoading(false));
    }
  };

  // Handler for refreshing environments
  const handleRefreshEnvironments = async () => {
    if (!isConnected || !projectKey || !currentForm.uid) return;

    setIsRefreshing(true);
    dispatch(setError(null));

    try {
      const { environments: envs } = await refreshEnvironments(currentForm.uid);

      dispatch(setEnvironments(envs));
      setEnvironmentNames(envs.map((env) => env.name));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to refresh environments";
      dispatch(setError(errorMessage));
      console.error("Refresh error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Get current pages from Redux
  const currentPages = useAppSelector((state) => state.pages.pages);

  // Handler for form type change
  const handleFormTypeChange = async (newType: 'single' | 'multiple') => {
    if (!currentForm.uid) {
      showErrorModal('No form selected');
      return;
    }

    const oldType = fetchedFormData?.type;
    const confirmMessage = oldType === 'single' && newType === 'multiple'
      ? 'Change to multi-page? Your current fields will be preserved in Page 1, and you can add more pages in the builder.'
      : oldType === 'multiple' && newType === 'single'
      ? 'Change to single-page? All pages will be merged into one page.'
      : `Change form type to ${newType}?`;

    showConfirmModal(confirmMessage, async () => {
      if (!currentForm.uid) return; // Type guard for callback
      
      setIsFetchingForm(true);
      setFormFetchError(null);

      try {
        // Special handling for Multiple → Single: Merge all pages into one
        if (oldType === 'multiple' && newType === 'single') {
          console.log('🔄 Merging all pages into Page 1...');
          console.log('📋 Current pages:', currentPages);
          
          // Merge all components from all pages into Page 1
          const allComponents: FormComponent[] = [];
          currentPages.forEach((page, index) => {
            console.log(`📄 Page ${index + 1}: ${page.components.length} components`);
            allComponents.push(...page.components);
          });
          
          console.log(`✅ Total components after merge: ${allComponents.length}`);
          
          // Create merged page structure
          const mergedPages = [{
            id: 'page-1',
            title: 'Page 1',
            components: allComponents
          }];
          
          // Step 1: Save merged pages to backend FIRST (so backend has all the data)
          console.log('💾 Saving merged pages to backend...');
          const { saveAllPages } = await import('../api/formsApi');
          await saveAllPages(currentForm.uid, mergedPages);
          console.log('✅ Merged pages saved to backend');
          
          // Step 2: Update the form type in the backend
          console.log(`🔄 Updating form type from ${oldType} to ${newType}...`);
          await apiUpdateFormType(currentForm.uid, newType);
          
          // Step 3: Update Redux with merged pages
          dispatch(setPages(mergedPages));
          console.log('📄 Updated Redux with merged pages');
          
          // Step 4: Update Redux form type state
          dispatch(setFormType(newType));
          
          // Step 5: Update local form state
          setFetchedFormData({
            uid: currentForm.uid,
            title: currentForm.title,
            description: currentForm.description,
            type: newType,
          });
          
          // Show success message
          showSuccessModal(`✅ Form changed to single-page! All ${allComponents.length} field(s) have been merged into one page.`);
          
        } else {
          // Normal flow for Single → Multiple or other changes
          // Step 1: Update the form type in the backend
          console.log(`🔄 Updating form type from ${oldType} to ${newType}...`);
          await apiUpdateFormType(currentForm.uid, newType);
          
          // Step 2: Update Redux form type state
          dispatch(setFormType(newType));
          
          // Step 3: Refetch the complete form data with updated pages structure
          console.log('📥 Fetching updated form data with pages...');
          const updatedFormData = await getFormData(currentForm.uid);
          
          if (updatedFormData && updatedFormData.form) {
            // Step 4: Update local form state
            setFetchedFormData({
              uid: updatedFormData.form.uid,
              title: updatedFormData.form.title,
              description: updatedFormData.form.description,
              type: updatedFormData.form.type,
            });
            
          // Sync analytics state from form data to Redux
          if (updatedFormData.form.analytics !== undefined) {
            if (updatedFormData.form.analytics) {
              dispatch(enableAnalytics());
            } else {
              dispatch(disableAnalytics());
            }
          }
          
          if (updatedFormData.form.advanced_analytics !== undefined) {
            if (updatedFormData.form.advanced_analytics) {
              dispatch(enableAdvancedAnalytics());
            } else {
              dispatch(disableAdvancedAnalytics());
            }
          }
          
            // Step 5: Update Redux with the new pages structure
            if (updatedFormData.pages && updatedFormData.pages.length > 0) {
              console.log('📄 Updating pages in Redux:', updatedFormData.pages);
              dispatch(setPages(updatedFormData.pages));
              
              // Show success message with field count info
              const totalFields = updatedFormData.pages.reduce(
                (sum, page) => sum + (page.components?.length || 0), 
                0
              );
              
              if (oldType === 'single' && newType === 'multiple') {
                if (totalFields > 0) {
                  showSuccessModal(`✅ Form changed to multi-page! Your ${totalFields} field(s) are preserved in Page 1. You can now add more pages in the builder.`);
                } else {
                  showSuccessModal('✅ Form changed to multi-page! You can now add fields and manage multiple pages in the builder.');
                }
              } else {
                showSuccessModal('✅ Form type updated successfully!');
              }
            } else {
              console.warn('⚠️ No pages returned from backend after type change');
              showSuccessModal('✅ Form type updated successfully!');
            }
          }
        }
      } catch (error) {
        console.error('❌ Failed to update form type:', error);
        setFormFetchError(error instanceof Error ? error.message : 'Failed to update form type');
        showErrorModal('Failed to update form type. Please try again.');
      } finally {
        setIsFetchingForm(false);
      }
    });
  };

  // Handler for deleting form
  const handleDeleteForm = async () => {
    if (!currentForm.uid) {
      showErrorModal('No form selected');
      return;
    }

    const formTitle = fetchedFormData?.title || 'this form';
    
    showConfirmModal(
      `Are you sure you want to delete "${formTitle}"? This action cannot be undone.`,
      async () => {
        if (!currentForm.uid) return;

        try {
          console.log('🗑️ Deleting form:', currentForm.uid);
          await deleteForm(currentForm.uid);
          
          showSuccessModal('Form deleted successfully!');
          
          // Navigate to home page after a short delay
          setTimeout(() => {
            navigate('/');
          }, 1000);
        } catch (error) {
          console.error('❌ Failed to delete form:', error);
          showErrorModal('Failed to delete form. Please try again.');
        }
      }
    );
  };

  // Render Form Settings content
  const renderFormSettings = () => {
    if (isFetchingForm) {
      return <CSLoader size="large" message="Loading form data..." fullHeight />;
    }

    if (formFetchError) {
      return (
        <div className="settings-section">
          <div className="settings-error">
            Failed to load form data: {formFetchError}
          </div>
        </div>
      );
    }

    if (!fetchedFormData) {
      return (
        <div className="settings-section">
          <div className="settings-empty-state">
            <svg
              className="settings-empty-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            <h3 className="settings-empty-title">No Form Selected</h3>
            <p className="settings-empty-text">
              Please open a form from the Forms page to configure form settings.
            </p>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="settings-section">
          <h2 className="settings-section-title">Current Form</h2>
          
          <div className="connected-info">
            <div className="connected-item">
              <span className="connected-label">Form Title:</span>
              <span className="connected-value">{fetchedFormData.title || 'Not set'}</span>
            </div>
            <div className="connected-item">
              <span className="connected-label">Description:</span>
              <span className="connected-value">{fetchedFormData.description}</span>
            </div>
            <div className="connected-item">
              <span className="connected-label">Form UID:</span>
              <span className="connected-value">{fetchedFormData.uid}</span>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="settings-section-title">Form Type</h2>
          <p className="settings-section-description">
            Choose whether this form should be single-page or multi-page
          </p>

          <div className="form-type-options">
            <div
              className={`form-type-option ${
                fetchedFormData.type === 'single' ? 'active' : ''
              }`}
              onClick={() => fetchedFormData.type !== 'single' && handleFormTypeChange('single')}
            >
              <div className="form-type-option-header">
                <div className="form-type-option-radio">
                  <input
                    type="radio"
                    name="formType"
                    checked={fetchedFormData.type === 'single'}
                    onChange={() => handleFormTypeChange('single')}
                  />
                </div>
                <div className="form-type-option-content">
                  <h3 className="form-type-option-title">Single Page</h3>
                  <p className="form-type-option-description">
                    All form fields on one page. Best for simple, short forms.
                  </p>
                </div>
              </div>
              <div className="form-type-option-features">
                <div className="form-type-feature">
                  <svg
                    className="form-type-feature-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span>Simple and fast to complete</span>
                </div>
                <div className="form-type-feature">
                  <svg
                    className="form-type-feature-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span>All fields visible at once</span>
                </div>
              </div>
            </div>

            <div
              className={`form-type-option ${
                fetchedFormData.type === 'multiple' ? 'active' : ''
              }`}
              onClick={() => fetchedFormData.type !== 'multiple' && handleFormTypeChange('multiple')}
            >
              <div className="form-type-option-header">
                <div className="form-type-option-radio">
                  <input
                    type="radio"
                    name="formType"
                    checked={fetchedFormData.type === 'multiple'}
                    onChange={() => handleFormTypeChange('multiple')}
                  />
                </div>
                <div className="form-type-option-content">
                  <h3 className="form-type-option-title">Multi-Page</h3>
                  <p className="form-type-option-description">
                    Split form across multiple pages. Better for complex, lengthy forms.
                  </p>
                </div>
              </div>
              <div className="form-type-option-features">
                <div className="form-type-feature">
                  <svg
                    className="form-type-feature-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span>Better user experience for long forms</span>
                </div>
                <div className="form-type-feature">
                  <svg
                    className="form-type-feature-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span>Organize fields logically across pages</span>
                </div>
              </div>
            </div>
          </div>

          {fetchedFormData.type === 'single' && (
            <div className="settings-info-box" style={{ marginTop: '1rem' }}>
              <svg
                className="settings-info-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <p className="settings-info-text">
                Single page forms display all fields on one page. Page tabs and "Add Page" option will be hidden in the builder.
              </p>
            </div>
          )}

          {fetchedFormData.type === 'multiple' && (
            <div className="settings-info-box" style={{ marginTop: '1rem' }}>
              <svg
                className="settings-info-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <p className="settings-info-text">
                Multi-page forms allow you to organize fields across multiple pages. Use the page tabs in the builder to add and manage pages.
              </p>
            </div>
          )}
        </div>

        <div className="settings-section">
          <h2 className="settings-section-title">Danger Zone</h2>
          <p className="settings-section-description">
            Once you delete a form, there is no going back. Please be certain.
          </p>
          
          <div className="settings-danger-zone">
            <div className="danger-zone-content">
              <div className="danger-zone-text">
                <h3>Delete this form</h3>
                <p>This will permanently delete "{fetchedFormData.title}" and all its data.</p>
              </div>
              <Button
                buttonType="danger"
                onClick={handleDeleteForm}
                version="v2"
              >
                Delete Form
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  };

  // Render the editor for the environments this project declares
  const renderEnvironmentEditor = () => (
    <div className="settings-form-group">
      <label htmlFor="newEnvironmentName" className="settings-label">
        Environments
      </label>

      {environmentNames.length > 0 && (
        <div className="environments-list">
          {environmentNames.map((name) => (
            <div key={name} className="environment-item">
              <span className="environment-name">{name}</span>
              <button
                type="button"
                className="environment-remove-button"
                onClick={() => handleRemoveEnvironment(name)}
                aria-label={`Remove ${name}`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="environment-add-row">
        <input
          type="text"
          id="newEnvironmentName"
          name="newEnvironmentName"
          className="settings-input"
          placeholder="e.g. production"
          value={newEnvironmentName}
          onChange={(e) => setNewEnvironmentName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddEnvironment();
            }
          }}
        />
        <button
          type="button"
          className="settings-button settings-button-secondary"
          onClick={handleAddEnvironment}
          disabled={!newEnvironmentName.trim()}
        >
          Add
        </button>
      </div>

      <span className="settings-hint">
        The environments this project can publish to. Defaults to{" "}
        {DEFAULT_ENVIRONMENTS.join(", ")} when none are declared.
      </span>
    </div>
  );

  // Render Project Settings content
  const renderProjectSettings = () => {
    if (isLoading) {
      return (
        <CSLoader size="large" message="Saving project connection..." fullHeight />
      );
    }

    if (!isConnected) {
      return (
        <div className="settings-section">
          <h2 className="settings-section-title">Project Connection</h2>
          <p className="settings-section-description">
            Connect your project to manage environments and settings
          </p>

          <div className="settings-form">
            <div className="settings-form-group">
              <label htmlFor="projectName" className="settings-label">
                Project Name (Optional)
              </label>
              <input
                type="text"
                id="projectName"
                name="projectName"
                className="settings-input"
                placeholder="My Project"
                value={formData.projectName}
                onChange={handleInputChange}
              />
              <span className="settings-hint">
                A friendly name for your project
              </span>
            </div>

            <div className="settings-form-group">
              <label htmlFor="projectKey" className="settings-label">
                Project Key <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <input
                type="text"
                id="projectKey"
                name="projectKey"
                className="settings-input"
                placeholder="my-project-key"
                value={formData.projectKey}
                onChange={handleInputChange}
                required
              />
              <span className="settings-hint">
                The key that identifies your project
              </span>
            </div>

            <div className="settings-form-group">
              <label htmlFor="accessToken" className="settings-label">
                Access Token <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <input
                type="password"
                id="accessToken"
                name="accessToken"
                className="settings-input"
                placeholder="Enter access token"
                value={formData.accessToken}
                onChange={handleInputChange}
                required
              />
              <span className="settings-hint">
                Access token with read permissions
              </span>
            </div>

            <div className="settings-form-group">
              <label htmlFor="region" className="settings-label">
                Region
              </label>
              <select
                id="region"
                name="region"
                className="settings-select"
                value={formData.region}
                onChange={handleInputChange}
              >
                {PROJECT_REGIONS.map((projectRegion) => (
                  <option key={projectRegion.value} value={projectRegion.value}>
                    {projectRegion.label}
                  </option>
                ))}
              </select>
              <span className="settings-hint">
                Select the region your project is hosted in
              </span>
            </div>

            {renderEnvironmentEditor()}
          </div>

          {error && <div className="settings-error">{error}</div>}

          <div className="settings-button-group">
            <button
              className="settings-button settings-button-primary"
              onClick={handleConnect}
              disabled={isLoading}
            >
              Connect
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="settings-section">
          <h2 className="settings-section-title">Project Information</h2>

          <div className="settings-success">
            <svg
              className="settings-success-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>Successfully connected to your project</span>
          </div>

          <div className="connected-info">
            {projectName && (
              <div className="connected-item">
                <span className="connected-label">Project Name:</span>
                <span className="connected-value">{projectName}</span>
              </div>
            )}
            <div className="connected-item">
              <span className="connected-label">Project Key:</span>
              <span className="connected-value">
                {projectKey.substring(0, 10)}...
              </span>
            </div>
            <div className="connected-item">
              <span className="connected-label">Region:</span>
              <span className="connected-value">{region.toUpperCase()}</span>
            </div>
            <div className="connected-item">
              <span className="connected-label">Environments:</span>
              <span className="connected-value">
                {environments.length} available
              </span>
            </div>
          </div>

          <div className="settings-button-group">
            <button
              className="settings-button settings-button-danger"
              onClick={handleDisconnect}
            >
              Disconnect
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="settings-section-title">Project Environments</h2>
          <p className="settings-section-description">
            Declare the environments this project can publish to
          </p>

          <div className="settings-form">{renderEnvironmentEditor()}</div>

          {error && <div className="settings-error">{error}</div>}

          <div className="settings-button-group">
            <button
              className="settings-button settings-button-primary"
              onClick={handleSaveEnvironments}
              disabled={isLoading}
            >
              Save Environments
            </button>
          </div>
        </div>
      </>
    );
  };

  // Render Environment Settings content
  const renderEnvironmentSettings = () => {
    if (isRefreshing) {
      return <CSLoader size="large" message="Refreshing environments..." fullHeight />;
    }

    if (!isConnected) {
      return (
        <div className="settings-section">
          <div className="settings-empty-state">
            <svg
              className="settings-empty-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <h3 className="settings-empty-title">Not Connected</h3>
            <p className="settings-empty-text">
              Please connect your project first to view and manage
              environments.
            </p>
            <button
              className="settings-button settings-button-primary"
              onClick={() => setActiveSection("project")}
            >
              Go to Project Settings
            </button>
          </div>
        </div>
      );
    }

    if (environments.length === 0) {
      return (
        <div className="settings-section">
          <div className="settings-empty-state">
            <svg
              className="settings-empty-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
              />
            </svg>
            <h3 className="settings-empty-title">No Environments Found</h3>
            <p className="settings-empty-text">
              No environments have been declared for this project yet.
            </p>
            <button
              className="settings-button settings-button-primary"
              onClick={() => setActiveSection("project")}
            >
              Go to Project Settings
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="settings-section">
          <div className="settings-section-header">
            <div className="settings-section-header-content">
              <h2 className="settings-section-title">
                Environments ({environments.length})
              </h2>
              <p className="settings-section-description">
                Select an environment to view details and configure settings
              </p>
            </div>
            <button
              className="settings-refresh-button"
              onClick={handleRefreshEnvironments}
              disabled={isRefreshing}
              title="Refresh environments"
            >
              <svg
                className={`settings-refresh-icon ${
                  isRefreshing ? "spinning" : ""
                }`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="environments-grid">
            {environments.map((env) => (
              <div
                key={env.uid}
                className={`environment-card ${
                  selectedEnvironment?.uid === env.uid ? "active" : ""
                }`}
                onClick={() => setSelectedEnvironment(env)}
              >
                <div className="environment-card-header">
                  <div className="environment-card-icon">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z"
                      />
                    </svg>
                  </div>
                  <div className="environment-badge">Active</div>
                </div>
                <h3 className="environment-card-name">{env.name}</h3>
                <p className="environment-card-uid">{env.uid}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedEnvironment && (
          <div className="settings-section">
            <h2 className="settings-section-title">Environment Details</h2>

            <div className="environment-details">
              <div className="environment-detail-item">
                <span className="environment-detail-label">Name:</span>
                <span className="environment-detail-value">
                  {selectedEnvironment.name}
                </span>
              </div>
              <div className="environment-detail-item">
                <span className="environment-detail-label">UID:</span>
                <span className="environment-detail-value">
                  {selectedEnvironment.uid}
                </span>
              </div>
            </div>

            <div className="settings-info-box">
              <svg
                className="settings-info-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <p className="settings-info-text">
                This environment is available for form data integration and
                submissions.
              </p>
            </div>
          </div>
        )}
      </>
    );
  };

  // Handle analytics toggle
  const handleAnalyticsToggle = async () => {
    if (!showAnalytics) {
      // Show consent modal when enabling
      setShowConsentModal(true);
    } else {
      // Show disable modal when disabling
      setShowDisableModal(true);
    }
  };

  // Handle consent
  const handleConsent = async () => {
    try {
      // Call API to enable analytics
      await updateFormAnalytics(currentForm.uid || '', true);
      
      // Update Redux state
      dispatch(enableAnalytics());
      setShowConsentModal(false);
    } catch (error) {
      console.error('Failed to enable analytics:', error);
      alert('Failed to enable analytics. Please try again.');
    }
  };

  // Handle disable analytics
  const handleDisableAnalytics = async () => {
    try {
      // Call API to disable analytics
      await updateFormAnalytics(currentForm.uid || '', false);
      
      // Update Redux state
      dispatch(disableAnalytics());
      setShowDisableModal(false);
    } catch (error) {
      console.error('Failed to disable analytics:', error);
      alert('Failed to disable analytics. Please try again.');
    }
  };

  // Handle advanced analytics toggle
  const handleAdvancedToggle = async () => {
    if (!advancedAnalytics) {
      // Show warning modal when enabling
      setShowAdvancedModal(true);
    } else {
      // Show disable modal when disabling
      setShowDisableAdvancedModal(true);
    }
  };

  // Handle advanced consent
  const handleAdvancedConsent = async () => {
    try {
      // Call API to enable advanced analytics
      await updateFormAdvancedAnalytics(currentForm.uid || '', true);
      
      // Update Redux state
      dispatch(enableAdvancedAnalytics());
      setShowAdvancedModal(false);
    } catch (error) {
      console.error('Failed to enable advanced analytics:', error);
      alert('Failed to enable advanced analytics. Please try again.');
    }
  };

  // Handle disable advanced analytics
  const handleDisableAdvancedAnalytics = async () => {
    try {
      // Call API to disable advanced analytics
      await updateFormAdvancedAnalytics(currentForm.uid || '', false);
      
      // Update Redux state
      dispatch(disableAdvancedAnalytics());
      setShowDisableAdvancedModal(false);
    } catch (error) {
      console.error('Failed to disable advanced analytics:', error);
      alert('Failed to disable advanced analytics. Please try again.');
    }
  };

  // Render Analytics Settings content
  const renderAnalyticsSettings = () => {
    return (
      <>
        <div className="settings-section">
          <h2 className="settings-section-title">Analytics Data Collection</h2>
          <p className="settings-section-description">
            Control whether analytics data is collected for your forms
          </p>

          <div className="settings-analytics-box">
            <div className="settings-analytics-content">
              <div className="settings-analytics-info">
                <svg 
                  className="settings-analytics-icon"
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={1.5} 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" 
                  />
                </svg>
                <div>
                  <h3 className="settings-analytics-title">
                    Analytics is {showAnalytics ? "Enabled" : "Disabled"}
                  </h3>
                  <p className="settings-analytics-description">
                    {showAnalytics 
                      ? "User data is being collected and stored for analytics insights"
                      : "Enable analytics to track form submissions and user behavior"
                    }
                  </p>
                </div>
              </div>
              
              <button
                className={`settings-toggle ${showAnalytics ? "active" : ""}`}
                onClick={handleAnalyticsToggle}
                aria-label="Toggle analytics"
              >
                <span className="settings-toggle-slider"></span>
              </button>
            </div>
          </div>

          {showAnalytics && (
            <div className="settings-info-box">
              <svg
                className="settings-info-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <div>
                <p className="settings-info-title">Basic Analytics Active</p>
                <p className="settings-info-text">
                  Analytics and Submissions tabs are now visible in the navigation. 
                  Form submission data is being tracked and stored.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Advanced Analytics Section - Only show when basic analytics is enabled */}
        {showAnalytics && (
          <div className="settings-section">
            <h2 className="settings-section-title">Advanced Analytics</h2>
            <p className="settings-section-description">
              Enable detailed user tracking for comprehensive behavioral insights
            </p>

            <div className="settings-analytics-box advanced">
              <div className="settings-analytics-content">
                <div className="settings-analytics-info">
                  <svg 
                    className="settings-analytics-icon advanced"
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    strokeWidth={1.5} 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" 
                    />
                  </svg>
                  <div>
                    <h3 className="settings-analytics-title">
                      Advanced Analytics is {advancedAnalytics ? "Enabled" : "Disabled"}
                    </h3>
                    <p className="settings-analytics-description">
                      {advancedAnalytics 
                        ? "Detailed user behavior tracking is active"
                        : "Enable to track detailed user interactions and behavior patterns"
                      }
                    </p>
                  </div>
                </div>
                
                <button
                  className={`settings-toggle ${advancedAnalytics ? "active" : ""}`}
                  onClick={handleAdvancedToggle}
                  aria-label="Toggle advanced analytics"
                >
                  <span className="settings-toggle-slider"></span>
                </button>
              </div>
            </div>

            {advancedAnalytics && (
              <div className="settings-info-box warning">
                <svg
                  className="settings-info-icon warning"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
                <div>
                  <p className="settings-info-title">User Tracking Active</p>
                  <p className="settings-info-text">
                    Advanced analytics is collecting detailed user behavior data. Ensure you have proper privacy 
                    disclosures and user consent mechanisms in place for compliance with data protection regulations.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </>
    );
  };

  // Left Sidebar Component
  const leftSidebar = {
    component: (
      <div className="settings-sidebar">
        <div className="settings-sidebar-header">
          <h2 className="settings-sidebar-title">Configuration</h2>
        </div>

        <nav className="settings-nav">
          <button
            className={`settings-nav-item ${
              activeSection === "form" ? "active" : ""
            }`}
            onClick={() => setActiveSection("form")}
          >
            <svg
              className="settings-nav-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            <span>Form Settings</span>
          </button>

          <button
            className={`settings-nav-item ${
              activeSection === "project" ? "active" : ""
            }`}
            onClick={() => setActiveSection("project")}
          >
            <svg
              className="settings-nav-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3"
              />
            </svg>
            <span>Project Settings</span>
          </button>

          {isConnected && (
            <button
              className={`settings-nav-item ${
                activeSection === "environment" ? "active" : ""
              }`}
              onClick={() => setActiveSection("environment")}
            >
              <svg
                className="settings-nav-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z"
                />
              </svg>
              <span>Environment Settings</span>
              {environments.length > 0 && (
                <span className="settings-nav-badge">
                  {environments.length}
                </span>
              )}
            </button>
          )}

          <button
            className={`settings-nav-item ${
              activeSection === "analytics" ? "active" : ""
            }`}
            onClick={() => setActiveSection("analytics")}
          >
            <svg
              className="settings-nav-icon"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
              />
            </svg>
            <span>Analytics</span>
          </button>
        </nav>
      </div>
    ),
  };

  // Main Content Component
  const content = {
    component: (
      <div className="settings-main">
        <div className="settings-header">
          <h1 className="settings-title">
          {activeSection === "form"
            ? "Form Settings"
            : activeSection === "project"
            ? "Project Settings"
            : activeSection === "analytics"
            ? "Analytics Settings"
            : "Environment Settings"}
          </h1>
          <p className="settings-description">
          {activeSection === "form"
            ? "Configure your form type and behavior"
            : activeSection === "project"
            ? "Manage your project connection and configuration"
            : activeSection === "analytics"
            ? "Manage analytics data collection and user tracking preferences"
            : "View and configure your project environments"}
          </p>
        </div>

        {activeSection === "form"
          ? renderFormSettings()
          : activeSection === "project"
          ? renderProjectSettings()
          : activeSection === "analytics"
          ? renderAnalyticsSettings()
          : renderEnvironmentSettings()}
      </div>
    ),
  };

  return (
    <>
      <div className={`settings-layout`}>
        <PageLayout type="edit" leftSidebar={leftSidebar} content={content} />
      </div>
      
      <AnalyticsConsentModal 
        isOpen={showConsentModal}
        onClose={() => setShowConsentModal(false)}
        onConsent={handleConsent}
        type="basic"
      />
      
      <AnalyticsConsentModal 
        isOpen={showAdvancedModal}
        onClose={() => setShowAdvancedModal(false)}
        onConsent={handleAdvancedConsent}
        type="advanced"
      />
      
      <AnalyticsConsentModal 
        isOpen={showDisableModal}
        onClose={() => setShowDisableModal(false)}
        onConsent={handleDisableAnalytics}
        type="disable-basic"
      />
      
      <AnalyticsConsentModal 
        isOpen={showDisableAdvancedModal}
        onClose={() => setShowDisableAdvancedModal(false)}
        onConsent={handleDisableAdvancedAnalytics}
        type="disable-advanced"
      />
    </>
  );
};

export default Settings;
