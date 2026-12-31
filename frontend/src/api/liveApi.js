export class ApiError extends Error {
  constructor(status) {
    super(`API request failed (${status})`);
    this.status = status;
  }
}

export const sessionExpired = 'opencampus:session-expired';

export async function request(url, { signal, body, method = body === undefined ? 'GET' : 'POST' } = {}) {
  const multipart = body instanceof FormData;
  const formEncoded = body instanceof URLSearchParams;
  const headers = { Accept: 'application/json' };
  if (body !== undefined && !multipart && !formEncoded) headers['Content-Type'] = 'application/json';
  if (!['GET', 'HEAD'].includes(method)) {
    const csrf = await request('/api/auth/csrf', { signal });
    headers[csrf.headerName] = csrf.token;
  }
  const response = await fetch(url, {
    signal,
    method,
    headers,
    body: multipart || formEncoded ? body : JSON.stringify(body),
  });
  if (response.status === 401 && !url.startsWith('/api/auth/')) {
    window.dispatchEvent(new Event(sessionExpired));
  }
  if (!response.ok) throw new ApiError(response.status);
  return response.status === 204 ? null : response.json();
}
