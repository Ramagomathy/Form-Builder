import { PageLayout, cbModal, ModalBody, ModalFooter, ModalHeader, Button } from "@/components/ui";
import "./FormBuilder.css";
import { useState, useEffect, useRef } from "react";
import { useFormContext } from "../context/FormContext";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { updatePageComponents, setPages } from "../store/pagesSlice";
import { getAllFields } from "../api";
import {
  LeftSidebar,
  RightSidebar,
  MainCanvas,
  ThemeToggle,
  type FormComponent,
  type ComponentItem,
} from "./components";
import { PageTabs } from "./components/PageTabs";

const FormBuilder = () => {
  // Access Redux state to check if form is multi-page
  const { isMultiple, type, title, uid, page_count } = useAppSelector((state) => state.form.currentForm);
  
  const { setFormComponents } = useFormContext();
  const dispatch = useAppDispatch();
  const { pages, currentPageId } = useAppSelector((state) => state.pages);
  
  // Get current page components
  const currentPage = pages.find(p => p.id === currentPageId);
  const currentComponents = currentPage?.components || [];
  const droppedComponents = currentComponents;
  
  const [selectedComponent, setSelectedComponent] = useState<FormComponent | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [draggedComponent, setDraggedComponent] = useState<FormComponent | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const prevComponentsRef = useRef<string>('');

  useEffect(() => {
    setSelectedComponent(null);
  }, [currentPageId]);

  useEffect(() => {
    // Initialize pages if they don't exist
    if (pages.length === 0) {
      // If we have page_count, generate pages based on it
      if (page_count && page_count > 0) {
        const generatedPages = Array.from({ length: page_count }, (_, i) => ({
          id: `page-${i + 1}`,
          title: `Page ${i + 1}`,
          components: [],
        }));
        console.log(`Initializing ${page_count} pages in FormBuilder`);
        dispatch(setPages(generatedPages));
      } else {
        // Default to single page
        dispatch(setPages([
          {
            id: 'page-1',
            title: 'Page 1',
            components: [],
          },
        ]));
      }
    }
  }, [pages.length, page_count, dispatch]);

  // Fetch fields from API for all pages based on page_count
  useEffect(() => {
    const fetchAllPageFields = async () => {
      if (!uid || !page_count || page_count === 0 || pages.length === 0) {
        console.log('No form, page_count, or pages available, skipping field fetch');
        return;
      }

      try {
        console.log(`Fetching fields for ${page_count} pages for form:`, uid);
        
        // Create array of page IDs based on page_count: page-1, page-2, page-3, etc.
        const pageIds = Array.from({ length: page_count }, (_, i) => `page-${i + 1}`);
        
        // Fetch fields for all pages
        const fetchPromises = pageIds.map(async (pageId) => {
          try {
            console.log(`Fetching fields for ${pageId}`);
            const response = await getAllFields(uid, pageId);
            return {
              pageId,
              fields: response.fields || [],
            };
          } catch (error) {
            console.error(`Failed to fetch fields for ${pageId}:`, error);
            return {
              pageId,
              fields: [],
            };
          }
        });

        const results = await Promise.all(fetchPromises);
        
        // Update Redux with fetched fields for each page
        results.forEach(({ pageId, fields }) => {
          if (fields.length > 0) {
            dispatch(updatePageComponents({ 
              pageId, 
              components: fields 
            }));
          } else {
            console.log(`No fields found for ${pageId}`);
          }
        });
        
        console.log('✅ All page fields fetched successfully');
      } catch (error) {
        console.error('Failed to fetch page fields:', error);
      }
    };

    fetchAllPageFields();
  }, [uid, page_count, pages.length, dispatch]);

  // Update context whenever page components change (for backward compatibility)
  useEffect(() => {
    const componentsString = JSON.stringify(droppedComponents);
    if (prevComponentsRef.current !== componentsString) {
      prevComponentsRef.current = componentsString;
      setFormComponents(droppedComponents);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [droppedComponents]);

  // Update Redux store with new components
  const setDroppedComponents = (components: FormComponent[]) => {
    if (!currentPageId) {
      return;
    }
    
    const pageExists = pages.find(p => p.id === currentPageId);
    if (!pageExists) {
      return;
    }
    
    dispatch(updatePageComponents({ pageId: currentPageId, components }));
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

  const items: ComponentItem[] = [
    {
      label: "Title",
      value: "title",
      description: "Form heading (one per form)",
      icon: "Title",
      htmlElement: "h2"
    },
    {
      label: "Description",
      value: "description",
      description: "Descriptive text block",
      icon: "Description",
      htmlElement: "p"
    },
    {
      label: "Text Input",
      value: "text-input",
      description: "Single line text field",
      icon: "SingleLineText",
      htmlElement: "input",
      type: "text"
    },
    {
      label: "Text Area",
      value: "text-area",
      description: "Multi-line text field",
      icon: "MultiLineText",
      htmlElement: "textarea"
    },
    {
      label: "Checkbox",
      value: "checkbox",
      description: "Single checkbox option",
      icon: "CheckBox",
      htmlElement: "input",
      type: "checkbox"
    },
    {
      label: "Radio Button",
      value: "radio-button",
      description: "Multiple choice selection",
      icon: "Boolean",
      htmlElement: "input",
      type: "radio"
    },
    {
      label: "Dropdown",
      value: "dropdown",
      description: "Select from dropdown list",
      icon: "List",
      htmlElement: "select"
    },
    {
      label: "Date Picker",
      value: "date-picker",
      description: "Date selection field",
      icon: "Date",
      htmlElement: "input",
      type: "date"
    },
    {
      label: "Button",
      value: "button",
      description: "Action button",
      icon: "FormSubmit",
      htmlElement: "button"
    },
    {
      label: "URL",
      value: "url",
      description: "URL field",
      icon: "Link",
      htmlElement: "input",
      type: "url"
    },
    {
      label: "Email",
      value: "email",
      description: "Email field",
      icon: "Email",
      htmlElement: "input",
      type: "email"
    },
    {
      label: "Phone",
      value: "phone",
      description: "Phone field",
      icon: "Mobile",
      htmlElement: "input",
      type: "tel"
    },
    {
      label: "Number",
      value: "number",
      description: "Number field",
      icon: "Number",
      htmlElement: "input",
      type: "number"
    },
    {
      label: "Password",
      value: "password",
      description: "Password field",
      icon: "ProtectPassword",
      htmlElement: "input",
      type: "password"
    },
    {
      label: "Group",
      value: "group",
      description: "Conditional group container",
      icon: "Folder",
      htmlElement: "div"
    }
  ];

  const handleDragStart = (e: React.DragEvent, item: ComponentItem) => {
    e.dataTransfer.setData("component", JSON.stringify(item));
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    const componentData = e.dataTransfer.getData("component");
    
    if (componentData) {
      const item = JSON.parse(componentData);
      
      if (item.value === 'title') {
        const titleExists = droppedComponents.some(comp => comp.value === 'title');
        if (titleExists) {
          showErrorModal('Only one Title component is allowed per form');
          return;
        }
      }
      
      const newComponent: FormComponent = {
        id: `${item.value}-${Date.now()}`,
        label: item.label,
        value: item.value,
        htmlElement: item.htmlElement,
        ...(item.type && { type: item.type }),
        // Initialize children array for group components
        ...(item.value === 'group' && { children: [] }),
      };
      
      // Add to the end if dropped on empty canvas
      const updatedComponents = [...droppedComponents, newComponent];
      setDroppedComponents(updatedComponents);
      setSelectedComponent(newComponent);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleComponentClick = (component: FormComponent) => {
    setSelectedComponent(component);
  };

  // Modal helper functions
  interface ModalComponentProps {
    closeModal: () => void;
  }

  const showConfirmModal = (message: string, onConfirm: () => void) => {
    cbModal({
      component: (props: ModalComponentProps) => (
        <>
          <ModalHeader title="Confirm" closeModal={props.closeModal} />
          <ModalBody>
            <p style={{ fontFamily: 'inherit' }}>{message}</p>
          </ModalBody>
          <ModalFooter>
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

  const handleDeleteComponent = (id: string) => {
    const componentToDelete = droppedComponents.find(comp => comp.id === id);
    const componentLabel = componentToDelete?.label || 'this field';
    
    showConfirmModal(
      `Are you sure you want to delete "${componentLabel}"?`,
      () => {
        const newComponents = droppedComponents.filter(comp => comp.id !== id);
        
        // Update Redux with filtered components
        dispatch(updatePageComponents({
          pageId: currentPageId,
          components: newComponents
        }));
        
        if (selectedComponent?.id === id) {
          setSelectedComponent(null);
        }
      }
    );
  };

  const handleCopyComponent = (id: string) => {
    const componentToCopy = droppedComponents.find(comp => comp.id === id);
    if (componentToCopy) {
      const copiedComponent: FormComponent = {
        ...componentToCopy,
        id: `${componentToCopy.value}-${Date.now()}`,
      };
      
      // Insert the copy right after the original
      const index = droppedComponents.findIndex(comp => comp.id === id);
      const newComponents = [...droppedComponents];
      newComponents.splice(index + 1, 0, copiedComponent);
      setDroppedComponents(newComponents);
      setSelectedComponent(copiedComponent);
    }
  };

  const handleUpdateComponent = (id: string, updates: Partial<FormComponent>) => {
    setDroppedComponents(
      droppedComponents.map(comp =>
        comp.id === id ? { ...comp, ...updates } : comp
      )
    );

    // Update selected component if it's the one being updated
    if (selectedComponent?.id === id) {
      setSelectedComponent({ ...selectedComponent, ...updates });
    }
  };

  const handleMoveToGroup = (componentId: string, groupId: string) => {
    const componentToMove = droppedComponents.find(c => c.id === componentId);
    if (!componentToMove) return;

    // Remove component from main list and add to group's children
    const newComponents = droppedComponents.map(comp => {
      if (comp.id === groupId) {
        return {
          ...comp,
          children: [...(comp.children || []), componentToMove]
        };
      }
      return comp;
    }).filter(comp => comp.id !== componentId);

    setDroppedComponents(newComponents);
  };

  const handleRemoveFromGroup = (componentId: string, groupId: string) => {
    const group = droppedComponents.find(c => c.id === groupId);
    if (!group || !group.children) return;

    const componentToRemove = group.children.find(c => c.id === componentId);
    if (!componentToRemove) return;

    // Remove component from group's children and add back to main list
    const newComponents = droppedComponents.map(comp => {
      if (comp.id === groupId) {
        return {
          ...comp,
          children: comp.children?.filter(c => c.id !== componentId)
        };
      }
      return comp;
    });

    // Find the group's position and insert component after it
    const groupIndex = newComponents.findIndex(c => c.id === groupId);
    newComponents.splice(groupIndex + 1, 0, componentToRemove);

    setDroppedComponents(newComponents);
  };

  const leftSidebar = {
    component: <LeftSidebar items={items} onDragStart={handleDragStart} isMultiPage={isMultiple} />,
  };

  const rightSidebar = {
    component: (
      <RightSidebar
        selectedComponent={selectedComponent}
        onUpdateComponent={handleUpdateComponent}
        allComponents={droppedComponents}
        onMoveToGroup={handleMoveToGroup}
        onRemoveFromGroup={handleRemoveFromGroup}
      />
    ),
  };

  // Handlers for reordering dropped components
  const handleComponentDragStart = (e: React.DragEvent, component: FormComponent) => {
    e.stopPropagation();
    setDraggedComponent(component);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("reorder", component.id);
  };

  const handleComponentDragEnd = () => {
    setDraggedComponent(null);
    setDragOverIndex(null);
  };

  const handleComponentDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Handle both reordering existing components AND new components from sidebar
    const reorderData = e.dataTransfer.getData("reorder");
    const componentData = e.dataTransfer.getData("component");
    
    if (draggedComponent || reorderData) {
      // Reordering existing component
      e.dataTransfer.dropEffect = "move";
      setDragOverIndex(index);
    } else if (componentData || e.dataTransfer.types.includes('component')) {
      // New component from sidebar
      e.dataTransfer.dropEffect = "copy";
      setDragOverIndex(index);
      setIsDraggingOver(true);
    }
  };

  const handleComponentDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverIndex(null);
    setIsDraggingOver(false);

    // Check if we're reordering (dragging an existing component)
    const reorderData = e.dataTransfer.getData("reorder");
    if (reorderData && draggedComponent) {
      const dragIndex = droppedComponents.findIndex(c => c.id === draggedComponent.id);
      
      const newComponents = [...droppedComponents];
      // Remove from old position
      newComponents.splice(dragIndex, 1);
      
      // Calculate insert position
      let insertIndex: number;
      if (dropIndex === -1) {
        insertIndex = 0; // Drop at top
      } else if (dropIndex > dragIndex) {
        insertIndex = dropIndex - 1;
      } else {
        insertIndex = dropIndex;
      }
      
      // Insert at new position
      newComponents.splice(insertIndex, 0, draggedComponent);
      setDroppedComponents(newComponents);
      
      setDraggedComponent(null);
    } else {
      // Handle dropping new component from sidebar into specific position
      const componentData = e.dataTransfer.getData("component");
      if (componentData) {
        const item = JSON.parse(componentData);

        // Check if Title already exists (only one allowed)
        if (item.value === 'title') {
          const titleExists = droppedComponents.some(comp => comp.value === 'title');
          if (titleExists) {
            showErrorModal('Only one Title component is allowed per form');
            return;
          }
        }

        const newComponent: FormComponent = {
          id: `${item.value}-${Date.now()}`,
          label: item.label,
          value: item.value,
          htmlElement: item.htmlElement,
          ...(item.type && { type: item.type }),
          // Initialize children array for group components
          ...(item.value === 'group' && { children: [] }),
        };

        const newComponents = [...droppedComponents];
        // Insert at the specified position
        const insertIndex = dropIndex === -1 ? 0 : dropIndex;
        newComponents.splice(insertIndex, 0, newComponent);
        setDroppedComponents(newComponents);
        setSelectedComponent(newComponent);
        
        console.log(`✅ Inserted ${item.label} at position ${insertIndex}`);
      }
    }
  };

  const content = {
    component: (
      <MainCanvas
        droppedComponents={droppedComponents}
        selectedComponent={selectedComponent}
        draggedComponent={draggedComponent}
        dragOverIndex={dragOverIndex}
        isDraggingOver={isDraggingOver}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onComponentClick={handleComponentClick}
        onDeleteComponent={handleDeleteComponent}
        onCopyComponent={handleCopyComponent}
        onComponentDragStart={handleComponentDragStart}
        onComponentDragEnd={handleComponentDragEnd}
        onComponentDragOver={handleComponentDragOver}
        onComponentDrop={handleComponentDrop}
      />
    ),
  };

  const showThemeToggle = false;

  // Example: You can use isMultiple to conditionally render different UI
  // if (isMultiple) {
  //   // Show multi-page form builder with page navigation
  // } else {
  //   // Show single-page form builder
  // }

  return (
    <div className={`form-builder ${!isMultiple && 'form-builder-single'}`}>
      {showThemeToggle && <ThemeToggle />}
      {/* Always show PageTabs but hide tabs for single-page forms */}
      <PageTabs showTabs={isMultiple} />
      {/* Optionally show form type indicator */}
      {title && (
        <div style={{ display: 'none' }}>
          Form Type: {type} | Is Multiple: {isMultiple ? 'Yes' : 'No'}
        </div>
      )}
      <PageLayout
        className="form-layout"
        type="edit"
        version="v2"
        leftSidebar={leftSidebar}
        content={content}
        rightSidebar={rightSidebar}
        noSideNav={true}
      />
    </div>
  );
};

export default FormBuilder;
