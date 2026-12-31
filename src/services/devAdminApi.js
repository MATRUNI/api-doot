import { customFetch } from './customFetch';

const BASE = () => import.meta.env.VITE_BACKEND_URL;

async function parseJsonOrThrow(res, fallbackMsg) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || json.message || fallbackMsg || `Request failed (${res.status})`);
  }
  return json.data !== undefined ? json.data : json;
}

// --- User Role Upgrade ---
export async function becomeDeveloper(payload = {}) {
  const res = await customFetch(`${BASE()}/api/users/become-dev`, {
    method: 'POST',
    redirectOnAuthFail: true,
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res, 'Failed to upgrade to developer role');
}

// --- Developer Studio (/api/dev/apis) ---
export async function fetchDevApis(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  ).toString();
  const res = await customFetch(`${BASE()}/api/dev/apis${qs ? `?${qs}` : ''}`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load your APIs');
}

export async function fetchDevApiDetail(id) {
  const res = await customFetch(`${BASE()}/api/dev/apis/${id}`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load API details');
}

export async function createDevApi(payload) {
  const res = await customFetch(`${BASE()}/api/dev/apis`, {
    method: 'POST',
    redirectOnAuthFail: true,
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res, 'Failed to create API');
}

export async function updateDevApi(id, payload) {
  const res = await customFetch(`${BASE()}/api/dev/apis/${id}`, {
    method: 'PUT',
    redirectOnAuthFail: true,
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res, 'Failed to update API');
}

export async function deleteDevApi(id) {
  const res = await customFetch(`${BASE()}/api/dev/apis/${id}`, {
    method: 'DELETE',
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to delete API');
}

export async function importDootfileDev(dootfile, category = 'Developer') {
  const res = await customFetch(`${BASE()}/api/dev/apis/import-dootfile`, {
    method: 'POST',
    redirectOnAuthFail: true,
    body: JSON.stringify({ dootfile, category })
  });
  return parseJsonOrThrow(res, 'Failed to import dootfile');
}

// --- Admin Panel (/api/admin) ---
export async function fetchAdminStats() {
  const res = await customFetch(`${BASE()}/api/admin/stats`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load admin stats');
}

export async function fetchAdminApis(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  ).toString();
  const res = await customFetch(`${BASE()}/api/admin/apis${qs ? `?${qs}` : ''}`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load all APIs');
}

export async function fetchAdminApiDetail(id) {
  const res = await customFetch(`${BASE()}/api/admin/apis/${id}`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load API details');
}

export async function updateAdminApi(id, payload) {
  const res = await customFetch(`${BASE()}/api/admin/apis/${id}`, {
    method: 'PUT',
    redirectOnAuthFail: true,
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res, 'Failed to update API');
}

export async function updateAdminApiStatus(id, status) {
  const res = await customFetch(`${BASE()}/api/admin/apis/${id}/status`, {
    method: 'PATCH',
    redirectOnAuthFail: true,
    body: JSON.stringify({ status })
  });
  return parseJsonOrThrow(res, 'Failed to update API status');
}

export async function deleteAdminApi(id) {
  const res = await customFetch(`${BASE()}/api/admin/apis/${id}`, {
    method: 'DELETE',
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to delete API');
}

export async function fetchAdminUsers(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  ).toString();
  const res = await customFetch(`${BASE()}/api/admin/users${qs ? `?${qs}` : ''}`, {
    redirectOnAuthFail: true
  });
  return parseJsonOrThrow(res, 'Failed to load users');
}

export async function updateAdminUserRole(id, role) {
  const res = await customFetch(`${BASE()}/api/admin/users/${id}/role`, {
    method: 'PATCH',
    redirectOnAuthFail: true,
    body: JSON.stringify({ role })
  });
  return parseJsonOrThrow(res, 'Failed to update user role');
}

export async function updateAdminUserStatus(id, statusPayload) {
  const res = await customFetch(`${BASE()}/api/admin/users/${id}/status`, {
    method: 'PATCH',
    redirectOnAuthFail: true,
    body: JSON.stringify(statusPayload)
  });
  return parseJsonOrThrow(res, 'Failed to update user status');
}
