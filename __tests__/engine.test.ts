/**
 * Tests for deterministic Plinko engine
 * Validates reproducibility and test vectors
 */

import { runEngine, generatePegMap, calculatePegMapHash } from '../lib/engine';
import { createPRNG } from '../lib/rng';

describe('Plinko Engine', () => {
  const TEST_VECTORS = {
    combinedSeed: 'e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0',
    dropColumn: 6,
    expectedBinIndex: 6,
    expectedPegMapRow0: [0.422123],
    expectedPegMapRow1: [0.552503, 0.408786],
    expectedPegMapRow2: [0.491574, 0.468780, 0.436540],
  };

  test('generates correct peg map from test vector', () => {
    const prng = createPRNG(TEST_VECTORS.combinedSeed);
    const pegMap = generatePegMap(prng);
    
    // Check first few rows match test vectors
    expect(pegMap[0]).toHaveLength(1);
    expect(pegMap[0][0]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow0[0], 6);
    
    expect(pegMap[1]).toHaveLength(2);
    expect(pegMap[1][0]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow1[0], 6);
    expect(pegMap[1][1]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow1[1], 6);
    
    expect(pegMap[2]).toHaveLength(3);
    expect(pegMap[2][0]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow2[0], 6);
    expect(pegMap[2][1]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow2[1], 6);
    expect(pegMap[2][2]).toBeCloseTo(TEST_VECTORS.expectedPegMapRow2[2], 6);
  });

  test('produces correct bin index for center drop (test vector)', () => {
    const result = runEngine(
      TEST_VECTORS.combinedSeed,
      TEST_VECTORS.dropColumn
    );
    
    expect(result.binIndex).toBe(TEST_VECTORS.expectedBinIndex);
  });

  test('engine is deterministic - same inputs produce same outputs', () => {
    const result1 = runEngine(TEST_VECTORS.combinedSeed, TEST_VECTORS.dropColumn);
    const result2 = runEngine(TEST_VECTORS.combinedSeed, TEST_VECTORS.dropColumn);
    
    expect(result1.binIndex).toBe(result2.binIndex);
    expect(result1.pegMapHash).toBe(result2.pegMapHash);
    expect(result1.path).toEqual(result2.path);
  });

  test('pegMapHash is stable for same peg map', () => {
    const prng1 = createPRNG(TEST_VECTORS.combinedSeed);
    const pegMap1 = generatePegMap(prng1);
    const hash1 = calculatePegMapHash(pegMap1);
    
    const prng2 = createPRNG(TEST_VECTORS.combinedSeed);
    const pegMap2 = generatePegMap(prng2);
    const hash2 = calculatePegMapHash(pegMap2);
    
    expect(hash1).toBe(hash2);
  });

  test('path has correct number of decisions', () => {
    const result = runEngine(TEST_VECTORS.combinedSeed, TEST_VECTORS.dropColumn);
    expect(result.path).toHaveLength(12); // 12 rows
  });

  test('binIndex is within valid range', () => {
    const result = runEngine(TEST_VECTORS.combinedSeed, TEST_VECTORS.dropColumn);
    expect(result.binIndex).toBeGreaterThanOrEqual(0);
    expect(result.binIndex).toBeLessThanOrEqual(12);
  });

  test('different drop columns can produce different outcomes', () => {
    const result1 = runEngine(TEST_VECTORS.combinedSeed, 0);
    const result2 = runEngine(TEST_VECTORS.combinedSeed, 12);
    
    // They might be different (not guaranteed, but likely)
    // At minimum, the adjusted bias should be different
    expect(result1.path[0].adjustedBias).not.toBe(result2.path[0].adjustedBias);
  });

  test('throws error for invalid drop column', () => {
    expect(() => runEngine(TEST_VECTORS.combinedSeed, -1)).toThrow();
    expect(() => runEngine(TEST_VECTORS.combinedSeed, 13)).toThrow();
  });
});
