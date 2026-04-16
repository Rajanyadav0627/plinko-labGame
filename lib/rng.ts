/**
 * Deterministic PRNG using xorshift32 algorithm
 * Seeded from first 4 bytes of combinedSeed (big-endian)
 */

export class Xorshift32 {
  private state: number;

  /**
   * Initialize PRNG from hex seed string
   * Takes first 4 bytes (8 hex chars) as big-endian uint32
   */
  constructor(seedHex: string) {
    // Take first 8 hex characters (4 bytes)
    const hexBytes = seedHex.substring(0, 8);
    // Parse as big-endian uint32
    this.state = parseInt(hexBytes, 16) >>> 0; // >>> 0 ensures unsigned 32-bit
    
    // Ensure state is never 0 (xorshift32 requirement)
    if (this.state === 0) {
      this.state = 1;
    }
  }

  /**
   * Generate next random number in range [0, 1)
   */
  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x >>> 0; // Keep as unsigned 32-bit
    
    // Convert to [0, 1) range
    return this.state / 0x100000000; // Divide by 2^32
  }

  /**
   * Generate multiple random numbers
   */
  nextN(count: number): number[] {
    const results: number[] = [];
    for (let i = 0; i < count; i++) {
      results.push(this.next());
    }
    return results;
  }
}

/**
 * Create PRNG instance from combinedSeed
 */
export function createPRNG(combinedSeed: string): Xorshift32 {
  return new Xorshift32(combinedSeed);
}
