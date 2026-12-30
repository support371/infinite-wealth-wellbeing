import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
const onboarding = readFileSync(new URL('../src/auth/OnboardingPage.jsx', import.meta.url), 'utf8');

describe('Cloudflare Pages deployment hardening', () => {
  it('serves the same baseline security headers as the Vercel config', () => {
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('X-Frame-Options: DENY');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('Strict-Transport-Security:');
  });

  it('keeps onboarding behind the activation gate', () => {
    expect(onboarding).toContain('isWorkspaceActivationCleared');
    expect(onboarding).toContain('/auth/access-restricted');
  });
});
