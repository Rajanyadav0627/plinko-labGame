/**
 * Integration tests for API endpoints
 * Tests the complete round flow
 */

import { generateCommitHex, generateCombinedSeed } from '../lib/crypto';
import { runEngine } from '../lib/engine';

describe('API Flow Integration', () => {
  const TEST_SERVER_SEED = 'test-server-seed-12345';
  const TEST_CLIENT_SEED = 'test-client-seed-67890';
  const TEST_NONCE = '42';
  const TEST_DROP_COLUMN = 6;

  test('commit-reveal protocol flow', () => {
    // Step 1: Generate commit
    const commitHex = generateCommitHex(TEST_SERVER_SEED, TEST_NONCE);
    expect(commitHex).toBeTruthy();
    expect(commitHex.length).toBe(64); // SHA-256 produces 64 hex chars

    // Step 2: Generate combined seed (after client provides seed)
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );
    expect(combinedSeed).toBeTruthy();
    expect(combinedSeed.length).toBe(64);

    // Step 3: Run engine with combined seed
    const result = runEngine(combinedSeed, TEST_DROP_COLUMN);
    expect(result.binIndex).toBeGreaterThanOrEqual(0);
    expect(result.binIndex).toBeLessThanOrEqual(12);
    expect(result.path).toHaveLength(12);
    expect(result.pegMapHash).toBeTruthy();

    // Step 4: Verify commit matches
    const verifyCommit = generateCommitHex(TEST_SERVER_SEED, TEST_NONCE);
    expect(verifyCommit).toBe(commitHex);
  });

  test('same inputs produce same outputs (determinism)', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );

    const result1 = runEngine(combinedSeed, TEST_DROP_COLUMN);
    const result2 = runEngine(combinedSeed, TEST_DROP_COLUMN);

    expect(result1.binIndex).toBe(result2.binIndex);
    expect(result1.pegMapHash).toBe(result2.pegMapHash);
    expect(result1.path).toEqual(result2.path);
  });

  test('different client seeds produce different outcomes', () => {
    const combinedSeed1 = generateCombinedSeed(
      TEST_SERVER_SEED,
      'client-seed-1',
      TEST_NONCE
    );

    const combinedSeed2 = generateCombinedSeed(
      TEST_SERVER_SEED,
      'client-seed-2',
      TEST_NONCE
    );

    const result1 = runEngine(combinedSeed1, TEST_DROP_COLUMN);
    const result2 = runEngine(combinedSeed2, TEST_DROP_COLUMN);

    // Different seeds should (very likely) produce different outcomes
    expect(combinedSeed1).not.toBe(combinedSeed2);
    // Results might be same by chance, but hashes should differ
    expect(result1.pegMapHash).not.toBe(result2.pegMapHash);
  });

  test('different drop columns can affect outcome', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );

    const result1 = runEngine(combinedSeed, 0);  // Left edge
    const result2 = runEngine(combinedSeed, 12); // Right edge

    // Same peg map but different paths due to drop column bias
    expect(result1.pegMapHash).toBe(result2.pegMapHash);
    // Paths should differ due to bias adjustment
    expect(result1.path[0].adjustedBias).not.toBe(result2.path[0].adjustedBias);
  });

  test('path decisions are valid', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );

    const result = runEngine(combinedSeed, TEST_DROP_COLUMN);

    result.path.forEach((decision, index) => {
      expect(decision.row).toBe(index);
      expect(decision.direction).toMatch(/^(LEFT|RIGHT)$/);
      expect(decision.leftBias).toBeGreaterThanOrEqual(0.4);
      expect(decision.leftBias).toBeLessThanOrEqual(0.6);
      expect(decision.adjustedBias).toBeGreaterThanOrEqual(0);
      expect(decision.adjustedBias).toBeLessThanOrEqual(1);
      expect(decision.rnd).toBeGreaterThanOrEqual(0);
      expect(decision.rnd).toBeLessThan(1);
      expect(decision.pos).toBeGreaterThanOrEqual(0);
      expect(decision.pos).toBeLessThanOrEqual(12);
    });
  });

  test('final position matches bin index', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );

    const result = runEngine(combinedSeed, TEST_DROP_COLUMN);
    const finalDecision = result.path[result.path.length - 1];

    expect(result.binIndex).toBe(finalDecision.pos);
  });

  test('peg map is consistent for same combined seed', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_SERVER_SEED,
      TEST_CLIENT_SEED,
      TEST_NONCE
    );

    const result1 = runEngine(combinedSeed, 0);
    const result2 = runEngine(combinedSeed, 6);
    const result3 = runEngine(combinedSeed, 12);

    // Same combined seed = same peg map
    expect(result1.pegMapHash).toBe(result2.pegMapHash);
    expect(result2.pegMapHash).toBe(result3.pegMapHash);
  });
});
