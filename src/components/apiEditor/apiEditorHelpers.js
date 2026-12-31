export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'ANY'];
export const METHOD_OPTIONS = METHODS.map((m) => ({ value: m, label: m }));
export const RESPONSE_TYPES = ['JSON', 'HTML', 'XML', 'TEXT'];
export const RESPONSE_TYPE_OPTIONS = RESPONSE_TYPES.map((t) => ({ value: t, label: t }));
export const STATUS_OPTIONS = ['published', 'pending', 'draft', 'rejected'];

export function safeStringify(val, fallback = '{}') {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'string') return val;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return fallback;
  }
}

export function createEmptyEndpoint(index = 1) {
  return {
    id: `endpoint-${index}`,
    method: 'GET',
    path: '/resource',
    description: '',
    defaultParamsText: '{}',
    queryParamsText: '[]',
    bodyText: '',
    responseText: '{\n  "ok": true\n}'
  };
}

export function mapEndpointToDraft(ep, idx) {
  return {
    id: ep.id || `endpoint-${idx + 1}`,
    method: (ep.method || 'GET').toUpperCase(),
    path: ep.path || '/',
    description: ep.description || '',
    defaultParamsText: safeStringify(ep.defaultParams, '{}'),
    queryParamsText: safeStringify(ep.queryParams, '[]'),
    bodyText: ep.body !== undefined ? safeStringify(ep.body, '') : '',
    responseText: safeStringify(ep.response, '{}')
  };
}

export function parseJsonField(text, label, fallback) {
  const trimmed = (text || '').trim();
  if (!trimmed) return fallback;
  try {
    return JSON.parse(trimmed);
  } catch (err) {
    throw new Error(`Invalid JSON in ${label}: ${err.message}`);
  }
}

export async function runEndpointTest(baseUrl, ep) {
  const base = (baseUrl || '').replace(/\/+$/, '');
  let path = ep.path || '/';
  if (!path.startsWith('/')) path = `/${path}`;

  try {
    const defParams = ep.defaultParamsText?.trim() ? JSON.parse(ep.defaultParamsText) : {};
    if (defParams && typeof defParams === 'object') {
      Object.entries(defParams).forEach(([k, v]) => {
        path = path.replace(new RegExp(`:${k}\\b`, 'g'), encodeURIComponent(String(v)));
      });
    }
  } catch {
    // ignore invalid defaultParams JSON during preview
  }

  let queryString = '';
  try {
    const qArr = ep.queryParamsText?.trim() ? JSON.parse(ep.queryParamsText) : [];
    if (Array.isArray(qArr)) {
      const sp = new URLSearchParams();
      qArr.forEach((q) => {
        const val = q?.defaultValue ?? q?.value;
        if (q?.name && val !== undefined && val !== '') sp.append(q.name, String(val));
      });
      const qs = sp.toString();
      if (qs) queryString = `?${qs}`;
    }
  } catch {
    // ignore invalid queryParams JSON during preview
  }

  const url = `${base}${path}${queryString}`;
  const method = ep.method === 'ANY' ? 'GET' : (ep.method || 'GET').toUpperCase();
  const t0 = performance.now();

  try {
    const opts = { method };
    if (!['GET', 'HEAD'].includes(method) && ep.bodyText?.trim()) {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = ep.bodyText;
    }
    const res = await fetch(url, opts);
    const ms = Math.round(performance.now() - t0);
    const rawText = await res.text();
    let formatted = rawText;
    let lang = 'text';
    try {
      formatted = JSON.stringify(JSON.parse(rawText), null, 2);
      lang = 'json';
    } catch {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('html')) lang = 'html';
      else if (ct.includes('xml')) lang = 'xml';
    }
    return { url, status: `${res.status} ${res.statusText}`.trim(), ok: res.ok, ms, body: formatted, lang };
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    return { url, status: 'NETWORK_ERROR', ok: false, ms, body: err.message || 'Request failed', lang: 'text' };
  }
}

function tryParseOrRaw(text, fallback) {
  const trimmed = (text || '').trim();
  if (!trimmed) return fallback;
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

export function buildEndpointDootJson(configForm, ep) {
  const epObj = {
    '!id': ep.id || 'endpoint-1',
    '!method': ep.method || 'GET',
    '!path': ep.path || '/'
  };
  if (ep.description?.trim()) epObj.description = ep.description.trim();

  const defaultParams = tryParseOrRaw(ep.defaultParamsText, {});
  if (defaultParams && (typeof defaultParams !== 'object' || Object.keys(defaultParams).length > 0)) {
    epObj.defaultParams = defaultParams;
  }

  const queryParams = tryParseOrRaw(ep.queryParamsText, []);
  if (Array.isArray(queryParams) ? queryParams.length > 0 : Boolean(queryParams)) {
    epObj.queryParams = queryParams;
  }

  if (ep.bodyText?.trim()) {
    epObj.body = tryParseOrRaw(ep.bodyText, {});
  }

  epObj.response = tryParseOrRaw(ep.responseText, {});

  return JSON.stringify(
    {
      '!dootfile': '1.0',
      '!title': configForm.title || 'Untitled API',
      '!baseUrl': configForm.baseUrl || '',
      '!endpoints': [epObj]
    },
    null,
    2
  );
}
