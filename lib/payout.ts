/**
 * Payout multipliers for Plinko bins
 * Symmetric paytable with higher multipliers at edges
 */

export const PAYOUT_MULTIPLIERS: Record<number, number> = {
  0: 16.0,   // Far left edge
  1: 9.0,
  2: 2.0,
  3: 1.4,
  4: 1.1,
  5: 1.0,
  6: 0.5,    // Center
  7: 1.0,
  8: 1.1,
  9: 1.4,
  10: 2.0,
  11: 9.0,
  12: 16.0,  // Far right edge
};

/**
 * Get payout multiplier for a bin index
 */
export function getPayoutMultiplier(binIndex: number): number {
  if (binIndex < 0 || binIndex > 12) {
    throw new Error(`Invalid bin index: ${binIndex}. Must be 0-12.`);
  }
  return PAYOUT_MULTIPLIERS[binIndex];
}

/**
 * Calculate payout amount
 */
export function calculatePayout(betCents: number, binIndex: number): number {
  const multiplier = getPayoutMultiplier(binIndex);
  return Math.floor(betCents * multiplier);
}
