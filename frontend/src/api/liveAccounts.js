import { request } from './liveApi';

export function currentAccount(signal) {
  return request('/api/auth/me', { signal });
}

export function registerAccount(body) {
  return request('/api/auth/register', { body });
}

export async function loginAccount(email, password) {
  await request('/api/auth/login', { body: new URLSearchParams({ email, password }) });
  return currentAccount();
}

export function logoutAccount() {
  return request('/api/auth/logout', { method: 'POST' });
}

export function listAccounts(signal) {
  return request('/api/admin/users', { signal });
}

export function changeAccountRole(id, role) {
  return request(`/api/admin/users/${encodeURIComponent(id)}/role`, { method: 'PATCH', body: { role } });
}
