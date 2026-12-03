const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'glownest_admin_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detailMsg =
      Array.isArray(data?.details) && data.details.length > 0
        ? data.details.map((d) => d.message).join(' ')
        : '';
    throw new Error(detailMsg || data?.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function fetchPublishedArticles({
  q = '',
  category = 'all',
  sort = 'newest',
  page = 1,
  limit = 12,
} = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category && category !== 'all') params.set('category', category);
  if (sort) params.set('sort', sort);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return request(`/articles?${params.toString()}`);
}

export async function fetchPublishedArticleBySlug(slug) {
  return request(`/articles/${encodeURIComponent(slug)}`);
}

export async function fetchPublicCategories() {
  return request('/categories');
}

export async function submitContactForm(payload) {
  return request('/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function subscribeToNewsletter({ email, consent }) {
  return request('/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email, consent }),
  });
}

export async function loginAdminApi(credentials) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
  if (data.token) {
    setStoredToken(data.token);
  }
  return data;
}

export async function logoutAdminApi() {
  try {
    if (getStoredToken()) {
      await request('/auth/logout', { method: 'POST' });
    }
  } finally {
    setStoredToken('');
  }
}

export async function getCurrentAdminApi() {
  return request('/auth/me');
}

export async function fetchAdminStats() {
  return request('/admin/stats');
}

export async function fetchAdminArticles({
  q = '',
  category = 'all',
  status = '',
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category && category !== 'all') params.set('category', category);
  if (status) params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return request(`/admin/articles?${params.toString()}`);
}

export async function createAdminArticle(payload) {
  return request('/admin/articles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminArticle(id, payload) {
  return request(`/admin/articles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminArticleStatus(id, status) {
  return request(`/admin/articles/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminArticle(id) {
  return request(`/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminCategories() {
  return request('/admin/categories');
}

export async function createAdminCategory(payload) {
  return request('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(id, payload) {
  return request(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(id) {
  return request(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getContactMessages({
  q = '',
  status = '',
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status) params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return request(`/contact?${params.toString()}`);
}

export const fetchContactMessages = getContactMessages;

export async function updateContactStatus(id, status) {
  return request(`/contact/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteContactMessageApi(id) {
  return request(`/contact/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getNewsletterSubscribers({
  q = '',
  status = '',
  page = 1,
  limit = 15,
} = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status) params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return request(`/newsletter/subscribers?${params.toString()}`);
}

export const fetchSubscribers = getNewsletterSubscribers;

export async function updateSubscriberStatusApi(id, status) {
  return request(`/newsletter/subscribers/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function downloadSubscribersCsv() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE}/newsletter/subscribers/export`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error(`Export failed (${response.status})`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'glownest-subscribers.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
