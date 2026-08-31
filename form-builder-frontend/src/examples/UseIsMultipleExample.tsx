import React from 'react';
import { useAppSelector } from '../store/hooks';

/**
 * EXAMPLES: How to use isMultiple field from Redux in any component
 * 
 * The isMultiple field is automatically set when:
 * 1. User selects "Single Page" or "Multi Page" in the New Form modal
 * 2. User navigates to a form from the entry page
 * 
 * isMultiple = true  → Multi-Page form (type: 'multiple')
 * isMultiple = false → Single-Page form (type: 'single')
 */

// Example 1: Simple usage - Just read the value
export const Example1_ReadValue = () => {
  const isMultiple = useAppSelector((state) => state.form.currentForm.isMultiple);
  
  return (
    <div>
      <p>Form Type: {isMultiple ? 'Multi-Page' : 'Single-Page'}</p>
    </div>
  );
};

// Example 2: Conditional rendering based on isMultiple
export const Example2_ConditionalRendering = () => {
  const isMultiple = useAppSelector((state) => state.form.currentForm.isMultiple);
  
  return (
    <div>
      {isMultiple ? (
        <div>
          <h3>Multi-Page Form Builder</h3>
          <button>Add New Page</button>
          <button>Next Page</button>
          <button>Previous Page</button>
        </div>
      ) : (
        <div>
          <h3>Single-Page Form Builder</h3>
          <p>All fields on one page</p>
        </div>
      )}
    </div>
  );
};

// Example 3: Using with other form data
export const Example3_FullFormData = () => {
  const formData = useAppSelector((state) => state.form.currentForm);
  const { isMultiple, type, title, description, uid } = formData;
  
  return (
    <div>
      <h2>{title || 'Untitled Form'}</h2>
      <p>{description || 'No description'}</p>
      <div>
        <strong>Form ID:</strong> {uid || 'Not set'}
      </div>
      <div>
        <strong>Type:</strong> {type}
      </div>
      <div>
        <strong>Is Multi-Page:</strong> {isMultiple ? 'Yes' : 'No'}
      </div>
    </div>
  );
};

// Example 4: Using in a class or style determination
export const Example4_Styling = () => {
  const isMultiple = useAppSelector((state) => state.form.currentForm.isMultiple);
  
  const containerClass = isMultiple 
    ? 'form-builder-multi-page' 
    : 'form-builder-single-page';
  
  const containerStyle = {
    border: isMultiple ? '2px solid blue' : '2px solid green',
    padding: '20px'
  };
  
  return (
    <div className={containerClass} style={containerStyle}>
      <p>This container changes style based on form type</p>
    </div>
  );
};

// Example 5: Using in business logic
export const Example5_BusinessLogic = () => {
  const { isMultiple, title } = useAppSelector((state) => state.form.currentForm);
  
  const handleSaveForm = () => {
    if (isMultiple) {
      console.log('Saving multi-page form:', title);
      // Save with pagination data
      // validateAllPages();
      // saveMultiPageForm();
    } else {
      console.log('Saving single-page form:', title);
      // Save as single page
      // validateSinglePage();
      // saveSinglePageForm();
    }
  };
  
  return (
    <button onClick={handleSaveForm}>
      Save {isMultiple ? 'Multi-Page' : 'Single-Page'} Form
    </button>
  );
};

// Example 6: Using in navigation logic
export const Example6_Navigation = () => {
  const isMultiple = useAppSelector((state) => state.form.currentForm.isMultiple);
  
  const showPageNavigation = isMultiple;
  const currentPage = 1;
  const totalPages = 5;
  
  return (
    <div>
      {showPageNavigation && (
        <div className="page-navigation">
          <button disabled={currentPage === 1}>← Previous</button>
          <span>Page {currentPage} of {totalPages}</span>
          <button disabled={currentPage === totalPages}>Next →</button>
        </div>
      )}
    </div>
  );
};

// Example 7: Using in validation logic
export const Example7_Validation = () => {
  const { isMultiple } = useAppSelector((state) => state.form.currentForm);
  
  const validateForm = () => {
    if (isMultiple) {
      // Validate each page separately
      return validateMultiPageForm();
    } else {
      // Validate entire form at once
      return validateSinglePageForm();
    }
  };
  
  const validateMultiPageForm = () => {
    console.log('Validating multi-page form...');
    // Custom validation logic for multi-page
    return true;
  };
  
  const validateSinglePageForm = () => {
    console.log('Validating single-page form...');
    // Custom validation logic for single-page
    return true;
  };
  
  return (
    <button onClick={validateForm}>
      Validate Form
    </button>
  );
};

// Example 8: Using in a custom hook
export const useFormType = () => {
  const { isMultiple, type } = useAppSelector((state) => state.form.currentForm);
  
  return {
    isMultiple,
    isSingle: !isMultiple,
    type,
    displayName: isMultiple ? 'Multi-Page Form' : 'Single-Page Form'
  };
};

// Usage of the custom hook
export const Example8_CustomHook = () => {
  const { isMultiple, isSingle, displayName } = useFormType();
  
  return (
    <div>
      <h3>{displayName}</h3>
      <p>Is Multi-Page: {isMultiple ? 'Yes' : 'No'}</p>
      <p>Is Single-Page: {isSingle ? 'Yes' : 'No'}</p>
    </div>
  );
};

// Example 9: Using in effect hooks
export const Example9_EffectHooks = () => {
  const isMultiple = useAppSelector((state) => state.form.currentForm.isMultiple);
  
  // Run different logic when form type changes
  React.useEffect(() => {
    if (isMultiple) {
      console.log('Switched to multi-page mode');
      // Initialize page tracking
      // Load page navigation state
    } else {
      console.log('Switched to single-page mode');
      // Clear page tracking
      // Reset navigation state
    }
  }, [isMultiple]);
  
  return <div>Check console for effect logs</div>;
};

// Example 10: Complete real-world usage in FormBuilder
export const Example10_RealWorld = () => {
  const formState = useAppSelector((state) => state.form.currentForm);
  const { isMultiple, title, description } = formState;
  
  return (
    <div className="form-builder-container">
      {/* Header with form info */}
      <header>
        <h1>{title || 'New Form'}</h1>
        <p>{description}</p>
        {isMultiple && (
          <span className="badge badge-multi">Multi-Page</span>
        )}
      </header>
      
      {/* Main content area */}
      <main>
        {isMultiple ? (
          <MultiPageFormEditor />
        ) : (
          <SinglePageFormEditor />
        )}
      </main>
      
      {/* Footer with actions */}
      <footer>
        <button>Save Draft</button>
        {isMultiple ? (
          <>
            <button>Save Current Page</button>
            <button>Save All Pages</button>
          </>
        ) : (
          <button>Save Form</button>
        )}
        <button>Publish</button>
      </footer>
    </div>
  );
};

// Placeholder components for Example 10
const MultiPageFormEditor = () => <div>Multi-Page Editor</div>;
const SinglePageFormEditor = () => <div>Single-Page Editor</div>;

export default {
  Example1_ReadValue,
  Example2_ConditionalRendering,
  Example3_FullFormData,
  Example4_Styling,
  Example5_BusinessLogic,
  Example6_Navigation,
  Example7_Validation,
  Example8_CustomHook,
  Example9_EffectHooks,
  Example10_RealWorld,
  useFormType
};

