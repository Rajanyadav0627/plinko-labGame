'use client';

interface GameStatsProps {
  totalRounds: number;
  totalWagered: number;
  totalWon: number;
  currentRoundId?: string | null;
  commitHex?: string | null;
}

export default function GameStats({
  totalRounds,
  totalWagered,
  totalWon,
  currentRoundId,
  commitHex,
}: GameStatsProps) {
  const profit = totalWon - totalWagered;
  const profitPercent = totalWagered > 0 ? ((profit / totalWagered) * 100) : 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Session Stats</h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Total Rounds</div>
          <div className="text-2xl font-bold text-blue-600">{totalRounds}</div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Total Wagered</div>
          <div className="text-2xl font-bold text-purple-600">
            ${(totalWagered / 100).toFixed(2)}
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Total Won</div>
          <div className="text-2xl font-bold text-green-600">
            ${(totalWon / 100).toFixed(2)}
          </div>
        </div>

        <div className={`p-4 rounded-lg ${profit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="text-sm text-gray-600">Profit/Loss</div>
          <div className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {profit >= 0 ? '+' : ''}${(profit / 100).toFixed(2)}
          </div>
          <div className={`text-xs ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(1)}%
          </div>
        </div>
      </div>

      {currentRoundId && (
        <div className="border-t pt-4">
          <div className="text-sm font-semibold text-gray-700 mb-2">Current Round</div>
          <div className="bg-gray-50 p-3 rounded">
            <div className="text-xs text-gray-600 mb-1">Round ID</div>
            <div className="font-mono text-xs text-gray-800 break-all">
              {currentRoundId}
            </div>
          </div>
          {commitHex && (
            <div className="bg-gray-50 p-3 rounded mt-2">
              <div className="text-xs text-gray-600 mb-1">Commit Hash (Provably Fair)</div>
              <div className="font-mono text-xs text-gray-800 break-all">
                {commitHex}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <div className="text-xs text-blue-800">
          <strong>🔒 Provably Fair:</strong> Every round is verifiable. Check the verifier page after playing!
        </div>
      </div>
    </div>
  );
}
