import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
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
import axios from "axios";
import { API_BASE_URL } from "@/lib/constant";

function useDrag(
  type,
  getToken,
  todoId,
  item,
  setItem,
  lastValidState,
  setLastValidState
) {
  const [updating, setUpdating] = useState(false);
  const lastValidStateRef = useRef(lastValidState);

  useEffect(() => {
    lastValidStateRef.current = lastValidState;
  }, [lastValidState]);

  const getTodoPos = useCallback(
    (id) => item.findIndex((todo) => todo.id === id),
    [item]
  );

  const updateOrder = useCallback(
    async (todosToUpdate) => {
      if (!type || !getToken || !setLastValidState) return;
      if (type === "subtodo" && !todoId) return;

      try {
        if (todoId) {
          console.log("ok1");
          console.log(todosToUpdate, "tpDEOB");
          const token = await getToken();
          await axios.put(
            `${API_BASE_URL}/api/v1/taskly/${type}/maintain-order`,
            { subtodos: todosToUpdate, todoId },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setLastValidState(todosToUpdate);
          setUpdating(false);
        } else {
          console.log("ok2");
          const token = await getToken();
          await axios.put(
            `${API_BASE_URL}/api/v1/taskly/${type}/maintain-order`,
            { todos: todosToUpdate },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setLastValidState(todosToUpdate);
          setUpdating(false);
        }
      } catch (error) {
        console.error("Failed to update order:", error);
        setItem(lastValidStateRef.current);
        alert("Failed to save new order. Please try again.");
      } finally {
        setUpdating(false);
      }
    },
    [
      type,
      getToken,
      todoId,
      setItem,
      setLastValidState,
      setUpdating,
      lastValidStateRef,
    ]
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const originalPos = getTodoPos(active.id);
    const newPos = getTodoPos(over.id);
    const newItems = arrayMove(item, originalPos, newPos);
    const withUpdatedOrder = newItems.map((todo, index) => ({
      ...todo,
      order: index,
    }));

    console.log(withUpdatedOrder, "wp");

    setItem(withUpdatedOrder);

    if (updateOrder) {
      setUpdating(true);
      updateOrder(withUpdatedOrder);
    }
  };

  const sensors = useSensors(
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
    sensors,
    handleDragEnd,
    updating,
  };
}

export default useDrag;
