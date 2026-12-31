import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const publicSite = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const storePage = readFileSync(new URL('../src/StorePage.jsx', import.meta.url), 'utf8');
const publicStyles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

const serviceVideos = [
  'wealth-empowerment',
  'investment-strategy',
  'asset-protection',
  'financial-education',
  'business-wealth',
  'community-prosperity',
  'spiritual-healing',
  'energy-wellness',
  'herbal-medicine',
  'sound-therapy',
  'emotional-wellness',
  'holistic-coaching',
];

describe('public service media and Leonard Store connection', () => {
  it('ships a proper local video for every wealth and wellbeing service', () => {
    for (const slug of serviceVideos) {
      expect(existsSync(new URL(`../media-src/videos/${slug}.mp4.b64`, import.meta.url))).toBe(true);
      expect(publicSite).toContain(`/media/videos/${slug}.mp4`);
    }
  });

  it('uses mobile-safe, accessible playback behavior', () => {
    expect(publicSite).toContain('playsInline');
    expect(publicSite).toContain('Tap for sound');
    expect(publicSite).not.toContain('Service film');
    expect(publicSite).toContain('IntersectionObserver');
    expect(publicStyles).toContain('prefers-reduced-motion: reduce');
  });

  it('connects the public store gateway to the verified Aether & Axis destination', () => {
    expect(storePage).toContain("https://muscular-aether-axis-core.base44.app/");
    expect(storePage).toContain('Aether &amp; Axis');
    expect(storePage).toContain('100 verified listings');
    expect(storePage).not.toContain('6a4b77b56397f06ba1da0abc');
    expect(publicSite).toContain('<Route path="/store"');
  });
});
