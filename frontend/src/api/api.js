import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function fetchClients() {
  return api.get('/clients').then((res) => res.data);
}

export async function createClient(data) {
  return api.post('/clients', data).then((res) => res.data);
}

export async function updateClient(id, data) {
  return api.put(`/clients/${id}`, data).then((res) => res.data);
}

export async function deleteClient(id) {
  return api.delete(`/clients/${id}`).then((res) => res.data);
}

export async function fetchProjects() {
  return api.get('/projects').then((res) => res.data);
}

export async function fetchProject(id) {
  return api.get(`/projects/${id}`).then((res) => res.data);
}

export async function createProject(data) {
  return api.post('/projects', data).then((res) => res.data);
}

export async function updateProject(id, data) {
  return api.put(`/projects/${id}`, data).then((res) => res.data);
}

export async function fetchProjectFiles(projectId) {
  return api.get(`/files`, { params: { projectId } }).then((res) => res.data);
}

export async function uploadProjectFile(projectId, file) {
  const formData = new FormData();
  formData.append('projectId', projectId);
  formData.append('file', file);
  return api.post('/files', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }).then((res) => res.data);
}

export async function deleteProject(id) {
  return api.delete(`/projects/${id}`).then((res) => res.data);
}

export async function fetchTasks() {
  return api.get('/tasks').then((res) => res.data);
}

export async function fetchInvoices() {
  return api.get('/invoices').then((res) => res.data);
}

export async function createInvoice(data) {
  return api.post('/invoices', data).then((res) => res.data);
}

export async function updateInvoice(id, data) {
  return api.put(`/invoices/${id}`, data).then((res) => res.data);
}

export async function fetchMessages(projectId) {
  return api.get(`/messages/${projectId}`).then((res) => res.data);
}

export async function postMessage(data) {
  return api.post('/messages', data).then((res) => res.data);
}

export async function generateProposal(data) {
  return api.post('/ai/generate-proposal', data).then((res) => res.data);
}

export async function createTask(data) {
  return api.post('/tasks', data).then((res) => res.data);
}

export async function updateTask(id, data) {
  return api.put(`/tasks/${id}`, data).then((res) => res.data);
}

export async function deleteTask(id) {
  return api.delete(`/tasks/${id}`).then((res) => res.data);
}

export async function loginUser(email, password) {
  return api.post('/auth/login', { email, password }).then((res) => res.data);
}

export async function registerUser(name, email, password, role) {
  return api.post('/auth/register', { name, email, password, role }).then((res) => res.data);
}

export async function getMe() {
  return api.get('/auth/me').then((res) => res.data);
}

export default api;

