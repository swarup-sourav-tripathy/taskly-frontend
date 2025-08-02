import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/lib/constant";

export const useTodoOperations = (getToken, initialTodos, refreshTodos) => {
  const [optimisticTodos, setOptimisticTodos] = useState(initialTodos);
  const [starredTodos, setStarredTodos] = useState([]);
  const [categoryTodos, setCategoryTodos] = useState([]);
  const [waiting, setWaiting] = useState({
    toggle: {},
    update: {},
    delete: {},
    star: {},
  });

  // Update both optimistic state and trigger refresh
  const updateAndRefresh = (optimisticUpdate) => {
    setOptimisticTodos(optimisticUpdate);
    refreshTodos();
  };

  const setWaitingState = (operation, id, isLoading) => {
    setWaiting((prev) => ({
      ...prev,
      [operation]: {
        ...prev[operation],
        [id]: isLoading,
      },
    }));
  };

  useEffect(() => {
    if (initialTodos && initialTodos.length > 0) {
      setOptimisticTodos(initialTodos);
    }
  }, [initialTodos]);

  const createTodo = async (todoData) => {
    const { todo, date, time, category, subtodos, starred } = todoData;

    const tempId = `temp-${Date.now()}`;

    // Optimistic update
    const newTodo = {
      id: tempId,
      title: todo,
      date,
      time,
      categories: [category],
      subtodos,
      starredTask: starred,
      completed: false,
      order: optimisticTodos.length,
    };

    setOptimisticTodos((prev) => [...prev, newTodo]);

    try {
      const token = await getToken();
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/taskly/todo/add-todo`,
        {
          todo,
          date,
          time,
          category,
          subtodos,
          starred,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      refreshTodos(); // Refresh to get the real ID from server
      return response.data;
    } catch (err) {
      // Revert on error
      setOptimisticTodos((prev) => prev.filter((t) => t.id !== tempId));
      console.error("Create todo error:", err);
      throw err;
    }
  };

  const toggleTodo = async (todoId, completionStatus) => {
    const updatedStatus = !completionStatus;
    const optimisticUpdate = optimisticTodos.map((todo) =>
      todo.id === todoId ? { ...todo, completed: updatedStatus } : todo
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      setWaitingState("toggle", todoId, true);
      const token = await getToken();
      console.log(updatedStatus, "cp");

      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/todo/toggle-todo/${todoId}`,
        { completionStatus: updatedStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Toggle todo error:", err);
      throw err;
    } finally {
      setWaitingState("toggle", todoId, false);
    }
  };

  const updateTodo = async (title, todoId) => {
    const optimisticUpdate = optimisticTodos.map((todo) =>
      todo.id === todoId ? { ...todo, title } : todo
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      setWaitingState("update", todoId, true);
      const token = await getToken();
      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/todo/edit-todo`,
        { title, todoId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Update todo error:", err);
      throw err;
    } finally {
      setWaitingState("update", todoId, false);
    }
  };

  const updateTodoTimeFeatures = async (todoId, updatedData) => {
    const { date, time } = updatedData;

    if (!todoId || !date || !time) {
      console.error("Missing required fields.");
      return;
    }
    const optimisticUpdate = optimisticTodos.map((todo) =>
      todo.id === todoId
        ? {
            ...todo,
            date,
            time,
          }
        : todo
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      const token = await getToken();

      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/todo/update-todotime/${todoId}`,
        {
          date,
          time,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Update todo features error:", err);
      throw err;
    }
  };

  const updateTodoCategoryFeatures = async (todoId, updatedData) => {
    const { categories } = updatedData;

    if (
      !todoId ||
      !categories ||
      !Array.isArray(categories) ||
      categories.length === 0
    ) {
      console.error("Missing required fields or invalid categories format");
      return;
    }

    const optimisticUpdate = optimisticTodos.map((todo) =>
      todo.id === todoId
        ? {
            ...todo,
            categories,
          }
        : todo
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      const token = await getToken();

      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/todo/update-todocategory/${todoId}`,
        {
          category: categories,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Failed to update categories:", err);

      throw err;
    }
  };

  const deleteTodo = async (todoId) => {
    const optimisticUpdate = optimisticTodos.filter(
      (todo) => todo.id !== todoId
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      setWaitingState("delete", todoId, true);
      const token = await getToken();
      await axios.delete(`${API_BASE_URL}/api/v1/taskly/todo/delete-todo/${todoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Delete todo error:", err);
      throw err;
    } finally {
      setWaitingState("delete", todoId, false);
    }
  };

  const updateStarredTodo = async (todoId, isStarred) => {
    const updatedStarredTask = !isStarred;
    const optimisticUpdate = optimisticTodos.map((todo) =>
      todo.id === todoId ? { ...todo, starredTask: updatedStarredTask } : todo
    );
    setOptimisticTodos(optimisticUpdate);

    try {
      setWaitingState("star", todoId, true);
      const token = await getToken();
      await axios.put(
        `${API_BASE_URL}/api/v1/taskly/todo/starred-todo`,
        { starredTask: updatedStarredTask, todoId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("star");

      refreshTodos();
    } catch (err) {
      setOptimisticTodos(initialTodos);
      console.error("Star todo error:", err);
      throw err;
    } finally {
      setWaitingState("star", todoId, false);
    }
  };

  const fetchStarredTodos = async () => {
    try {
      const token = await getToken();
      const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/getstarred-todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStarredTodos(response.data.data);
    } catch (err) {
      console.error("Fetch starred todos error:", err);
      throw err;
    }
  };

  const fetchCategoryTodos = async (category) => {
    try {
      console.log(category, "opCat");

      const token = await getToken();
      const response = await axios.get(
        `${API_BASE_URL}/api/v1/taskly/todo/getcategory-todos/${category}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(response.data.data, "CAT");
      setCategoryTodos(response.data.data);
    } catch (err) {
      console.error("Fetch category todos error:", err);
      throw err;
    }
  };

  return {
    optimisticTodos,
    setOptimisticTodos,
    starredTodos,
    setStarredTodos,
    categoryTodos,
    setCategoryTodos,
    createTodo,
    toggleTodo,
    updateTodo,
    updateTodoTimeFeatures,
    updateTodoCategoryFeatures,
    deleteTodo,
    updateStarredTodo,
    fetchStarredTodos,
    fetchCategoryTodos,
    waiting,
  };
};
