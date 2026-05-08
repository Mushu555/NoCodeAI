const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
const API_KEY  = process.env.NEXT_PUBLIC_API_KEY  || '';

export { API_BASE };

export default function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  if (API_KEY) headers['Authorization'] = `Bearer ${API_KEY}`;
  return fetch(url, { ...init, headers });
}
