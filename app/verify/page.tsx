'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function VerifyPage() {
  const [serverSeed, setServerSeed] = useState('');
  const [clientSeed, setClientSeed] = useState('');
  const [nonce, setNonce] = useState('');
  const [dropColumn, setDropColumn] = useState('6');
  
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setError(null);
    setResult(null);

    try {
      const params = new URLSearchParams({
        serverSeed,
        clientSeed,
        nonce,
        dropColumn,
      });

      const response = await fetch(`/api/verify?${params}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Verification failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Verification error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setVerifying(false);
    }
  };

  const loadTestVector = () => {
    setServerSeed('b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc');
    setClientSeed('candidate-hello');
    setNonce('42');
    setDropColumn('6');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                🔍 Plinko Verifier
              </h1>
              <p className="text-sm text-gray-600">Verify Provably Fair Results</p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ← Back to Game
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-bold text-blue-900 mb-2">
            🔒 How Verification Works
          </h2>
          <p className="text-sm text-blue-800 mb-4">
            Every Plinko round is provably fair. Enter the seeds from a completed round to verify that the outcome was determined fairly and matches the original result.
          </p>
          <button
            onClick={loadTestVector}
            className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
          >
            📝 Load Test Vector (Expected: Bin 6)
          </button>
        </div>

        {/* Verification Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Verify Round</h2>

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Server Seed (revealed after round)
              </label>
              <input
                type="text"
                value={serverSeed}
                onChange={(e) => setServerSeed(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                placeholder="Enter server seed (64 hex characters)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Seed (your seed)
              </label>
              <input
                type="text"
                value={clientSeed}
                onChange={(e) => setClientSeed(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                placeholder="Enter client seed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nonce
                </label>
                <input
                  type="text"
                  value={nonce}
                  onChange={(e) => setNonce(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="Enter nonce"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Drop Column (0-12)
                </label>
                <input
                  type="number"
                  min="0"
                  max="12"
                  value={dropColumn}
                  onChange={(e) => setDropColumn(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0-12"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying}
              className={`w-full py-3 px-6 rounded-lg font-bold text-lg transition-all ${
                verifying
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {verifying ? 'Verifying...' : 'Verify Round 🔍'}
            </button>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="text-red-800">❌ {error}</div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-green-600 mb-4">
              ✅ Verification Successful
            </h2>

            <div className="space-y-4">
              {/* Computed Values */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-bold text-gray-800 mb-3">Computed Values</h3>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Commit Hash:</span>
                    <div className="font-mono text-xs text-gray-800 break-all mt-1">
                      {result.computed.commitHex}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">Combined Seed:</span>
                    <div className="font-mono text-xs text-gray-800 break-all mt-1">
                      {result.computed.combinedSeed}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">Peg Map Hash:</span>
                    <div className="font-mono text-xs text-gray-800 break-all mt-1">
                      {result.computed.pegMapHash}
                    </div>
                  </div>
                </div>
              </div>

              {/* Final Result */}
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-400 rounded-lg p-6 text-center">
                <div className="text-sm text-gray-600 mb-2">Final Bin Index</div>
                <div className="text-6xl font-bold text-yellow-600 mb-2">
                  {result.computed.binIndex}
                </div>
                <div className="text-sm text-gray-600">
                  The ball landed in bin {result.computed.binIndex}
                </div>
              </div>

              {/* Path Preview */}
              {result.computed.path && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-bold text-gray-800 mb-3">Path Details</h3>
                  <div className="text-sm text-gray-600">
                    {result.computed.path.length} decisions made
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {result.computed.path.map((decision: any, idx: number) => (
                      <span
                        key={idx}
                        className={`px-2 py-1 rounded text-xs font-mono ${
                          decision.direction === 'LEFT'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {decision.direction}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* How It Works */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            How Provably Fair Works
          </h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex gap-3">
              <div className="text-2xl">1️⃣</div>
              <div>
                <strong>Server Commits:</strong> Before you play, the server generates a random seed and publishes only its hash (commit). The actual seed remains hidden.
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-2xl">2️⃣</div>
              <div>
                <strong>You Contribute:</strong> You provide your own seed (client seed) when starting the round. This ensures the server can't manipulate the outcome.
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-2xl">3️⃣</div>
              <div>
                <strong>Outcome Computed:</strong> The game combines both seeds using SHA-256 and uses a deterministic PRNG to compute the ball's path.
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-2xl">4️⃣</div>
              <div>
                <strong>Server Reveals:</strong> After the round, the server reveals its seed. You can verify it matches the original commit hash.
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-2xl">5️⃣</div>
              <div>
                <strong>You Verify:</strong> Use this page to recompute the outcome from the seeds. If it matches, the round was fair!
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
