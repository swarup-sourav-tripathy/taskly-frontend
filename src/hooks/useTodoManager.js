import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "@/lib/constant";

export const useTodoManager = (getToken) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      console.log(API_BASE_URL,"url");
      
      const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/get-todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      

      setTodos(response.data.data);

    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch or there is no todos");
      console.error("Fetch todos error:", err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const refreshTodos = () => {
    setRefreshCounter((prev) => prev + 1);
  };

  useEffect(() => {
    if (getToken) {
      fetchTodos();
    }
  }, [getToken, fetchTodos, refreshCounter]);

  return {
    todos,
    loading,
    error,
    refreshTodos,
  };
};
