import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const http = axios.create({ baseURL: API_BASE_URL, timeout: 10000 });

// Turns any Axios failure into one predictable Error shape:
// { message, kind: 'network'|'timeout'|'database'|'server'|'notfound'|'client', status, fieldErrors }
function normalise(err) {
  const e = new Error('Something went wrong.');
  if (err.response) {
    const body = err.response.data && typeof err.response.data === 'object' ? err.response.data : {};
    e.status = err.response.status;
    e.message = body.message || `The server responded with status ${e.status}.`;
    e.fieldErrors = body.errors || null;
    e.kind = e.status === 503 ? 'database' : e.status === 404 ? 'notfound' : e.status >= 500 ? 'server' : 'client';
  } else if (err.code === 'ECONNABORTED') {
    e.kind = 'timeout';
    e.message = 'The server took too long to respond. Try again in a moment.';
  } else {
    e.kind = 'network';
    e.message = `Cannot reach the API at ${API_BASE_URL}. Start the backend (npm run dev in the backend folder).`;
  }
  return e;
}

async function call(promise) {
  try {
    const res = await promise;
    return res.data;
  } catch (err) {
    throw normalise(err);
  }
}

export const api = {
  baseUrl: API_BASE_URL,
  // Health returns the body even for 503 so the UI can show "MySQL disconnected".
  async health() {
    try {
      const res = await http.get('/health', { validateStatus: (s) => s === 200 || s === 503 });
      return res.data;
    } catch (err) {
      throw normalise(err);
    }
  },
  listStudents: (params) => call(http.get('/students', { params })),
  listAllStudents: () => call(http.get('/students', { params: { limit: 1000, sortBy: 'created_at', order: 'desc' } })),
  getStudent: (id) => call(http.get(`/students/${id}`)),
  createStudent: (body) => call(http.post('/students', body)),
  updateStudent: (id, body) => call(http.put(`/students/${id}`, body)),
  deleteStudent: (id) => call(http.delete(`/students/${id}`)),
};
