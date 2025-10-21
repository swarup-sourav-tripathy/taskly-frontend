import React, {
  useCallback,
} from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

function useDrag(item, setItem) {
  const getTodoPos = useCallback(
    (id) => {
      return item.findIndex((todo) => todo.id === id);
    },
    [item]
  );

  // Local-only mode
  const handleDragEndLocal = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItem((prevItems) => {
      const originalPos = getTodoPos(active.id)
      const newPos = getTodoPos(over.id)
      const newItems = arrayMove(prevItems, originalPos, newPos);

      console.log(prevItems, newItems, "hook: local mode");
      return newItems;
    });
  };

  const sensorsLocal = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return {
    sensorsLocal,
    handleDragEndLocal,
  };
}

export default useDrag;
