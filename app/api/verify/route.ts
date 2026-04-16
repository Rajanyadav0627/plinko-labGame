/**
 * GET /api/verify?serverSeed=...&clientSeed=...&nonce=...&dropColumn=...
 * Deterministic verification endpoint
 * Recomputes outcome from inputs and returns verification data
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateCommitHex, generateCombinedSeed } from '@/lib/crypto';
import { runEngine } from '@/lib/engine';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const serverSeed = searchParams.get('serverSeed');
    const clientSeed = searchParams.get('clientSeed');
    const nonce = searchParams.get('nonce');
    const dropColumnStr = searchParams.get('dropColumn');
    
    // Validate inputs
    if (!serverSeed || !clientSeed || !nonce || !dropColumnStr) {
      return NextResponse.json(
        { error: 'Missing required parameters: serverSeed, clientSeed, nonce, dropColumn' },
        { status: 400 }
      );
    }
    
    const dropColumn = parseInt(dropColumnStr, 10);
    
    if (isNaN(dropColumn) || dropColumn < 0 || dropColumn > 12) {
      return NextResponse.json(
        { error: 'dropColumn must be a number between 0 and 12' },
        { status: 400 }
      );
    }
    
    // Recompute everything deterministically
    const commitHex = generateCommitHex(serverSeed, nonce);
    const combinedSeed = generateCombinedSeed(serverSeed, clientSeed, nonce);
    const result = runEngine(combinedSeed, dropColumn);
    
    // Return verification data
    return NextResponse.json({
      inputs: {
        serverSeed,
        clientSeed,
        nonce,
        dropColumn,
      },
      computed: {
        commitHex,
        combinedSeed,
        pegMapHash: result.pegMapHash,
        binIndex: result.binIndex,
        path: result.path,
      },
    });
  } catch (error) {
    console.error('Error verifying:', error);
    return NextResponse.json(
      { error: 'Failed to verify' },
      { status: 500 }
    );
  }
}
