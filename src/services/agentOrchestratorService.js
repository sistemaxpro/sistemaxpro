const API_BASE_URL = import.meta.env?.VITE_AGENT_API_BASE_URL || '/api';

const buildUrl = (path) => {
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${base}${suffix}`;
};

const safeFetch = async (path, options = {}) => {
  const url = buildUrl(path);
  let response;
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (error) {
    throw new Error('No se pudo contactar al backend de agentes.');
  }

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;

  const contentLength = response.headers.get('content-length');
  if (contentLength === '0') {
    return null;
  }

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const agentOrchestratorService = {
  async listJobs() {
    const data = await safeFetch('/agent-jobs', { method: 'GET' });
    return data?.jobs ?? [];
  },

  async createJob(payload) {
    const data = await safeFetch('/agent-tasks', {
      method: 'POST',
      body: JSON.stringify(payload ?? {}),
    });
    return data;
  },
};

export default agentOrchestratorService;
