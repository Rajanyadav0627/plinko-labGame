/**
 * Cryptographic utilities for provably-fair Plinko
 * Uses SHA-256 for commit-reveal protocol
 */

import crypto from 'crypto';

/**
 * Generate SHA-256 hash of input string
 */
export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

/**
 * Generate commit hash from serverSeed and nonce
 * commitHex = SHA256(serverSeed + ":" + nonce)
 */
export function generateCommitHex(serverSeed: string, nonce: string): string {
  return sha256(`${serverSeed}:${nonce}`);
}

/**
 * Generate combined seed from serverSeed, clientSeed, and nonce
 * combinedSeed = SHA256(serverSeed + ":" + clientSeed + ":" + nonce)
 */
export function generateCombinedSeed(
  serverSeed: string,
  clientSeed: string,
  nonce: string
): string {
  return sha256(`${serverSeed}:${clientSeed}:${nonce}`);
}

/**
 * Verify that commitHex matches serverSeed and nonce
 */
export function verifyCommit(
  commitHex: string,
  serverSeed: string,
  nonce: string
): boolean {
  return commitHex === generateCommitHex(serverSeed, nonce);
}

/**
 * Generate a random hex string of specified byte length
 */
export function generateRandomHex(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}
