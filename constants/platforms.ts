export type Platform =
  | 'instagram'
  | 'linkedin'
  | 'medium'
  | 'x'
  | 'youtube'
  | 'github'
  | 'reddit'
  | 'substack'
  | 'other';

export interface PlatformInfo {
  id: Platform;
  label: string;
  color: string;
  emoji: string;
}

export const PLATFORMS: Record<Platform, PlatformInfo> = {
  instagram: { id: 'instagram', label: 'Instagram', color: '#E1306C', emoji: '📸' },
  linkedin: { id: 'linkedin', label: 'LinkedIn', color: '#0A66C2', emoji: '💼' },
  medium: { id: 'medium', label: 'Medium', color: '#00AB6C', emoji: '✍️' },
  x: { id: 'x', label: 'X / Twitter', color: '#1DA1F2', emoji: '🐦' },
  youtube: { id: 'youtube', label: 'YouTube', color: '#FF0000', emoji: '▶️' },
  github: { id: 'github', label: 'GitHub', color: '#6E40C9', emoji: '💻' },
  reddit: { id: 'reddit', label: 'Reddit', color: '#FF4500', emoji: '🤖' },
  substack: { id: 'substack', label: 'Substack', color: '#FF6719', emoji: '📰' },
  other: { id: 'other', label: 'Link', color: '#6B7280', emoji: '🔗' },
};

const PLATFORM_PATTERNS: Array<{ pattern: RegExp; platform: Platform }> = [
  { pattern: /instagram\.com/i, platform: 'instagram' },
  { pattern: /linkedin\.com/i, platform: 'linkedin' },
  { pattern: /medium\.com/i, platform: 'medium' },
  { pattern: /(x\.com|twitter\.com)/i, platform: 'x' },
  { pattern: /(youtube\.com|youtu\.be)/i, platform: 'youtube' },
  { pattern: /github\.com/i, platform: 'github' },
  { pattern: /reddit\.com/i, platform: 'reddit' },
  { pattern: /substack\.com/i, platform: 'substack' },
];

export function detectPlatform(url: string): Platform {
  for (const { pattern, platform } of PLATFORM_PATTERNS) {
    if (pattern.test(url)) return platform;
  }
  return 'other';
}

export function getPlatformInfo(platform: Platform): PlatformInfo {
  return PLATFORMS[platform] ?? PLATFORMS.other;
}
