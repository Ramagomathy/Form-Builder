import type { ComponentItem } from "./types";
import { DraggableComponentItem } from "./DraggableComponentItem";
import { useAppDispatch } from "../../store/hooks";
import { addPage } from "../../store/pagesSlice";
import "./LeftSidebar.css";

interface LeftSidebarProps {
  items: ComponentItem[];
  onDragStart: (e: React.DragEvent, item: ComponentItem) => void;
  isMultiPage?: boolean;
}

export const LeftSidebar = ({ items, onDragStart, isMultiPage = false }: LeftSidebarProps) => {
  const dispatch = useAppDispatch();

  const handleAddPage = () => {
    dispatch(addPage());
  };

  return (
    <div className="left-sidebar">
      <h3 className="left-sidebar-title">
        Components
      </h3>
      <div className="left-sidebar-content">
        {items.map((item) => (
          <DraggableComponentItem
            key={item.value}
            item={item}
            onDragStart={onDragStart}
          />
        ))}
      </div>
      
      {isMultiPage && (
        <div className="left-sidebar-pages">
          <h3 className="left-sidebar-title">Pages</h3>
          <button className="add-page-button" onClick={handleAddPage}>
            <span className="add-page-icon">+</span>
            <span>Add Page</span>
          </button>
        </div>
      )}
    </div>
  );
};

