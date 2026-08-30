import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        participants: {
          include: {
            debate: true
          }
        }
      }
    });

    const leaderboard = users.map(user => {
      const totalDebates = user.participants.length;
      let wins = 0;
      user.participants.forEach(p => {
        if (p.debate.winnerSide === p.side) {
          wins++;
        }
      });
      const winRate = totalDebates > 0 ? Math.round((wins / totalDebates) * 100) : 0;
      const rating = 1400 + (wins * 25) - ((totalDebates - wins) * 10);

      return {
        id: user.id,
        username: user.username,
        email: user.email,
        totalDebates,
        wins,
        losses: totalDebates - wins,
        winRate,
        rating
      };
    }).sort((a, b) => b.rating - a.rating);

    return NextResponse.json(leaderboard, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
