import { useRef, useEffect } from "react";
import type { FormComponent } from "./types";
import { DroppedItem } from "./DroppedItem";
import "./MainCanvas.css";

interface MainCanvasProps {
  droppedComponents: FormComponent[];
  selectedComponent: FormComponent | null;
  draggedComponent: FormComponent | null;
  dragOverIndex: number | null;
  isDraggingOver: boolean;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onComponentClick: (component: FormComponent) => void;
  onDeleteComponent: (id: string) => void;
  onCopyComponent: (id: string) => void;
  onComponentDragStart: (e: React.DragEvent, component: FormComponent) => void;
  onComponentDragEnd: () => void;
  onComponentDragOver: (e: React.DragEvent, index: number) => void;
  onComponentDrop: (e: React.DragEvent, index: number) => void;
}

export const MainCanvas = ({
  droppedComponents,
  selectedComponent,
  draggedComponent,
  dragOverIndex,
  isDraggingOver,
  onDrop,
  onDragOver,
  onDragLeave,
  onComponentClick,
  onDeleteComponent,
  onCopyComponent,
  onComponentDragStart,
  onComponentDragEnd,
  onComponentDragOver,
  onComponentDrop,
}: MainCanvasProps) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const scrollIntervalRef = useRef<number | null>(null);

  // Auto-scroll when dragging near edges
  const handleAutoScroll = (e: React.DragEvent) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scrollThreshold = 100; // pixels from edge to trigger scroll
    const scrollSpeed = 10; // pixels per interval

    const mouseY = e.clientY - rect.top;
    const canvasHeight = rect.height;

    // Clear existing interval
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }

    // Scroll up if near top
    if (mouseY < scrollThreshold && mouseY > 0) {
      scrollIntervalRef.current = window.setInterval(() => {
        if (canvas.scrollTop > 0) {
          canvas.scrollTop -= scrollSpeed;
        }
      }, 50);
    }
    // Scroll down if near bottom
    else if (mouseY > canvasHeight - scrollThreshold && mouseY < canvasHeight) {
      scrollIntervalRef.current = window.setInterval(() => {
        if (canvas.scrollTop < canvas.scrollHeight - canvas.clientHeight) {
          canvas.scrollTop += scrollSpeed;
        }
      }, 50);
    }
  };

  const handleDragOverWithScroll = (e: React.DragEvent) => {
    handleAutoScroll(e);
    onDragOver(e);
  };

  const handleDragLeaveOrEnd = () => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }
    onDragLeave();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={canvasRef}
      className={`main-canvas ${isDraggingOver ? "drag-over" : ""}`}
      onDrop={onDrop}
      onDragOver={handleDragOverWithScroll}
      onDragLeave={handleDragLeaveOrEnd}
    >
      {droppedComponents.length === 0 ? (
        <>
          <h2 className="main-canvas-title">Form Canvas</h2>
          <p className="main-canvas-description">
            Drag and drop components here to build your form
          </p>
        </>
      ) : (
      <div className="main-canvas-components">
        {/* Drop zone for top position */}
        <div
          className={`drop-zone ${dragOverIndex === -1 ? 'active' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onComponentDragOver(e, -1);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onComponentDrop(e, -1);
          }}
        />

        {droppedComponents.map((component, index) => (
          <div key={component.id}>
            <DroppedItem
              component={component}
              index={index}
              isSelected={selectedComponent?.id === component.id}
              isDragging={draggedComponent?.id === component.id}
              isDragOver={dragOverIndex === index}
              onClick={() => onComponentClick(component)}
              onDelete={() => onDeleteComponent(component.id)}
              onCopy={() => onCopyComponent(component.id)}
              onDragStart={onComponentDragStart}
              onDragEnd={onComponentDragEnd}
              onDragOver={onComponentDragOver}
              onDrop={onComponentDrop}
            />
            
            {/* Show group children if it's a group */}
            {component.value === 'group' && component.children && component.children.length > 0 && (
              <div style={{ 
                marginLeft: '2rem', 
                paddingLeft: '1rem', 
                borderLeft: '2px solid #ddd',
                marginTop: '0.5rem',
                marginBottom: '0.5rem'
              }}>
                {component.children.map((child) => (
                  <div key={child.id} style={{
                    padding: '0.5rem',
                    marginBottom: '0.25rem',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    color: '#666'
                  }}>
                    📄 {child.label}
                  </div>
                ))}
              </div>
            )}
            
            {/* Drop zone after each component */}
            <div
              className={`drop-zone ${dragOverIndex === index + 1 ? 'active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onComponentDragOver(e, index + 1);
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onComponentDrop(e, index + 1);
              }}
            />
          </div>
        ))}
      </div>
      )}
    </div>
  );
};

