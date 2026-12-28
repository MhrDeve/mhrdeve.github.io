import type { SiteContent } from '../types/content';

const DRAFT_KEY = 'mhrdeve.studio.draft.v1';

export const fallbackContent: SiteContent = {
  brand: 'MhrDeve',
  tagline: 'Vibe coder turning curious ideas into playable things.',
  email: 'hello@mhrdeve.example',
  emailIsPlaceholder: true,
  showEditButton: false,
  socials: [
    { id: 'github', label: 'GitHub', handle: '@MhrDeve', url: 'https://github.com/MhrDeve' },
    { id: 'x', label: 'X', handle: '@your-handle', url: 'https://x.com/' },
  ],
  projects: [
    {
      id: 'randlo',
      title: 'Randlo',
      year: '2026',
      summary:
        'Free anonymous 1-on-1 video and text chat in your browser. Zero accounts, zero tracking cookies, and zero server chat logs.',
      notes:
        'Connects directly over encrypted WebRTC peer-to-peer with Cloudflare Realtime TURN fallback and lightweight Worker signaling. Adds interest matching, P2P file drops, incoming photo blur, local-only chat history with .txt export, and installable PWA support.',
      tags: ['WebRTC P2P', 'Cloudflare Workers', 'PWA', 'Zero accounts'],
      liveUrl: 'https://randlo.pages.dev/',
      liveLabel: 'Open Randlo',
      sourceUrl: 'https://randlo.pages.dev/about',
      sourceLabel: 'How it works',
      accent: 'cobalt',
      image: '/uploads/randlo-og.jpg',
    },
  ],
  upcoming: [
    { id: 'next-02', label: 'Next build', status: 'In progress' },
    { id: 'next-03', label: 'Open slot', status: 'Coming later' },
  ],
};

export async function loadInitialContent(): Promise<{ content: SiteContent; hasLocalDraft: boolean }> {
  let remote = fallbackContent;

  try {
    const res = await fetch('/content.json', { cache: 'no-store' });
    if (res.ok) {
      remote = (await res.json()) as SiteContent;
    }
  } catch {
    // Offline or missing file falls back cleanly to bundled defaults.
  }

  try {
    const saved = window.localStorage.getItem(DRAFT_KEY);
    if (saved) {
      return { content: JSON.parse(saved) as SiteContent, hasLocalDraft: true };
    }
  } catch {
    // Ignore malformed local drafts.
  }

  return { content: remote, hasLocalDraft: false };
}

export function saveLocalDraft(content: SiteContent): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
  } catch {
    // Storage quota exceeded (e.g. huge screenshot) — still stays in memory.
  }
}

export function clearLocalDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function downloadContentJson(content: SiteContent): void {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'content.json';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Downscales uploaded screenshots in-browser so they fit cleanly in content.json / localStorage.
 */
export function readImageAsDataUrl(file: File, maxWidth = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
