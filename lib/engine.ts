/**
 * Deterministic Plinko engine
 * 100% reproducible outcomes based on combinedSeed
 */

import { createPRNG, Xorshift32 } from './rng';
import { sha256 } from './crypto';

export interface PegMap {
  [row: number]: number[]; // row -> array of leftBias values
}

export interface PathDecision {
  row: number;
  pegIndex: number;
  leftBias: number;
  adjustedBias: number;
  rnd: number;
  direction: 'LEFT' | 'RIGHT';
  pos: number; // position after this decision
}

export interface EngineResult {
  pegMap: PegMap;
  pegMapHash: string;
  path: PathDecision[];
  binIndex: number;
}

const ROWS = 12;

/**
 * Generate peg map with leftBias values for each peg
 * Each peg has leftBias ∈ [0.4, 0.6]
 * Formula: leftBias = 0.5 + (rand() - 0.5) * 0.2
 */
export function generatePegMap(prng: Xorshift32): PegMap {
  const pegMap: PegMap = {};
  
  for (let row = 0; row < ROWS; row++) {
    const pegsInRow = row + 1;
    pegMap[row] = [];
    
    for (let peg = 0; peg < pegsInRow; peg++) {
      const rand = prng.next();
      const leftBias = 0.5 + (rand - 0.5) * 0.2;
      // Round to 6 decimals for stable hashing
      pegMap[row].push(Math.round(leftBias * 1000000) / 1000000);
    }
  }
  
  return pegMap;
}

/**
 * Calculate pegMapHash for verification
 */
export function calculatePegMapHash(pegMap: PegMap): string {
  return sha256(JSON.stringify(pegMap));
}

/**
 * Simulate ball drop through peg map
 * Returns deterministic path and final bin index
 */
export function simulateDrop(
  pegMap: PegMap,
  dropColumn: number,
  prng: Xorshift32
): { path: PathDecision[]; binIndex: number } {
  const path: PathDecision[] = [];
  let pos = 0; // Number of RIGHT moves so far
  
  // Calculate drop column adjustment
  const adj = (dropColumn - Math.floor(ROWS / 2)) * 0.01;
  
  for (let row = 0; row < ROWS; row++) {
    // Use peg at index min(pos, row)
    const pegIndex = Math.min(pos, row);
    const leftBias = pegMap[row][pegIndex];
    
    // Apply drop column adjustment
    const adjustedBias = Math.max(0, Math.min(1, leftBias + adj));
    
    // Make decision
    const rnd = prng.next();
    const direction = rnd < adjustedBias ? 'LEFT' : 'RIGHT';
    
    if (direction === 'RIGHT') {
      pos += 1;
    }
    
    path.push({
      row,
      pegIndex,
      leftBias,
      adjustedBias,
      rnd,
      direction,
      pos,
    });
  }
  
  return { path, binIndex: pos };
}

/**
 * Run complete deterministic engine
 * This is the main function that generates reproducible outcomes
 */
export function runEngine(
  combinedSeed: string,
  dropColumn: number
): EngineResult {
  // Validate inputs
  if (dropColumn < 0 || dropColumn > 12) {
    throw new Error(`Invalid dropColumn: ${dropColumn}. Must be 0-12.`);
  }
  
  // Create PRNG from combinedSeed
  const prng = createPRNG(combinedSeed);
  
  // Generate peg map (uses PRNG)
  const pegMap = generatePegMap(prng);
  const pegMapHash = calculatePegMapHash(pegMap);
  
  // Simulate drop (uses same PRNG stream)
  const { path, binIndex } = simulateDrop(pegMap, dropColumn, prng);
  
  return {
    pegMap,
    pegMapHash,
    path,
    binIndex,
  };
}
