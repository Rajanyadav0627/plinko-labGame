'use client';

import { useEffect, useRef, useState } from 'react';

interface PlinkoboardProps {
  dropColumn?: number;
  path?: any[];
  isAnimating: boolean;
  onAnimationComplete?: () => void;
  reducedMotion?: boolean;
}

interface Peg {
  x: number;
  y: number;
  row: number;
  col: number;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pathIndex: number;
}

export default function PlinkoBoard({
  dropColumn = 6,
  path = [],
  isAnimating,
  onAnimationComplete,
  reducedMotion = false,
}: PlinkoboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const [dimensions, setDimensions] = useState({ width: 600, height: 700 });

  const ROWS = 12;
  const BINS = 13;
  const PEG_RADIUS = 4;
  const BALL_RADIUS = 8;
  const ANIMATION_SPEED = reducedMotion ? 10 : 3; // Faster animation if reduced motion

  // Calculate board dimensions
  useEffect(() => {
    const updateDimensions = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const width = Math.min(container.clientWidth - 32, 600);
        const height = width * 1.2;
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Generate peg positions
  const generatePegs = (): Peg[] => {
    const pegs: Peg[] = [];
    const { width, height } = dimensions;
    const startY = 80;
    const endY = height - 120;
    const rowSpacing = (endY - startY) / (ROWS - 1);
    const maxWidth = width * 0.8;

    for (let row = 0; row < ROWS; row++) {
      const pegsInRow = row + 1;
      const rowWidth = (pegsInRow - 1) * (maxWidth / ROWS);
      const startX = (width - rowWidth) / 2;

      for (let col = 0; col < pegsInRow; col++) {
        pegs.push({
          x: startX + col * (rowWidth / (pegsInRow - 1 || 1)),
          y: startY + row * rowSpacing,
          row,
          col,
        });
      }
    }

    return pegs;
  };

  // Generate bin positions
  const generateBins = () => {
    const { width, height } = dimensions;
    const binWidth = (width * 0.8) / BINS;
    const startX = width * 0.1;
    const binY = height - 80;

    return Array.from({ length: BINS }, (_, i) => ({
      x: startX + i * binWidth,
      width: binWidth,
      y: binY,
      height: 60,
      index: i,
    }));
  };

  // Draw the board
  const drawBoard = (ctx: CanvasRenderingContext2D, pegs: Peg[], highlightBin?: number) => {
    const { width, height } = dimensions;
    const bins = generateBins();

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#EFF6FF');
    gradient.addColorStop(1, '#DBEAFE');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Draw bins
    bins.forEach((bin) => {
      const isHighlight = highlightBin === bin.index;
      
      // Bin color based on multiplier
      let color = '#9CA3AF'; // Gray for center
      if (bin.index === 0 || bin.index === 12) color = '#9333EA'; // Purple for edges
      else if (bin.index <= 2 || bin.index >= 10) color = '#3B82F6'; // Blue
      else if (bin.index <= 4 || bin.index >= 8) color = '#10B981'; // Green

      ctx.fillStyle = isHighlight ? '#FCD34D' : color;
      ctx.fillRect(bin.x, bin.y, bin.width - 2, bin.height);

      // Bin border
      ctx.strokeStyle = isHighlight ? '#F59E0B' : '#1F2937';
      ctx.lineWidth = isHighlight ? 3 : 1;
      ctx.strokeRect(bin.x, bin.y, bin.width - 2, bin.height);

      // Bin number
      ctx.fillStyle = isHighlight ? '#78350F' : '#FFFFFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        bin.index.toString(),
        bin.x + bin.width / 2 - 1,
        bin.y + bin.height / 2 + 5
      );
    });

    // Draw pegs
    pegs.forEach((peg) => {
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, PEG_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = '#6B7280';
      ctx.fill();
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw drop indicator
    const bins2 = generateBins();
    const dropBin = bins2[dropColumn];
    if (dropBin) {
      ctx.beginPath();
      ctx.moveTo(dropBin.x + dropBin.width / 2 - 1, 20);
      ctx.lineTo(dropBin.x + dropBin.width / 2 - 8, 35);
      ctx.lineTo(dropBin.x + dropBin.width / 2 + 6, 35);
      ctx.closePath();
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
    }
  };

  // Draw ball
  const drawBall = (ctx: CanvasRenderingContext2D, ball: Ball) => {
    // Ball shadow
    ctx.beginPath();
    ctx.arc(ball.x + 2, ball.y + 2, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fill();

    // Ball gradient
    const gradient = ctx.createRadialGradient(
      ball.x - 3,
      ball.y - 3,
      0,
      ball.x,
      ball.y,
      ball.radius
    );
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.5, '#FCD34D');
    gradient.addColorStop(1, '#F59E0B');

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // Animate ball following path
  useEffect(() => {
    if (!isAnimating || path.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pegs = generatePegs();
    const bins = generateBins();
    
    let currentPathIndex = 0;
    let ball: Ball = {
      x: bins[dropColumn].x + bins[dropColumn].width / 2 - 1,
      y: 40,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      pathIndex: 0,
    };

    let targetPegIndex = 0;
    let pos = 0; // Current position (number of rights)

    // If reduced motion, skip directly to result
    if (reducedMotion) {
      const finalBin = bins[path[path.length - 1]?.pos || 0];
      if (finalBin) {
        ball.x = finalBin.x + finalBin.width / 2 - 1;
        ball.y = finalBin.y + finalBin.height / 2;
        drawBoard(ctx, pegs, path[path.length - 1]?.pos);
        drawBall(ctx, ball);
        
        // Complete immediately
        setTimeout(() => {
          if (onAnimationComplete) {
            onAnimationComplete();
          }
        }, 100);
      }
      return;
    }

    const animate = () => {
      drawBoard(ctx, pegs);

      // Move ball towards next peg
      if (currentPathIndex < path.length) {
        const decision = path[currentPathIndex];
        const targetRow = decision.row;
        const targetCol = Math.min(pos, targetRow);

        // Find target peg
        const targetPeg = pegs.find(p => p.row === targetRow && p.col === targetCol);

        if (targetPeg) {
          const dx = targetPeg.x - ball.x;
          const dy = targetPeg.y - ball.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > 5) {
            // Move towards peg
            ball.x += (dx / distance) * ANIMATION_SPEED;
            ball.y += (dy / distance) * ANIMATION_SPEED;
          } else {
            // Reached peg, make decision
            if (decision.direction === 'RIGHT') {
              pos += 1;
            }
            currentPathIndex++;
          }
        }
      } else {
        // Move to final bin
        const finalBin = bins[path[path.length - 1]?.pos || 0];
        if (finalBin) {
          const targetX = finalBin.x + finalBin.width / 2 - 1;
          const targetY = finalBin.y + finalBin.height / 2;
          const dx = targetX - ball.x;
          const dy = targetY - ball.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > 5) {
            ball.x += (dx / distance) * 4;
            ball.y += (dy / distance) * 4;
          } else {
            // Animation complete
            drawBoard(ctx, pegs, path[path.length - 1]?.pos);
            drawBall(ctx, ball);
            if (onAnimationComplete) {
              onAnimationComplete();
            }
            return;
          }
        }
      }

      drawBall(ctx, ball);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAnimating, path, dropColumn, dimensions, reducedMotion]);

  // Draw static board when not animating
  useEffect(() => {
    if (isAnimating) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pegs = generatePegs();
    const finalBin = path.length > 0 ? path[path.length - 1]?.pos : undefined;
    drawBoard(ctx, pegs, finalBin);
  }, [isAnimating, path, dimensions, dropColumn]);

  return (
    <div className="flex items-center justify-center w-full">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="rounded-lg shadow-inner bg-gradient-to-b from-blue-50 to-purple-50"
        style={{ maxWidth: '100%', height: 'auto' }}
        role="img"
        aria-label={`Plinko board with ${ROWS} rows and ${BINS} bins. ${
          isAnimating ? 'Ball is currently dropping' : 
          path.length > 0 ? `Ball landed in bin ${path[path.length - 1]?.pos}` : 
          'Ready to drop'
        }`}
      />
    </div>
  );
}
