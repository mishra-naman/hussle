import { detectPlatform, type Platform } from '@/constants/platforms';

export interface PostMetadata {
  title: string;
  description: string;
  image_url: string | null;
  author: string | null;
  platform: Platform;
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export async function fetchMetadata(url: string, edgeFunctionUrl: string): Promise<PostMetadata> {
  const response = await fetch(edgeFunctionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch metadata');
  }

  const data = await response.json();
  return {
    title: data.title ?? new URL(url).hostname,
    description: data.description ?? '',
    image_url: data.image_url ?? null,
    author: data.author ?? null,
    platform: detectPlatform(url),
  };
}
