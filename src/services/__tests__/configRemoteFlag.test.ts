// ?remote is a development switch (board item 51, xian 2026-12-08:
// "let's limit it"). On the live site it pointed the app at a server
// on the visitor's own machine, which isn't there, so the deck looked
// empty. Any spelling counted, even ?remote=off. It now works only on
// the dev server; a build with VITE_API_URL baked in is unaffected.

import { describe, it, expect, afterEach, vi } from 'vitest';

const modeAt = async (search: string, env: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v as string);
  window.history.replaceState(null, '', `/app/${search}`);
  vi.resetModules();
  return (await import('@/config')).storageMode;
};

afterEach(() => {
  vi.unstubAllEnvs();
  window.history.replaceState(null, '', '/');
});

describe('?remote outside the dev server', () => {
  it('is ignored in a store or web build', async () => {
    expect(await modeAt('?remote', { DEV: false, VITE_API_URL: '' })).toBe('local');
  });

  it('is ignored in any spelling', async () => {
    expect(await modeAt('?remote=off', { DEV: false, VITE_API_URL: '' })).toBe('local');
  });
});

describe('?remote on the dev server', () => {
  it('still switches to the server store', async () => {
    expect(await modeAt('?remote', { DEV: true, VITE_API_URL: '' })).toBe('remote');
  });

  it('is local without the flag', async () => {
    expect(await modeAt('', { DEV: true, VITE_API_URL: '' })).toBe('local');
  });
});

describe('a build with a server address baked in', () => {
  it('is remote whether or not it is the dev server', async () => {
    expect(await modeAt('', { DEV: false, VITE_API_URL: 'https://api.example.test' })).toBe('remote');
  });
});
