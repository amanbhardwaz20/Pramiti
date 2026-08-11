import { supabase } from '../config/supabaseClient';
import { logout } from '../context/AuthContext';

/**
 * Production-grade API fetch wrapper with automatic Bearer token injection,
 * 401 Unauthorized interception, silent token rotation, and clean forced logout fallback.
 */
export async function apiFetch(url, options = {}) {
  // 1. Retrieve current session access token
  let { data: { session } } = await supabase.auth.getSession();
  let token = session?.access_token;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = {
    ...options,
    headers
  };

  try {
    let response = await fetch(url, fetchOptions);

    // 2. Intercept 401 Unauthorized / Token Expired
    if (response.status === 401) {
      console.warn('[API Interceptor] 401 Unauthorized response detected. Attempting background token rotation...');

      // Attempt silent background token refresh
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();

      if (refreshError || !refreshData?.session) {
        console.warn('[API Interceptor] Token refresh failed (refresh token expired after 30 days or revoked). Forcing clean logout...');
        await logout();
        throw new Error('Session expired. Please log in again.');
      }

      // Retry request with newly rotated access token
      const newToken = refreshData.session.access_token;
      fetchOptions.headers['Authorization'] = `Bearer ${newToken}`;
      console.warn('[API Interceptor] Access token rotated successfully. Retrying request...');
      response = await fetch(url, fetchOptions);

      // If retried request still returns 401, perform hard logout
      if (response.status === 401) {
        console.warn('[API Interceptor] Retried request returned 401. Performing clean logout...');
        await logout();
        throw new Error('Session unauthorized.');
      }
    }

    return response;
  } catch (err) {
    if (err.message?.includes('Session expired') || err.message?.includes('Session unauthorized')) {
      throw err;
    }
    console.warn('[API Interceptor] Request exception:', err.message);
    throw err;
  }
}

export default apiFetch;
