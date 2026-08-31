import type { FormComponent } from "./types";
import { PropertyEditor } from "./PropertyEditor";
import "./RightSidebar.css";

interface RightSidebarProps {
  selectedComponent: FormComponent | null;
  onUpdateComponent: (id: string, updates: Partial<FormComponent>) => void;
  allComponents?: FormComponent[];
  onMoveToGroup?: (componentId: string, groupId: string) => void;
  onRemoveFromGroup?: (componentId: string, groupId: string) => void;
}

export const RightSidebar = ({ selectedComponent, onUpdateComponent, allComponents = [], onMoveToGroup, onRemoveFromGroup }: RightSidebarProps) => {
  return (
    <div className="right-sidebar">
      <h3 className="right-sidebar-title">
        Properties
      </h3>
      <div className="right-sidebar-content">
        {!selectedComponent ? (
          <p className="right-sidebar-empty">
            Select a component from the canvas to view its properties.
          </p>
        ) : (
          <PropertyEditor
            component={selectedComponent}
            onUpdate={onUpdateComponent}
            allComponents={allComponents}
            onMoveToGroup={onMoveToGroup}
            onRemoveFromGroup={onRemoveFromGroup}
          />
        )}
      </div>
    </div>
  );
};

