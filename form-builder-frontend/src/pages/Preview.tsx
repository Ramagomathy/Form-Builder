import { useState } from 'react';
import { useAppSelector } from '../store/hooks';
import { FormRenderer } from '../components/FormRenderer';
import './Preview.css';
import { Button, ModalHeader, ModalBody, ModalFooter, cbModal } from '@/components/ui';

const Preview = () => {
  const { pages } = useAppSelector((state) => state.pages);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const currentPage = pages[currentPageIndex];
  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === pages.length - 1;

  interface ModalComponentProps {
    closeModal: () => void;
  }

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

  const handlePrevious = () => {
    if (!isFirstPage) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const handleNext = () => {
    if (!isLastPage) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const handleSubmit = (data: Record<string, unknown>) => {
    console.log('Form submitted with data:', data);
    showSuccessModal('Form submitted successfully! Check console for details.');
  };

  return (
    <div className="preview-page">
      {/* Page Navigation Header */}
      {pages.length > 1 && (
        <div className="preview-navigation">
          <button
            className="preview-nav-button"
            onClick={handlePrevious}
            disabled={isFirstPage}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.5 15L7.5 10L12.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Previous
          </button>

          <div className="preview-page-indicator">
            <span className="preview-page-current">{currentPageIndex + 1}</span>
            <span className="preview-page-separator">/</span>
            <span className="preview-page-total">{pages.length}</span>
          </div>

          <button
            className="preview-nav-button"
            onClick={handleNext}
            disabled={isLastPage}
          >
            Next
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.5 15L12.5 10L7.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Current Page Content */}
      <div className="preview-page-content">
        <div className="preview-page-section">
          <div className="preview-page-header">
            <h2 className="preview-page-title">{currentPage.title}</h2>
          </div>
          <FormRenderer
            components={currentPage.components}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
};

export default Preview;

