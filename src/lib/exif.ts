import { ExifData } from '../types';

export async function extractMetadata(file: File): Promise<ExifData> {
  const formData = new FormData();
  formData.append('image', file);

  const apiUrl = `${window.location.origin}/api/metadata`;
  console.log(`[Frontend] Fetching metadata from: ${apiUrl}`);

  const response = await fetch(apiUrl, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    const text = await response.text();
    console.error('[Frontend] API Error Response:', text.substring(0, 500));
    throw new Error(`Server returned error: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    console.error('[Frontend] Unexpected Response content type:', contentType);
    console.error('[Frontend] Response text (start):', text.substring(0, 500));
    
    // Check if it looks like the fallback HTML
    if (text.includes('<!doctype html>') || text.includes('<html')) {
        throw new Error('API request fell through to the frontend. This usually means the API route was not matched by the server.');
    }
    
    throw new Error('Server returned non-JSON response.');
  }

  return response.json();
}
