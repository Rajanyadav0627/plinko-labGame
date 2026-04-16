/**
 * Tests for payout multipliers
 */

import { getPayoutMultiplier, calculatePayout, PAYOUT_MULTIPLIERS } from '../lib/payout';

describe('Payout System', () => {
  test('payout multipliers are symmetric', () => {
    // Check that multipliers are symmetric around center (bin 6)
    expect(PAYOUT_MULTIPLIERS[0]).toBe(PAYOUT_MULTIPLIERS[12]); // Edges
    expect(PAYOUT_MULTIPLIERS[1]).toBe(PAYOUT_MULTIPLIERS[11]);
    expect(PAYOUT_MULTIPLIERS[2]).toBe(PAYOUT_MULTIPLIERS[10]);
    expect(PAYOUT_MULTIPLIERS[3]).toBe(PAYOUT_MULTIPLIERS[9]);
    expect(PAYOUT_MULTIPLIERS[4]).toBe(PAYOUT_MULTIPLIERS[8]);
    expect(PAYOUT_MULTIPLIERS[5]).toBe(PAYOUT_MULTIPLIERS[7]);
  });

  test('center bin has lowest multiplier', () => {
    const centerMultiplier = PAYOUT_MULTIPLIERS[6];
    
    // All other bins should have higher or equal multiplier
    for (let bin = 0; bin <= 12; bin++) {
      if (bin !== 6) {
        expect(PAYOUT_MULTIPLIERS[bin]).toBeGreaterThanOrEqual(centerMultiplier);
      }
    }
  });

  test('edge bins have highest multiplier', () => {
    const edgeMultiplier = PAYOUT_MULTIPLIERS[0];
    
    // All other bins should have lower or equal multiplier
    for (let bin = 0; bin <= 12; bin++) {
      expect(PAYOUT_MULTIPLIERS[bin]).toBeLessThanOrEqual(edgeMultiplier);
    }
    
    expect(PAYOUT_MULTIPLIERS[0]).toBe(PAYOUT_MULTIPLIERS[12]);
  });

  test('getPayoutMultiplier returns correct values', () => {
    expect(getPayoutMultiplier(0)).toBe(16.0);
    expect(getPayoutMultiplier(6)).toBe(0.5);
    expect(getPayoutMultiplier(12)).toBe(16.0);
  });

  test('getPayoutMultiplier throws for invalid bin', () => {
    expect(() => getPayoutMultiplier(-1)).toThrow();
    expect(() => getPayoutMultiplier(13)).toThrow();
  });

  test('calculatePayout returns correct amount', () => {
    expect(calculatePayout(100, 0)).toBe(1600); // 100 * 16.0
    expect(calculatePayout(100, 6)).toBe(50);   // 100 * 0.5
    expect(calculatePayout(100, 12)).toBe(1600); // 100 * 16.0
  });

  test('calculatePayout floors the result', () => {
    // Test with multiplier that would create decimal
    expect(calculatePayout(33, 1)).toBe(297); // 33 * 9.0 = 297
    expect(calculatePayout(33, 3)).toBe(46);  // 33 * 1.4 = 46.2 -> 46
  });

  test('all bins have valid multipliers', () => {
    for (let bin = 0; bin <= 12; bin++) {
      const multiplier = PAYOUT_MULTIPLIERS[bin];
      expect(multiplier).toBeGreaterThan(0);
      expect(multiplier).toBeLessThanOrEqual(16);
      expect(typeof multiplier).toBe('number');
    }
  });
});
