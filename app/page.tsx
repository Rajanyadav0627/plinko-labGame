'use client';

import { useState } from 'react';
import Controls from '@/components/Controls';
import PayTable from '@/components/PayTable';
import GameStats from '@/components/GameStats';
import RoundHistory from '@/components/RoundHistory';
import PlinkoBoard from '@/components/PlinkoBoard';
import Confetti from '@/components/Confetti';
import SoundToggle from '@/components/SoundToggle';
import { getSoundManager } from '@/lib/sounds';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import Link from 'next/link';

interface RoundData {
  roundId: string;
  commitHex: string;
  nonce: string;
  binIndex?: number;
  payoutMultiplier?: number;
  path?: any[];
}

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentRound, setCurrentRound] = useState<RoundData | null>(null);
  const [winningBin, setWinningBin] = useState<number | null>(null);
  const [lastBetAmount, setLastBetAmount] = useState(100);
  const [currentDropColumn, setCurrentDropColumn] = useState(6);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Accessibility
  const prefersReducedMotion = useReducedMotion();
  
  // Session stats
  const [totalRounds, setTotalRounds] = useState(0);
  const [totalWagered, setTotalWagered] = useState(0);
  const [totalWon, setTotalWon] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleDrop = async (dropColumn: number, betAmount: number) => {
    setIsPlaying(true);
    setError(null);
    setSuccess(null);
    setWinningBin(null);
    setLastBetAmount(betAmount);
    setCurrentDropColumn(dropColumn);
    setShowConfetti(false);

    try {
      // Step 1: Commit
      const commitRes = await fetch('/api/rounds/commit', {
        method: 'POST',
      });

      if (!commitRes.ok) {
        throw new Error('Failed to create round');
      }

      const commitData = await commitRes.json();
      setCurrentRound(commitData);

      // Small delay to show commit
      await new Promise(resolve => setTimeout(resolve, 300));

      // Step 2: Start
      const startRes = await fetch(`/api/rounds/${commitData.roundId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSeed: Math.random().toString(36).substring(2, 15),
          betCents: betAmount,
          dropColumn,
        }),
      });

      if (!startRes.ok) {
        throw new Error('Failed to start round');
      }

      const startData = await startRes.json();
      
      // Play drop sound
      getSoundManager().playDropSound();

      // Start ball animation
      setIsAnimating(true);
      setCurrentRound(prev => prev ? { ...prev, ...startData } : startData);

      // Wait for animation to complete (handled by onAnimationComplete)
      
    } catch (err) {
      console.error('Error during game:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsPlaying(false);
      setIsAnimating(false);
    }
  };

  const handleAnimationComplete = async () => {
    setIsAnimating(false);

    if (!currentRound || currentRound.binIndex === undefined) return;

    // Play landing sound
    getSoundManager().playLandingSound(currentRound.payoutMultiplier || 1);

    // Update winning bin
    setWinningBin(currentRound.binIndex);

    // Show confetti for big wins
    if (currentRound.payoutMultiplier && currentRound.payoutMultiplier >= 2) {
      setShowConfetti(true);
    }

    // Update stats
    setTotalRounds(prev => prev + 1);
    setTotalWagered(prev => prev + lastBetAmount);
    setTotalWon(prev => prev + Math.floor(lastBetAmount * (currentRound.payoutMultiplier || 0)));

    // Step 3: Reveal
    try {
      const revealRes = await fetch(`/api/rounds/${currentRound.roundId}/reveal`, {
        method: 'POST',
      });

      if (!revealRes.ok) {
        throw new Error('Failed to reveal round');
      }

      const revealData = await revealRes.json();
      
      setSuccess(
        `Won $${((lastBetAmount * (currentRound.payoutMultiplier || 0)) / 100).toFixed(2)}! ` +
        `Bin ${currentRound.binIndex} • ${currentRound.payoutMultiplier}x`
      );

      // Store revealed data for verification
      setCurrentRound(prev => prev ? { ...prev, ...revealData } : revealData);

    } catch (err) {
      console.error('Error revealing round:', err);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Confetti Effect */}
      <Confetti active={showConfetti} reducedMotion={prefersReducedMotion} />

      {/* Skip to main content link for screen readers */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-white shadow-md" role="banner">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                🎯 Plinko Lab
              </h1>
              <p className="text-sm text-gray-600">Provably Fair Gaming</p>
            </div>
            <nav className="flex gap-4" aria-label="Main navigation">
              <SoundToggle />
              <Link
                href="/verify"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label="Go to verification page"
              >
                🔍 Verify
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                aria-label="View documentation on GitHub (opens in new tab)"
              >
                📖 Docs
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="container mx-auto px-4 py-8" role="main">
        {/* Accessibility notice */}
        {prefersReducedMotion && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800" role="status">
            ♿ Reduced motion mode active. Animations are simplified for accessibility.
          </div>
        )}

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800" role="alert" aria-live="assertive">
            ❌ {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800" role="status" aria-live="polite">
            ✅ {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            <Controls
              onDrop={handleDrop}
              isPlaying={isPlaying}
            />
            
            <GameStats
              totalRounds={totalRounds}
              totalWagered={totalWagered}
              totalWon={totalWon}
              currentRoundId={currentRound?.roundId}
              commitHex={currentRound?.commitHex}
            />
          </div>

          {/* Middle Column - Plinko Board */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Plinko Board</h2>
              
              <PlinkoBoard
                dropColumn={currentDropColumn}
                path={currentRound?.path || []}
                isAnimating={isAnimating}
                onAnimationComplete={handleAnimationComplete}
                reducedMotion={prefersReducedMotion}
              />

              {/* Current Round Info */}
              {currentRound && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Current Round</div>
                  <div className="font-mono text-xs text-gray-800 break-all">
                    {currentRound.roundId}
                  </div>
                  {currentRound.binIndex !== undefined && (
                    <div className="mt-2 text-sm">
                      <span className="text-gray-600">Result:</span>{' '}
                      <span className="font-bold text-blue-600">
                        Bin {currentRound.binIndex} • {currentRound.payoutMultiplier}x
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Payout Table & History */}
          <div className="space-y-6">
            <PayTable
              winningBin={winningBin}
              betAmount={lastBetAmount}
            />
            
            <RoundHistory />
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="text-3xl mb-2" aria-hidden="true">🎲</div>
              <h3 className="font-bold text-gray-800 mb-2">1. Choose & Drop</h3>
              <p className="text-sm text-gray-600">
                Select your drop column (0-12) and bet amount. The ball will follow a deterministic path based on provably fair randomness.
              </p>
            </div>
            <div>
              <div className="text-3xl mb-2" aria-hidden="true">🔒</div>
              <h3 className="font-bold text-gray-800 mb-2">2. Provably Fair</h3>
              <p className="text-sm text-gray-600">
                Every round uses a commit-reveal protocol. The server commits to a seed before you play, ensuring fairness.
              </p>
            </div>
            <div>
              <div className="text-3xl mb-2" aria-hidden="true">✅</div>
              <h3 className="font-bold text-gray-800 mb-2">3. Verify Results</h3>
              <p className="text-sm text-gray-600">
                After each round, you can verify the outcome using the public verifier. All results are 100% reproducible.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12" role="contentinfo">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>
            🎓 Built for Daphnis Labs Full-Stack Developer Intern Assignment
          </p>
          <p className="mt-2">
            No real money involved • Educational purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}
