import type { ComponentItem } from "./types";
import "./DraggableComponentItem.css";
import { Icon } from "@/components/ui";

interface DraggableComponentItemProps {
  item: ComponentItem;
  onDragStart: (e: React.DragEvent, item: ComponentItem) => void;
}

export const DraggableComponentItem = ({
  item,
  onDragStart,
}: DraggableComponentItemProps) => {
  return (
    <div
      className="draggable-component-item"
      draggable
      onDragStart={(e) => onDragStart(e, item)}
    >
      <div className="draggable-component-item-icon">
        <Icon icon={item.icon} version="v2" />
      </div>
      <div className="draggable-component-item-content">
        <div className="draggable-component-item-label">{item.label}</div>
        <div className="draggable-component-item-description">
          {item.description}
        </div>
      </div>
    </div>
  );
};
