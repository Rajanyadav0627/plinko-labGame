/**
 * GET /api/rounds?limit=20
 * Get recent rounds (optional endpoint for session log)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    
    // Validate limit
    const validLimit = Math.min(Math.max(limit, 1), 100); // Between 1 and 100
    
    // Get recent rounds
    const rounds = await prisma.round.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: validLimit,
      select: {
        id: true,
        createdAt: true,
        status: true,
        commitHex: true,
        binIndex: true,
        payoutMultiplier: true,
        betCents: true,
        revealedAt: true,
      },
    });
    
    return NextResponse.json({
      rounds,
      count: rounds.length,
    });
  } catch (error) {
    console.error('Error fetching rounds:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rounds' },
      { status: 500 }
    );
  }
}
