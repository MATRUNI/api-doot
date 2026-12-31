import refreshSession from "../utils/refreshSession";

export async function customFetch(url, options = {}) {
    const { _retry, redirectOnAuthFail, ...restOptions } = options;

    const fetchOptions = {
        ...restOptions,
        credentials: 'include',
        cache: 'no-store',
        headers: {
            'Content-Type': 'application/json',
            ...restOptions.headers,
            'x-api-key': import.meta.env.VITE_BACKEND_KEY
        }
    };

    let response = await fetch(url, fetchOptions);
    if (response.status === 401 && !_retry) {
        const refreshed = await refreshSession();
        if (refreshed) {
            return fetch(url, fetchOptions);
        }

        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:expired', {
                detail: { redirect: Boolean(redirectOnAuthFail) }
            }));
        }

        throw new Error("SESSION_EXPIRED PLEASE LOGIN");
    }

    return response;
}