import apiClient from '../api/client';

/**
 * Resolves a media file path (such as exercise GIFs or user avatars) to a full URL.
 * Handles both external URLs (http/https) and relative backend paths (/uploads/...).
 */
export function getMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }

  const base = apiClient.defaults.baseURL?.replace(/\/api\/?$/, '') || 'http://10.0.2.2:80';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
