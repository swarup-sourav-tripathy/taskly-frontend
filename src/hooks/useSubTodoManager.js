import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constant';

export const useSubTodoManager = (getToken, parentTodoId) => {
  const [subTodos, setSubTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const fetchSubTodos = useCallback(async () => {
    if (!parentTodoId) return;
    
    setLoading(true);
    setError(null);
    try {
      const token = await getToken()
      const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/subtodo/get-subtodo/${parentTodoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubTodos(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch subtodos');
      console.error("Fetch subtodos error:", err);
    } finally {
      setLoading(false);
    }
  }, [getToken, parentTodoId]);

  const refreshSubTodos = () => {
    setRefreshCounter(prev => prev + 1);
  };

  useEffect(() => {
    fetchSubTodos();
  }, [fetchSubTodos, refreshCounter]);

  return { 
    subTodos, 
    loading, 
    error, 
    refreshSubTodos
  };
};