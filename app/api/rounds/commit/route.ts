/**
 * POST /api/rounds/commit
 * Creates a new round with serverSeed and nonce, returns commitHex
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateRandomHex, generateCommitHex } from '@/lib/crypto';

export async function POST() {
  try {
    const serverSeed = generateRandomHex(32);
    const nonce = Math.floor(Math.random() * 1000000).toString();
    const commitHex = generateCommitHex(serverSeed, nonce);
    
    const round = await prisma.round.create({
      data: {
        status: 'CREATED',
        nonce,
        commitHex,
        serverSeed,
        clientSeed: '',
        combinedSeed: '',
        pegMapHash: '',
        rows: 12,
        dropColumn: 0,
        binIndex: 0,
        payoutMultiplier: 0,
        betCents: 0,
        pathJson: '[]',
      },
    });
    
    return NextResponse.json({
      roundId: round.id,
      commitHex: round.commitHex,
      nonce: round.nonce,
    });
  } catch (error) {
    console.error('Error creating round:', error);
    return NextResponse.json(
      { error: 'Failed to create round' },
      { status: 500 }
    );
  }
}
