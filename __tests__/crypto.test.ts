/**
 * Tests for crypto utilities
 * Validates against provided test vectors
 */

import {
  sha256,
  generateCommitHex,
  generateCombinedSeed,
  verifyCommit,
} from '../lib/crypto';

describe('Crypto utilities', () => {
  const TEST_VECTORS = {
    serverSeed: 'b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc',
    nonce: '42',
    clientSeed: 'candidate-hello',
    expectedCommitHex: 'bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cff061451a6b34',
    expectedCombinedSeed: 'e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0',
  };

  test('generateCommitHex matches test vector', () => {
    const commitHex = generateCommitHex(
      TEST_VECTORS.serverSeed,
      TEST_VECTORS.nonce
    );
    expect(commitHex).toBe(TEST_VECTORS.expectedCommitHex);
  });

  test('generateCombinedSeed matches test vector', () => {
    const combinedSeed = generateCombinedSeed(
      TEST_VECTORS.serverSeed,
      TEST_VECTORS.clientSeed,
      TEST_VECTORS.nonce
    );
    expect(combinedSeed).toBe(TEST_VECTORS.expectedCombinedSeed);
  });

  test('verifyCommit returns true for valid commit', () => {
    const isValid = verifyCommit(
      TEST_VECTORS.expectedCommitHex,
      TEST_VECTORS.serverSeed,
      TEST_VECTORS.nonce
    );
    expect(isValid).toBe(true);
  });

  test('verifyCommit returns false for invalid commit', () => {
    const isValid = verifyCommit(
      'invalid_commit_hex',
      TEST_VECTORS.serverSeed,
      TEST_VECTORS.nonce
    );
    expect(isValid).toBe(false);
  });
});
