import React, { useRef, useState } from 'react';

type ReorderableType = 'workstream' | 'project' | 'roadmap' | 'task';

interface UseReorderProps {
  onReorder: (
    type: ReorderableType,
    indices: { source: number; destination: number; parentId?: string }
  ) => void;
  reorderType: ReorderableType;
  parentId?: string;
}

export const useReorder = ({ onReorder, reorderType, parentId }: UseReorderProps) => {
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [draggingItem, setDraggingItem] = useState<number | null>(null);
  const [dragOverIndicator, setDragOverIndicator] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.stopPropagation();
    dragItem.current = index;
    setDraggingItem(index);
    document.body.classList.add('dragging');
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.stopPropagation();
    if (dragItem.current !== null && dragItem.current !== index) {
      dragOverItem.current = index;
      setDragOverIndicator(index);
    }
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      onReorder(reorderType, { source: dragItem.current, destination: dragOverItem.current, parentId });
    }
    dragItem.current = null;
    dragOverItem.current = null;
    setDraggingItem(null);
    setDragOverIndicator(null);
    document.body.classList.remove('dragging');
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setDragOverIndicator(null);
  };

  return {
    draggingItem,
    dragOverIndicator,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
  };
};
