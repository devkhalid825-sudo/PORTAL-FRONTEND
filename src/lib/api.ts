import type { AnalyticsData, Complaint, HealthData, PredictionResult } from '../types';

const DEFAULT_PROD_API = 'https://portal-backend-ik0j.onrender.com';
const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? DEFAULT_PROD_API : '')
).replace(/\/+$/, '');
const ADMIN_TOKEN_KEY = 'pcp_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null) {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getStoredAdminToken();
  const res = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
    ...options,
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`API returned unexpected response (${res.status}). Check VITE_API_URL.`);
  }
  const data = await res.json().catch(() => {
    throw new Error('Invalid JSON response from API.');
  });
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  adminLogin: (username: string, password: string) =>
    request<{ ok: boolean; token: string; user: { username: string; role: string } }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }
    ),

  verifyAdmin: () =>
    request<{ ok: boolean; user: { username: string; role: string } }>('/api/auth/me'),

  getHealth: () => request<HealthData>('/api/health'),

  getAnalytics: () => request<AnalyticsData>('/api/analytics'),

  getComplaints: (params?: {
    province?: string;
    category?: string;
    status?: string;
    urgency?: string;
    search?: string;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== 'All') qs.set(k, String(v));
      });
    }
    const query = qs.toString();
    return request<{ ok: boolean; mode: string; total: number; complaints: Complaint[] }>(
      `/api/complaints${query ? `?${query}` : ''}`
    );
  },

  getComplaintById: (id: string) =>
    request<{ ok: boolean; complaint: Complaint; analysis: PredictionResult }>(
      `/api/complaints/${encodeURIComponent(id.trim())}`
    ),

  createComplaint: (payload: {
    citizenName: string;
    cnic?: string;
    phone?: string;
    email?: string;
    province: string;
    city: string;
    category?: string;
    department?: string;
    urgency?: string;
    title: string;
    description: string;
  }) =>
    request<{ ok: boolean; mode: string; complaint: Complaint; analysis: PredictionResult }>(
      '/api/complaints',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateComplaint: (
    id: string,
    payload: {
      status?: string;
      officerRemarks?: string;
      urgency?: string;
      department?: string;
      resolutionDays?: number;
      satisfactionRating?: number;
    }
  ) =>
    request<{ ok: boolean; mode: string; complaint: Complaint }>(
      `/api/complaints/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  deleteComplaint: (id: string) =>
    request<{ ok: boolean; deleted: string }>(`/api/complaints/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  predict: (payload: {
    title: string;
    description: string;
    province?: string;
    category?: string | null;
    department?: string | null;
    urgency?: string | null;
  }) =>
    request<PredictionResult>('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  seedDatabase: (reset = false) =>
    request<{ ok: boolean; mode: string; seeded: number; totalCount: number; message: string }>(
      '/api/seed',
      {
        method: 'POST',
        body: JSON.stringify({ reset }),
      }
    ),
};

export function exportComplaintsCSV(complaints: Complaint[]) {
  const headers = [
    'trackingId',
    'citizenName',
    'province',
    'city',
    'category',
    'department',
    'urgency',
    'status',
    'sentimentScore',
    'predictedDays',
    'predictedResolutionProb',
    'resolutionDays',
    'satisfactionRating',
    'aiConfidence',
    'createdAt',
    'title',
    'description',
  ];
  const escape = (val: unknown) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const rows = [
    headers.join(','),
    ...complaints.map((c) => headers.map((h) => escape(c[h as keyof Complaint])).join(',')),
  ];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pakistan_citizen_portal_dataset_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportComplaintsJSON(complaints: Complaint[]) {
  const blob = new Blob([JSON.stringify(complaints, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pakistan_citizen_portal_dataset_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
