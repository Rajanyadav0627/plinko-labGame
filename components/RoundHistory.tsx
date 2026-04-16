'use client';

import { useState, useEffect } from 'react';

interface Round {
  id: string;
  createdAt: string;
  status: string;
  binIndex: number;
  payoutMultiplier: number;
  betCents: number;
}

export default function RoundHistory() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRounds();
  }, []);

  const fetchRounds = async () => {
    try {
      const response = await fetch('/api/rounds?limit=10');
      const data = await response.json();
      setRounds(data.rounds || []);
    } catch (error) {
      console.error('Error fetching rounds:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshRounds = () => {
    setLoading(true);
    fetchRounds();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Rounds</h2>
        <div className="text-center text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Recent Rounds</h2>
        <button
          onClick={refreshRounds}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          🔄 Refresh
        </button>
      </div>

      {rounds.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          No rounds yet. Start playing!
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {rounds.map((round) => (
            <div
              key={round.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    round.payoutMultiplier >= 9
                      ? 'bg-purple-500'
                      : round.payoutMultiplier >= 2
                      ? 'bg-blue-500'
                      : round.payoutMultiplier >= 1
                      ? 'bg-green-500'
                      : 'bg-gray-500'
                  }`}
                >
                  {round.binIndex}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-800">
                    Bin {round.binIndex} • {round.payoutMultiplier}x
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(round.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-gray-800">
                  ${((round.betCents * round.payoutMultiplier) / 100).toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">
                  Bet: ${(round.betCents / 100).toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
