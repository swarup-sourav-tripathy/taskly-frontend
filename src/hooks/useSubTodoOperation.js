import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/lib/constant";

export const useSubTodoOperations = (
  getToken,
  initialSubTodos,
  refreshSubTodos
) => {
  const [optimisticSubTodos, setOptimisticSubTodos] = useState(initialSubTodos);
  const [doing, setDoing] = useState({
    toggle: {},
    update: {},
    delete: {},
  });

  useEffect(() => {
    if (initialSubTodos && initialSubTodos.length > 0) {
      setOptimisticSubTodos(initialSubTodos);
    }
  }, [initialSubTodos]);

  const setDoingState = (operation, id, isLoading) => {
    setDoing((prev) => ({
      ...prev,
      [operation]: {
        ...prev[operation],
        [id]: isLoading,
      },
    }));
  };

  // Add new subtodo
  const addSubTodo = async (todoId, newSubTodo) => {
    const tempId = Date.now().toString();
    const { title, completed } = newSubTodo;

    const newSubTodoItem = {
      id: tempId,
      title,
      completed,
    };

    setOptimisticSubTodos((prev) => [...prev, newSubTodoItem]);

    try {
      if (!getToken) console.warn("Token is missing!");
      const token = await getToken();
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/taskly/subtodo/add-subtodo`,
        {
          subtodo: {
            id: tempId,
            title: newSubTodoItem.title,
            completed: newSubTodoItem.completed,
          },
          todoId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log(response, "addSub");

      refreshSubTodos();
      return response.data;
    } catch (err) {
      setOptimisticSubTodos((prev) =>
        prev.filter((todo) => todo.id !== tempId)
      );
      console.error("Add subtodo error:", err);
      throw err;
    }
  };

  const addSubTodos = async (todoId, subtodos) => {
    if (!Array.isArray(subtodos) || subtodos.length === 0) {
      return;
    }

    const subtodoIds = subtodos.map((subtodo) => subtodo.id);
    setOptimisticSubTodos((prev) => [...prev, ...subtodos]);

    try {
      if (!getToken) console.warn("Token is missing!");
      const token = await getToken();
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/taskly/subtodo/add-subtodos/${todoId}`,
        {
          subtodos,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      refreshSubTodos();
      return response.data;
    } catch (err) {
      setOptimisticSubTodos((prev) =>
        prev.filter((todo) => !subtodoIds.includes(todo.id))
      );
      console.error("Add subtodos error:", err);
      throw err;
    }
  };

  const editSubTodo = async (todoId, subtodoId, title) => {
    const optimisticUpdate = optimisticSubTodos.map((subtodo) =>
      subtodo.id === subtodoId ? { ...subtodo, title } : subtodo
    );
    setOptimisticSubTodos(optimisticUpdate);

    try {
      setDoingState("update", subtodoId, true);
      if (!getToken) console.warn("Token is missing!");
      const token = await getToken();
      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/subtodo/edit-subtodo/${todoId}/subtodo-${subtodoId}`,
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      refreshSubTodos();
    } catch (err) {
      setOptimisticSubTodos(initialSubTodos);
      console.error("Edit subtodo error:", err);
      throw err;
    } finally {
      setDoingState("update", subtodoId, false);
    }
  };

  // Delete subtodo
  const deleteServerSubTodo = async (todoId, subtodoId) => {
    const optimisticUpdate = optimisticSubTodos.filter(
      (subtodo) => subtodo.id !== subtodoId
    );
    setOptimisticSubTodos(optimisticUpdate);

    try {
      setDoingState("delete", subtodoId, true);
      const token = await getToken();
      await axios.delete(
        `${API_BASE_URL}/api/v1/taskly/subtodo/delete-subtodo/${todoId}/subtodo-${subtodoId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      refreshSubTodos();
    } catch (err) {
      setOptimisticSubTodos(initialSubTodos);
      console.error("Delete subtodo error:", err);
      throw err;
    } finally {
      setDoingState("delete", subtodoId, false);
    }
  };

  // Toggle subtodo completion
  const toggleSubTodo = async (todoId, subtodoId, completionStatus) => {
    const updatedStatus = !completionStatus;
    const optimisticUpdate = optimisticSubTodos.map((subtodo) =>
      subtodo.id === subtodoId
        ? { ...subtodo, completed: updatedStatus }
        : subtodo
    );
    setOptimisticSubTodos(optimisticUpdate);

    try {
      setDoingState("toggle", subtodoId, true);
      const token = await getToken();
      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/subtodo/toggle-subtodo/${todoId}/subtodo-${subtodoId}`,
        { completionStatus: updatedStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      refreshSubTodos();
    } catch (err) {
      setOptimisticSubTodos(initialSubTodos);
      console.error("Toggle subtodo error:", err);
      throw err;
    } finally {
      setDoingState("toggle", subtodoId, false);
    }
  };

  return {
    optimisticSubTodos,
    setOptimisticSubTodos,
    addSubTodo,
    editSubTodo,
    deleteServerSubTodo,
    toggleSubTodo,
    doing,
    addSubTodos,
  };
};
