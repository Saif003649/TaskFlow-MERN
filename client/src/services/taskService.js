import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extract a clear, user-facing error message from an Axios error.
 */
export const getApiErrorMessage = (err, fallbackMessage) => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (err?.message === 'Network Error') {
    return 'Unable to reach the server. Check that the backend is running on port 5000.';
  }
  return fallbackMessage;
};

/**
 * Retrieve tasks with optional title search and status filter.
 * @param {Object} params
 * @param {string} [params.search]
 * @param {string} [params.status]
 * @param {AbortSignal} [signal]
 */
export const getTasks = async (params = {}, signal) => {
  const response = await api.get('/tasks', { params, signal });
  return response.data;
};

/**
 * Retrieve a single task by ID.
 * @param {string} id
 * @param {AbortSignal} [signal]
 */
export const getTaskById = async (id, signal) => {
  const response = await api.get(`/tasks/${id}`, { signal });
  return response.data;
};

/**
 * Create a new task.
 * @param {Object} taskData
 */
export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

/**
 * Update an existing task by ID.
 * @param {string} id
 * @param {Object} taskData
 */
export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

/**
 * Delete a task by ID.
 * @param {string} id
 */
export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export default api;
