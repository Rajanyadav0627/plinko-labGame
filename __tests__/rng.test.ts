/**
 * Tests for xorshift32 PRNG
 * Validates against provided test vectors
 */

import { Xorshift32, createPRNG } from '../lib/rng';

describe('Xorshift32 PRNG', () => {
  const TEST_VECTORS = {
    combinedSeed: 'e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0',
    expectedFirst5: [
      0.1106166649,
      0.7625129214,
      0.0439292176,
      0.4578678815,
      0.3438999297,
    ],
  };

  test('generates correct first 5 random numbers from test vector', () => {
    const prng = createPRNG(TEST_VECTORS.combinedSeed);
    const generated = prng.nextN(5);
    
    // Compare with tolerance for floating point precision
    generated.forEach((value, index) => {
      expect(value).toBeCloseTo(TEST_VECTORS.expectedFirst5[index], 9);
    });
  });

  test('generates deterministic sequence', () => {
    const prng1 = createPRNG(TEST_VECTORS.combinedSeed);
    const prng2 = createPRNG(TEST_VECTORS.combinedSeed);
    
    const seq1 = prng1.nextN(20);
    const seq2 = prng2.nextN(20);
    
    expect(seq1).toEqual(seq2);
  });

  test('generates values in range [0, 1)', () => {
    const prng = createPRNG(TEST_VECTORS.combinedSeed);
    const values = prng.nextN(1000);
    
    values.forEach(value => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    });
  });

  test('different seeds produce different sequences', () => {
    const prng1 = createPRNG('aaaaaaaaaaaaaaaa');
    const prng2 = createPRNG('bbbbbbbbbbbbbbbb');
    
    const seq1 = prng1.nextN(10);
    const seq2 = prng2.nextN(10);
    
    expect(seq1).not.toEqual(seq2);
  });
});
