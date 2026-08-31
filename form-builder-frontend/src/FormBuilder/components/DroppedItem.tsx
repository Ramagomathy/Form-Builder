import type { FormComponent } from "./types";
import "./DroppedItem.css";

interface DroppedItemProps {
  component: FormComponent;
  index: number;
  isSelected: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  onClick: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onDragStart: (e: React.DragEvent, component: FormComponent) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
}

export const DroppedItem = ({
  component,
  index,
  isSelected,
  isDragging,
  isDragOver,
  onClick,
  onDelete,
  onCopy,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: DroppedItemProps) => {
  const classNames = [
    "dropped-item",
    isSelected && "selected",
    isDragging && "dragging",
    isDragOver && "drag-over",
  ].filter(Boolean).join(" ");

  return (
    <div
      className={classNames}
      onClick={onClick}
      draggable
      onDragStart={(e) => onDragStart(e, component)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
    >
      <span className="dropped-item-drag-handle">
        ⋮⋮
      </span>
      <span className="dropped-item-label">
        {component.value === 'group' && '📁 '}
        {component.label}
        {component.value === 'group' && component.condition?.fieldId && ' (Conditional)'}
      </span>
      <div className="dropped-item-actions">
        <button
          className="dropped-item-copy-button"
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }}
          title="Duplicate"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="dropped-item-icon">
            <path d="M7.5 3.375c0-1.036.84-1.875 1.875-1.875h.375a3.75 3.75 0 013.75 3.75v1.875C13.5 8.161 14.34 9 15.375 9h1.875A3.75 3.75 0 0121 12.75v3.375C21 17.16 20.16 18 19.125 18h-9.75A1.875 1.875 0 017.5 16.125V3.375z" />
            <path d="M15 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0017.25 7.5h-1.875A.375.375 0 0115 7.125V5.25zM4.875 6H6v10.125A3.375 3.375 0 009.375 19.5H16.5v1.125c0 1.035-.84 1.875-1.875 1.875h-9.75A1.875 1.875 0 013 20.625V7.875C3 6.839 3.84 6 4.875 6z" />
          </svg>
        </button>
        <button
          className="dropped-item-delete-button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title="Delete"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

