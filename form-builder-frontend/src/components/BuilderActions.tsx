import { Button, cbModal, ModalBody, ModalFooter, ModalHeader } from '@/components/ui';
import './BuilderActions.css';
import { useNavigate } from 'react-router-dom'; 
import PublishModal from './PublishModal';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { publishForm, saveAllPages } from '../api';
import { markAsSaved } from '../store/pagesSlice';
import { downloadFormAsHTML } from '../utils/exportFormHTML';

interface ModalComponentProps {
  closeModal: () => void;
}

const BuilderActions = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { pages } = useAppSelector((state) => state.pages);
  const { isConnected, projectKey, region, projectName } = useAppSelector(
    (state) => state.project
  );

  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Access Redux state for form details
  const currentForm = useAppSelector((state) => state.form.currentForm);
  const { title, description, isMultiple } = currentForm;

  // Modal helper functions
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

  const handlePreviewClick = () => {
    navigate('/preview');
  };

  // Open publish modal
  const handlePublishClick = () => {
    if (!currentForm.uid) {
      showErrorModal('Please save the form before publishing.');
      return;
    }
    setIsPublishModalOpen(true);
  };

  // Handler for exporting form as HTML
  const handleExportHTML = () => {
    try {
      downloadFormAsHTML(pages, {
        title: title || 'Form',
        includeAnalytics: currentForm.analytics,
        analyticsEndpoint: currentForm.analytics ? `${import.meta.env.VITE_ANALYTICS_URL}/api/analytics/track` : '',
        formId: currentForm.uid || undefined,
      });
      showSuccessModal('Form exported successfully! Check your downloads folder.');
    } catch (error) {
      console.error('Failed to export form:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      showErrorModal(`Failed to export form: ${errorMessage}`);
    }
  };

  // Handler for Publish with selected environments
  const handlePublish = async (selectedEnvironments: string[]) => {
    if (!currentForm.uid) {
      showErrorModal('Form ID is missing. Please save the form first.');
      return;
    }

    setIsPublishing(true);
    try {
      // First, save the form to ensure latest changes are persisted
      console.log('💾 Saving form before publish...');
      await saveAllPages(currentForm.uid, pages);
      dispatch(markAsSaved());
      console.log('✅ Form saved successfully');

      // Then, publish the form data
      await publishForm(
        {
          uid: currentForm.uid,
          title: currentForm.title,
          description: currentForm.description,
          type: currentForm.type,
          analytics: currentForm.analytics,
          advanced_analytics: currentForm.advanced_analytics,
        },
        pages,
        {
          isConnected,
          projectKey,
          region,
          projectName,
        },
        selectedEnvironments
      );

      console.log('✅ Form published successfully');

      // Publishing no longer uploads anywhere: export a self-contained HTML
      // file per environment so the form can be hosted wherever the user likes.
      if (selectedEnvironments.length > 0) {
        selectedEnvironments.forEach((env) => {
          downloadFormAsHTML(pages, {
            title: title || 'Form',
            includeAnalytics: currentForm.analytics,
            analyticsEndpoint: currentForm.analytics
              ? import.meta.env.VITE_ANALYTICS_URL
                ? `${import.meta.env.VITE_ANALYTICS_URL}/api/analytics/track`
                : ''
              : '',
            formId: currentForm.uid || undefined,
            filename: `${currentForm.uid}_${env}.html`,
          });
        });

        showSuccessModal(
          `Form published successfully!\n\nExported ${selectedEnvironments.length} HTML file(s) — one per environment. Host them wherever you like.`
        );
      } else {
        showSuccessModal('Form published successfully!');
      }
      
      // Mark as saved after successful publish
      dispatch(markAsSaved());
      
      setIsPublishModalOpen(false);
    } catch (error) {
      console.error('Failed to publish form:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      showErrorModal(`Failed to publish form: ${errorMessage}`);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <>
      <div className="builder-actions">
        {title && (
        <div className="builder-actions-left">
          {/* <div className="form-info-icon">
            <Icon icon="File" size="large" version="v2"/>
          </div> */}
          <div className="form-info-content">
            <div className="form-info-title-row">
              <h2 className="form-info-title">{title}</h2>
              {isMultiple ? (
                <span className="form-type-badge">Multi-Page</span>
              ) : (
                <span className="form-type-badge-single">Single-Page</span>
              )}
            </div>
            <p className="form-info-description">{description}</p>
          </div>
        </div>
      )}
      <div className="builder-actions-right">
          <Button
            buttonType="secondary"
            onClick={handlePreviewClick}
            icon="Preview"
          >
            Preview
          </Button>
          <Button
            buttonType="secondary"
            onClick={handleExportHTML}
            icon="Download"
          >
            Export HTML
          </Button>
          <Button
            buttonType="primary"
            onClick={handlePublishClick}
            icon="Publish"
            disabled={false}
          >
            Publish
          </Button>
        </div>
      </div>

      <PublishModal
        isOpen={isPublishModalOpen}
        onClose={() => !isPublishing && setIsPublishModalOpen(false)}
        onPublish={handlePublish}
        isPublishing={isPublishing}
      />
    </>
  );
};

export default BuilderActions;

