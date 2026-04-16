'use client';

import { PAYOUT_MULTIPLIERS } from '@/lib/payout';

interface PayTableProps {
  winningBin?: number | null;
  betAmount?: number;
}

export default function PayTable({ winningBin, betAmount = 100 }: PayTableProps) {
  const bins = Object.keys(PAYOUT_MULTIPLIERS).map(Number);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Payout Table</h2>
      
      <div className="grid grid-cols-13 gap-1 mb-4">
        {bins.map((bin) => {
          const multiplier = PAYOUT_MULTIPLIERS[bin];
          const isWinning = winningBin === bin;
          const payout = (betAmount * multiplier) / 100;
          
          return (
            <div
              key={bin}
              className={`flex flex-col items-center justify-center p-2 rounded transition-all ${
                isWinning
                  ? 'bg-gradient-to-b from-yellow-400 to-yellow-500 text-white scale-110 shadow-lg ring-2 ring-yellow-300 animate-pulse'
                  : multiplier >= 9
                  ? 'bg-gradient-to-b from-purple-500 to-purple-600 text-white'
                  : multiplier >= 2
                  ? 'bg-gradient-to-b from-blue-500 to-blue-600 text-white'
                  : multiplier >= 1
                  ? 'bg-gradient-to-b from-green-500 to-green-600 text-white'
                  : 'bg-gradient-to-b from-gray-400 to-gray-500 text-white'
              }`}
            >
              <div className="text-xs font-bold">{bin}</div>
              <div className="text-sm font-bold">{multiplier}x</div>
              {isWinning && (
                <div className="text-xs mt-1 font-semibold">
                  ${payout.toFixed(2)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gradient-to-b from-purple-500 to-purple-600 rounded"></div>
          <span className="text-gray-700">High Risk (9x - 16x)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gradient-to-b from-blue-500 to-blue-600 rounded"></div>
          <span className="text-gray-700">Medium Risk (2x - 2x)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gradient-to-b from-green-500 to-green-600 rounded"></div>
          <span className="text-gray-700">Low Risk (1x - 1.4x)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gradient-to-b from-gray-400 to-gray-500 rounded"></div>
          <span className="text-gray-700">Center (0.5x)</span>
        </div>
      </div>

      {winningBin !== null && winningBin !== undefined && (
        <div className="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-400 rounded-lg">
          <div className="text-center">
            <div className="text-sm text-gray-600">You won!</div>
            <div className="text-3xl font-bold text-yellow-600">
              ${((betAmount * PAYOUT_MULTIPLIERS[winningBin]) / 100).toFixed(2)}
            </div>
            <div className="text-sm text-gray-600">
              Bin {winningBin} • {PAYOUT_MULTIPLIERS[winningBin]}x multiplier
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
