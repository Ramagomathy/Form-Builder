import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCurrentPage, deletePage, markAsSaved } from '../../store/pagesSlice';
import { useState, useEffect, useRef } from 'react';
import { Button, cbModal, ModalBody, ModalFooter, ModalHeader } from '@/components/ui';
import { saveAllPages, deletePageApi } from '../../api';
import './PageTabs.css';

interface PageTabsProps {
  showTabs?: boolean; // Control whether to show tabs (default: true)
}

interface ModalComponentProps {
  closeModal: () => void;
}

export const PageTabs = ({ showTabs = true }: PageTabsProps) => {
  const dispatch = useAppDispatch();
  const { pages, currentPageId, hasUnsavedChanges } = useAppSelector((state) => state.pages);
  const currentForm = useAppSelector((state) => state.form.currentForm);
  const [shouldBeCompact, setShouldBeCompact] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const handlePageClick = (pageId: string) => {
    dispatch(setCurrentPage(pageId));
  };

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

  const showWarningModal = (message: string, warningDetails: string, onConfirm: () => void) => {
    cbModal({
      component: (props: ModalComponentProps) => (
        <>
          <ModalHeader title="Warning" closeModal={props.closeModal} />
          <ModalBody>
            <div style={{ fontFamily: 'inherit' }}>
              <p style={{ fontWeight: 600, marginBottom: '0.75rem', fontFamily: 'inherit' }}>{message}</p>
              <p style={{  fontFamily: 'inherit', fontSize: '16px' }}>{warningDetails}</p>
            </div>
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
                buttonType="secondary" 
                version="v2"
              >
                Save and Continue
              </Button>
            </div>
          </ModalFooter>
        </>
      ),
      modalProps: {
        size: 'medium',
        shouldCloseOnEscape: true,
        shouldCloseOnOverlayClick: false,
      },
    });
  };

  const handleDeletePage = async (e: React.MouseEvent, pageId: string) => {
    e.stopPropagation();
    
    if (pages.length <= 1) {
      showErrorModal('Cannot delete the last page');
      return;
    }

    // Check if there are unsaved changes
    if (hasUnsavedChanges) {
      const pageNumber = pages.findIndex(p => p.id === pageId) + 1;
      showWarningModal(
        'You have unsaved changes!',
        `There are unsaved changes in your form. If you delete Page ${pageNumber} without saving, you will lose all unsaved changes across all pages. Please save your form first or continue at your own risk.`,
        () => {
          // After user acknowledges unsaved changes, show delete confirmation
          proceedWithDelete(pageId);
        }
      );
      return;
    }

    // If no unsaved changes, proceed directly to delete confirmation
    proceedWithDelete(pageId);
  };

  const proceedWithDelete = (pageId: string) => {
    const pageNumber = pages.findIndex(p => p.id === pageId) + 1;
    showConfirmModal(
      `Are you sure you want to delete Page ${pageNumber}? This action cannot be undone.`,
      async () => {
        try {
          if (!currentForm.uid) {
            showErrorModal('No form selected');
            return;
          }

          console.log('🗑️ Deleting page:', pageId);
          
          // Call API to delete the page
          await deletePageApi(currentForm.uid, pageId);
          
          // Update Redux state after successful API call
          dispatch(deletePage(pageId));
          
          console.log('✅ Page deleted successfully');
        } catch (error) {
          console.error('Failed to delete page:', error);
          showErrorModal('Failed to delete page. Please try again.');
        }
      }
    );
  };

  const handleSaveClick = async () => {
    try {
      if (!currentForm.uid) {
        showErrorModal('No form selected');
        return;
      }

      // Validate pages are filled sequentially
      let lastFilledPageIndex = -1;
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const hasComponents = page.components && page.components.length > 0;
        
        if (hasComponents) {
          // Check if there's a gap (empty page before this one)
          if (i > lastFilledPageIndex + 1) {
            const emptyPageNumber = lastFilledPageIndex + 2;
            showErrorModal(`Please add fields to Page ${emptyPageNumber} before saving pages beyond it.`);
            return;
          }
          lastFilledPageIndex = i;
        }
      }

      // Check if at least one page has components
      if (lastFilledPageIndex === -1) {
        showErrorModal('Please add at least one field to the form before saving.');
        return;
      }

      console.log('💾 Saving all pages for form:', currentForm.uid);
      console.log('📦 Pages to save:', pages);

      // Save all pages at once
      await saveAllPages(currentForm.uid, pages);

      // Mark as saved after successful save
      dispatch(markAsSaved());
      
      showSuccessModal('All pages saved successfully!');
    } catch (error) {
      console.error('Failed to save form:', error);
      showErrorModal('Failed to save form. Please try again.');
    }
  };

  // Get page number for display
  const getPageNumber = (pageId: string) => {
    return pages.findIndex(p => p.id === pageId) + 1;
  };

  // Get current page title
  const getCurrentPageTitle = () => {
    const currentPage = pages.find(p => p.id === currentPageId);
    return currentPage?.title || 'Page 1';
  };

  // Calculate if tabs should be compact based on available space
  useEffect(() => {
    const calculateCompactMode = () => {
      if (!tabsContainerRef.current) return;
      
      const containerWidth = tabsContainerRef.current.offsetWidth;
      const padding = 48; // 1.5rem on each side
      const gap = 8; // 0.5rem gap
      const availableWidth = containerWidth - padding;
      
      // Estimate: normal tab ~180px, compact tab ~50px
      const normalTabWidth = 180 + gap;
      const maxNormalTabs = Math.floor(availableWidth / normalTabWidth);
      
      // Switch to compact mode if pages exceed what can fit normally
      setShouldBeCompact(pages.length > maxNormalTabs);
    };

    calculateCompactMode();
    window.addEventListener('resize', calculateCompactMode);

    return () => {
      window.removeEventListener('resize', calculateCompactMode);
    };
  }, [pages.length]);

  return (
    <div className={`page-tabs-container ${!showTabs ? 'save-only' : ''}`}>
      {showTabs && (
        <div 
          ref={tabsContainerRef}
          className={`page-tabs ${shouldBeCompact ? 'compact' : ''}`}
        >
          {pages.map((page) => (
            <div
              key={page.id}
              className={`page-tab ${currentPageId === page.id ? 'active' : ''}`}
              onClick={() => handlePageClick(page.id)}
              title={page.title}
            >
              {shouldBeCompact ? (
                <span className="page-tab-number">{getPageNumber(page.id)}</span>
              ) : (
                <span className="page-tab-title">{page.title}</span>
              )}
              {pages.length > 1 && (
                <button
                  className="page-tab-delete"
                  onClick={(e) => handleDeletePage(e, page.id)}
                  title="Delete page"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      
      <div className="page-tabs-save">
        {showTabs && <span className="page-tabs-save-label">{getCurrentPageTitle()}</span>}
        <Button
          buttonType="secondary"
          onClick={handleSaveClick}
          icon="Save"
          size="small"
          version="v2"
          disabled={!hasUnsavedChanges}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

