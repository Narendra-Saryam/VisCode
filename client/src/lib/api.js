import axios from 'axios';

// Use Vite's env variable for the API URL, with a fallback for development
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function interpretProblem(input, exampleInput = null) {
  const response = await apiClient.post('/api/interpret', { input, exampleInput });
  return response.data;
}

export async function traceCode({ code, language = 'java', exampleInput = null }) {
  const response = await apiClient.post('/api/trace', { code, language, exampleInput });
  return response.data;
}

