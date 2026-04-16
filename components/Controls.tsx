'use client';

import { useState, useEffect } from 'react';

interface ControlsProps {
  onDrop: (dropColumn: number, betAmount: number) => void;
  isPlaying: boolean;
  disabled?: boolean;
}

export default function Controls({ onDrop, isPlaying, disabled = false }: ControlsProps) {
  const [dropColumn, setDropColumn] = useState(6); // Center column
  const [betAmount, setBetAmount] = useState(100);
  const [clientSeed, setClientSeed] = useState('');

  // Generate random client seed on mount
  useEffect(() => {
    setClientSeed(Math.random().toString(36).substring(2, 15));
  }, []);

  const handleDrop = () => {
    if (!isPlaying && !disabled) {
      onDrop(dropColumn, betAmount);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled || isPlaying) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          setDropColumn(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setDropColumn(prev => Math.min(12, prev + 1));
          break;
        case ' ':
        case 'Enter':
          e.preventDefault();
          handleDrop();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dropColumn, betAmount, isPlaying, disabled]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Game Controls</h2>
        <p className="text-sm text-gray-600">
          Use arrow keys ← → to select column, Space/Enter to drop
        </p>
      </div>

      {/* Drop Column Selector */}
      <div>
        <label htmlFor="drop-column" className="block text-sm font-medium text-gray-700 mb-2">
          Drop Column: <span className="text-blue-600 font-bold">{dropColumn}</span>
        </label>
        <input
          id="drop-column"
          type="range"
          min="0"
          max="12"
          value={dropColumn}
          onChange={(e) => setDropColumn(parseInt(e.target.value))}
          disabled={isPlaying || disabled}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(dropColumn / 12) * 100}%, #e5e7eb ${(dropColumn / 12) * 100}%, #e5e7eb 100%)`
          }}
          aria-label={`Select drop column, currently ${dropColumn}`}
          aria-valuemin={0}
          aria-valuemax={12}
          aria-valuenow={dropColumn}
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1" aria-hidden="true">
          <span>0 (Left)</span>
          <span>6 (Center)</span>
          <span>12 (Right)</span>
        </div>
      </div>

      {/* Bet Amount */}
      <div>
        <label htmlFor="bet-amount" className="block text-sm font-medium text-gray-700 mb-2">
          Bet Amount (cents)
        </label>
        <input
          id="bet-amount"
          type="number"
          min="1"
          max="10000"
          value={betAmount}
          onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
          disabled={isPlaying || disabled}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          placeholder="Enter bet amount"
          aria-label={`Bet amount in cents, currently ${betAmount} cents or $${(betAmount / 100).toFixed(2)}`}
        />
        <p className="text-xs text-gray-500 mt-1" aria-live="polite">
          ${(betAmount / 100).toFixed(2)}
        </p>
      </div>

      {/* Client Seed */}
      <div>
        <label htmlFor="client-seed" className="block text-sm font-medium text-gray-700 mb-2">
          Your Seed (for fairness)
        </label>
        <input
          id="client-seed"
          type="text"
          value={clientSeed}
          onChange={(e) => setClientSeed(e.target.value)}
          disabled={isPlaying || disabled}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed font-mono text-sm"
          placeholder="Enter your seed"
          aria-label="Client seed for provably fair randomness"
        />
        <button
          onClick={() => setClientSeed(Math.random().toString(36).substring(2, 15))}
          disabled={isPlaying || disabled}
          className="text-xs text-blue-600 hover:text-blue-800 mt-1 disabled:opacity-50 focus:outline-none focus:underline"
          aria-label="Generate random client seed"
        >
          Generate Random
        </button>
      </div>

      {/* Drop Button */}
      <button
        onClick={handleDrop}
        disabled={isPlaying || disabled}
        className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition-all transform focus:outline-none focus:ring-4 focus:ring-blue-300 ${
          isPlaying || disabled
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl'
        }`}
        aria-label={isPlaying ? 'Ball is dropping, please wait' : 'Drop ball to start game'}
        aria-busy={isPlaying}
      >
        {isPlaying ? 'Dropping...' : 'Drop Ball 🎯'}
      </button>

      {/* Quick Bet Buttons */}
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Quick bet amount selection">
        {[10, 50, 100, 500].map((amount) => (
          <button
            key={amount}
            onClick={() => setBetAmount(amount)}
            disabled={isPlaying || disabled}
            className="py-2 px-3 text-sm border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label={`Set bet to $${(amount / 100).toFixed(2)}`}
          >
            ${(amount / 100).toFixed(2)}
          </button>
        ))}
      </div>
    </div>
  );
}
