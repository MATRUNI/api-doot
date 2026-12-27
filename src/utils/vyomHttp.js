const APIDOOT_UA = `APIDoot/${import.meta.env.VITE_VERSION || '1.5'}`;
const NULL_BODY_STATUSES = new Set([101, 204, 205, 304]);

/**
 * Returns true when running inside Vyom with native zero-CORS HTTP available.
 */
export function hasVyomHttp() {
  return typeof window !== 'undefined' && typeof window.vyom?.http?.request === 'function';
}

/**
 * Merges APIDoot's default User-Agent header unless the caller already specified one.
 */
function withDefaultUserAgent(headers = {}) {
  const hasUA = Object.keys(headers).some((k) => k.toLowerCase() === 'user-agent');
  if (hasUA) return { ...headers };
  return { 'User-Agent': APIDOOT_UA, ...headers };
}

/**
 * Executes an HTTP request via Vyom's native C11 HTTP stack (`window.vyom.http.request`)
 * and returns a standard Fetch `Response` object plus native `durationMs`.
 */
export async function vyomFetch(url, options = {}) {
  if (!hasVyomHttp()) {
    throw new Error('Vyom native HTTP API is not available');
  }

  const method = (options.method || 'GET').toUpperCase();
  const headers = withDefaultUserAgent(options.headers || {});
  const payload = {
    url,
    method,
    headers,
    ...(options.body !== undefined && options.body !== null ? { body: String(options.body) } : {}),
    ...(options.timeoutMs ? { timeoutMs: options.timeoutMs } : {}),
  };

  const res = await window.vyom.http.request(payload);
  if (res?.error) {
    throw new Error(res.error);
  }
  if (!res || typeof res.status !== 'number' || res.status <= 0) {
    throw new Error('Native HTTP request failed without a valid status');
  }

  const isNullBody = method === 'HEAD' || NULL_BODY_STATUSES.has(res.status);
  const response = new Response(isNullBody ? null : (res.body ?? ''), {
    status: res.status,
    headers: res.headers || {},
  });

  Object.defineProperty(response, 'vyomDurationMs', {
    value: typeof res.durationMs === 'number' ? res.durationMs : undefined,
    enumerable: false,
  });

  return response;
}
