import { 
  Button, 
  PageHeader, 
  PageLayout, 
  Search, 
  cbModal,
  Icon,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@/components/ui';
import React, { useState, useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '../store/store';
import { setFormDetails } from '../store/formSlice';
import { setPages } from '../store/pagesSlice';
import { setConnection, setEnvironments, setLoading as setProjectLoading } from '../store/projectSlice';
import { enableAnalytics, disableAnalytics, enableAdvancedAnalytics, disableAdvancedAnalytics } from '../store/analyticsSlice';
import FormEntryCard from './FormEntryCard';
import './FormEntryPage.css';
import type { ModalProps } from '@/components/ui';
import NewFormEntry from './NewFormEntry';
import { useNavigate } from 'react-router-dom';
import { createNewForm, getForms, searchForms, getFormData, fromConnectivityOptions, type FormTemplate } from '../api';
import CSLoader from '../components/CSLoader';

const FormEntryPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingForm, setIsLoadingForm] = useState(false);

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
  // Clear persisted form data when component mounts (returning to form list)
  useEffect(() => {
    localStorage.removeItem('formBuilderCurrentForm');
    localStorage.removeItem('formBuilderPages');
  }, []);

  // Fetch forms on component mount
  useEffect(() => {
    const fetchForms = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedForms = await getForms();
        setForms(fetchedForms);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch forms';
        setError(errorMessage);
        console.error('Failed to fetch forms:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchForms();
  }, []);

  // Handle search with debouncing
  useEffect(() => {
    if (!searchQuery.trim()) {
      // If search is empty, fetch all forms
      const fetchAllForms = async () => {
        try {
          const fetchedForms = await getForms();
          setForms(fetchedForms);
        } catch (err) {
          console.error('Failed to fetch forms:', err);
        }
      };
      fetchAllForms();
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await searchForms(searchQuery);
        setForms(results);
      } catch (err) {
        console.error('Failed to search forms:', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleFormCreate = async (values: { title: string; description: string; type: string }) => {
    try {
      const newForm = await createNewForm({
        title: values.title,
        description: values.description,
        type: values.type as 'single' | 'multiple',
      });
      setForms([
        {
          uid: newForm.uid,
          title: newForm.title,
          description: newForm.description,
          type: newForm.type,
          page_count: 1, // New forms start with 1 page
          created_at: newForm.created_at,
          updated_at: newForm.updated_at,
          created_by: newForm.created_by,
          status: newForm.status,
        },
        ...forms,
      ]);

      // Store form details in Redux before navigating
      console.log('🎬 Dispatching form details to Redux');
      store.dispatch(
        setFormDetails({
          uid: newForm.uid,
          title: newForm.title,
          description: newForm.description,
          type: newForm.type,
          page_count: 1, // New forms start with 1 page
        })
      );

      // Initialize with default page for new forms
      console.log('📄 Dispatching initial page to Redux');
      store.dispatch(
        setPages([
          {
            id: 'page-1',
            title: 'Page 1',
            components: [],
          },
        ])
      );

      console.log('✅ Redux state updated, navigating to builder');
      
      setTimeout(() => {
        navigate('/builder');
      }, 100);
    } catch (error) {
      console.error('Failed to create form:', error);
      showErrorModal('Failed to create form. Please try again.');
    }
  };

  const handleOpenModal = () => {
    cbModal({
        component: (props: ModalProps) => (
            <Provider store={store}>
                <NewFormEntry {...props} onFormCreate={handleFormCreate} />
            </Provider>
        ),
        modalProps: {
            shouldCloseOnOverlayClick: true,
            shouldCloseOnEscape: true,
            size: 'medium',
            customClass: "new-form-entry-modal"
        }
    });
  };

  const handleSearchForms = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleCardClick = async (formUid: string) => {
    const selectedForm = forms.find(form => form.uid === formUid);
    if (!selectedForm) {
      console.error('Form not found with uid:', formUid);
      return;
    }

    try {
      // Show loading state
      setIsLoadingForm(true);
      console.log(`Loading form data for: ${selectedForm.title}`);

      // Fetch complete form data including pages and components
      const formData = await getFormData(formUid);
      console.log("formData", formData)

      if (formData) {
        // Store form details in Redux
        store.dispatch(
          setFormDetails({
            uid: formData.form.uid,
            title: formData.form.title,
            description: formData.form.description,
            type: formData.form.type,
            page_count: formData.form.page_count || 0,
          })
        );

        console.log("Check", formData.form.advance_analytics);

        // Sync analytics state from form data to Redux
        if (formData.form.analytics !== undefined) {
          if (formData.form.analytics) {
            store.dispatch(enableAnalytics());
          } else {
            store.dispatch(disableAnalytics());
          }
        }
        
        if (formData.form.advanced_analytics !== undefined) {
          if (formData.form.advanced_analytics) {
            store.dispatch(enableAdvancedAnalytics());
          } else {
            store.dispatch(disableAdvancedAnalytics());
          }
        }

        // Load pages and components into Redux
        // If pages are not provided but page_count is available, generate pages
        let pagesToLoad = formData.pages || [];
        
        if (pagesToLoad.length === 0 && formData.form.page_count && formData.form.page_count > 0) {
          // Generate pages based on page_count
          pagesToLoad = Array.from({ length: formData.form.page_count }, (_, i) => ({
            id: `page-${i + 1}`,
            title: `Page ${i + 1}`,
            components: []
          }));
          console.log(`Generated ${pagesToLoad.length} pages based on page_count`);
        }
        
        store.dispatch(setPages(pagesToLoad));

        // Restore the form's project connection, if one is stored on it.
        if (formData.form.connectivity_options) {
          const connection = fromConnectivityOptions(formData.form.connectivity_options);

          if (connection.projectKey && connection.accessToken) {
            store.dispatch(setProjectLoading(true));
            try {
              store.dispatch(setConnection({
                projectName: connection.projectName,
                projectKey: connection.projectKey,
                accessToken: connection.accessToken,
                region: connection.region,
              }));
              // Environments are declared on the connection itself, so they are
              // already available here — no remote lookup needed.
              store.dispatch(setEnvironments(connection.environments));
            } finally {
              store.dispatch(setProjectLoading(false));
            }
          }
        }

        // Navigate to builder
        navigate('/builder');
      } else {
        console.error('Form data not found');
        showErrorModal('Failed to load form data. Please try again.');
      }
    } catch (error) {
      console.error('Failed to load form:', error);
      showErrorModal('Failed to load form. Please try again.');
    } finally {
      setIsLoadingForm(false);
    }
  };

  const CreateButton = () => (
    <Button
        onClick={handleOpenModal}
        icon="v2-Plus"
        size="large"
        version="v2"
        buttonType="primary"
    >
        New Form
    </Button>
)

  const pageActions = [
    {
      label: (
        <div className="add-form-btn">
          <CreateButton />
        </div>
      ),
    },
  ];

  const headerContent = {
    component: (
      <PageHeader
        title={{
          label: (
            <div data-testid="forms-entry-title">
              Forms
            </div>
          ),
          component: (
            <div className="form-entry-page-search-wrapper">
              <Search
              className="form-entry-page-search-bar"
                data-testid="forms-entry-searchbar"
                placeholder="Search Forms"
                onClear={true}
                type="secondary"
                version="v2"
                onChange={handleSearchForms}
                debounceSearch={true}
              />
            </div>
          )
        }}
        actions={pageActions}
      />
    )
  };

  const content = {
    component: (
      <div className="form-entry-page-content">
        {isLoading || isLoadingForm ? (
          <CSLoader 
            size="large"
            message={isLoadingForm ? "Loading form..." : "Loading forms..."}
            fullHeight
          />
        ) : error ? (
          <div className="empty-state">
            <div className="empty-state-icon error">
              <Icon icon="WarningTriangle" size="original" version="v2" active={true} />
            </div>
            <h2>Failed to load forms</h2>
            <p>{error}</p>
          </div>
        ) : forms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icon icon="Docs" size="original" version="v2" active={true} />
            </div>
            <h2>No forms found</h2>
            <p>{searchQuery ? 'Try a different search query' : 'Create your first form to get started'}</p>
            {!searchQuery && <CreateButton />}
          </div>
        ) : (
          <div className="form-cards-grid">
            {forms.map((form) => {
              return (
                <FormEntryCard
                  key={form.uid}
                  title={form.title}
                  description={form.description}
                  updated_at={form.updated_at}
                  created_at={form.created_at}
                  status={form.status || 'draft'}
                  type={form.type}
                  pageCount={form.page_count}
                  created_by={form.created_by || 'Unknown User'}
                  onClick={() => handleCardClick(form.uid)}
                />
              );
            })}
          </div>
        )}
      </div>
    ),
  };

  return (
    <div className="form-entry-page-container">
      <PageLayout
        header={headerContent}
        content={content}
        noSideNav={true}
        type="card"
        className="form-entry-page-layout"
      />
    </div>
  );
};

export default FormEntryPage;
