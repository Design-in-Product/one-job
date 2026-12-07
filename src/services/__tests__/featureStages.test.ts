import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { featureOn, setBetaOptIn, STAGES } from '../featureStages';
import { setPro } from '../entitlements';

beforeEach(() => { localStorage.clear(); });

describe('feature stages (Xian four-tier model, 2026-08-06)', () => {
  it('beta features are OFF for free devices — the wall holds even in dev', () => {
    // (tests run under DEV, where alpha is on by design — tier 4:
    // "testable locally on my browser". Alpha substitutes for the
    // opt-in toggle but NEVER for pro.)
    expect(featureOn('inchworm')).toBe(false);
  });
  it('pro in a dev/alpha session gets beta without the toggle (tier 4 ⊃ tier 3)', () => {
    setPro(true);
    expect(featureOn('inchworm')).toBe(true);
  });
  it('beta = pro + opt-in toggle', () => {
    setPro(true); setBetaOptIn(true);
    expect(featureOn('inchworm')).toBe(true);
    expect(featureOn('githubImport')).toBe(true);
  });
  it('opt-in without pro is not enough (the wall holds)', () => {
    setBetaOptIn(true);
    expect(featureOn('githubImport')).toBe(false);
  });
  it('registry names the two 08-06 demotions', () => {
    expect(STAGES.inchworm).toBe('beta');
    expect(STAGES.githubImport).toBe('beta');
  });
});

// 2026-12-06 brief (Piper Morgan: a trust tier gated every feature, and
// the call that advanced it was never reached, so every account stayed
// at stage one). The tests above all run under DEV, where alpha stands
// in for the beta toggle, so none of them shows the toggle doing
// anything. A store build is not DEV: there the toggle is the only way
// in, and these prove it opens and closes the gate.
describe('in a store build (not DEV)', () => {
  beforeEach(() => vi.stubEnv('DEV', false));
  afterEach(() => vi.unstubAllEnvs());

  it('a pro device gets beta only once the toggle is on', () => {
    setPro(true);
    expect(featureOn('inchworm')).toBe(false);
    setBetaOptIn(true);
    expect(featureOn('inchworm')).toBe(true);
    setBetaOptIn(false);
    expect(featureOn('inchworm')).toBe(false);
  });

  it('alpha (Todoist) stays off unless this device was given the alpha flag', () => {
    setPro(true); setBetaOptIn(true);
    expect(featureOn('todoist')).toBe(false);
    localStorage.setItem('oneJobAlpha', '1');
    expect(featureOn('todoist')).toBe(true);
  });
});
