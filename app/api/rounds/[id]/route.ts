/**
 * GET /api/rounds/:id
 * Get full round details (for UI and verifier)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const round = await prisma.round.findUnique({
      where: { id },
    });
    
    if (!round) {
      return NextResponse.json(
        { error: 'Round not found' },
        { status: 404 }
      );
    }
    
    let path = [];
    try {
      path = JSON.parse(round.pathJson);
    } catch (e) {
      console.error('Error parsing pathJson:', e);
    }
    
    const response: any = {
      id: round.id,
      createdAt: round.createdAt,
      status: round.status,
      nonce: round.nonce,
      commitHex: round.commitHex,
      clientSeed: round.clientSeed,
      combinedSeed: round.combinedSeed,
      pegMapHash: round.pegMapHash,
      rows: round.rows,
      dropColumn: round.dropColumn,
      binIndex: round.binIndex,
      payoutMultiplier: round.payoutMultiplier,
      betCents: round.betCents,
      path,
      revealedAt: round.revealedAt,
    };
    
    if (round.status === 'REVEALED') {
      response.serverSeed = round.serverSeed;
    }
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching round:', error);
    return NextResponse.json(
      { error: 'Failed to fetch round' },
      { status: 500 }
    );
  }
}
