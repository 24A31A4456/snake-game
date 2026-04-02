import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play } from 'lucide-react';
import { Point, Direction, GameState } from '../types';
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];

const getRandomPoint = (exclude: Point[]): Point => {
  let newPoint: Point;
  do {
    newPoint = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (exclude.some(p => p.x === newPoint.x && p.y === newPoint.y));
  return newPoint;
};

export const SnakeGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    snake: INITIAL_SNAKE,
    food: getRandomPoint(INITIAL_SNAKE),
    direction: 'UP',
    isGameOver: false,
    score: 0,
    highScore: parseInt(localStorage.getItem('snakeHighScore') || '0'),
    speed: INITIAL_SPEED,
  });

  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const moveSnake = useCallback(() => {
    if (gameState.isGameOver || isPaused) return;

    setGameState(prev => {
      const head = prev.snake[0];
      const newHead = { ...head };

      switch (prev.direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Wrap around logic
      newHead.x = (newHead.x + GRID_SIZE) % GRID_SIZE;
      newHead.y = (newHead.y + GRID_SIZE) % GRID_SIZE;

      // Check self-collision
      if (prev.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        if (prev.score > prev.highScore) {
          localStorage.setItem('snakeHighScore', prev.score.toString());
        }
        return { ...prev, isGameOver: true, highScore: Math.max(prev.score, prev.highScore) };
      }

      const newSnake = [newHead, ...prev.snake];
      let newFood = prev.food;
      let newScore = prev.score;
      let newSpeed = prev.speed;

      if (newHead.x === prev.food.x && newHead.y === prev.food.y) {
        newScore += 10;
        newFood = getRandomPoint(newSnake);
        newSpeed = Math.max(MIN_SPEED, prev.speed - SPEED_INCREMENT);
      } else {
        newSnake.pop();
      }

      return {
        ...prev,
        snake: newSnake,
        food: newFood,
        score: newScore,
        speed: newSpeed,
      };
    });
  }, [gameState.isGameOver, isPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          setGameState(prev => prev.direction !== 'DOWN' ? { ...prev, direction: 'UP' } : prev);
          break;
        case 'ArrowDown':
          setGameState(prev => prev.direction !== 'UP' ? { ...prev, direction: 'DOWN' } : prev);
          break;
        case 'ArrowLeft':
          setGameState(prev => prev.direction !== 'RIGHT' ? { ...prev, direction: 'LEFT' } : prev);
          break;
        case 'ArrowRight':
          setGameState(prev => prev.direction !== 'LEFT' ? { ...prev, direction: 'RIGHT' } : prev);
          break;
        case ' ':
          setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isPaused && !gameState.isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, gameState.speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPaused, gameState.isGameOver, moveSnake, gameState.speed]);

  const resetGame = () => {
    setGameState({
      snake: INITIAL_SNAKE,
      food: getRandomPoint(INITIAL_SNAKE),
      direction: 'UP',
      isGameOver: false,
      score: 0,
      highScore: parseInt(localStorage.getItem('snakeHighScore') || '0'),
      speed: INITIAL_SPEED,
    });
    setIsPaused(false);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-black/40 backdrop-blur-xl rounded-3xl border border-cyan-500/30 shadow-[0_0_50px_-12px_rgba(6,182,212,0.5)]">
      <div className="flex justify-between w-full px-4">
        <div className="flex flex-col">
          <span className="text-cyan-400/60 text-xs font-bold uppercase tracking-widest">Score</span>
          <span className="text-3xl font-black text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
            {gameState.score.toString().padStart(3, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-pink-400/60 text-xs font-bold uppercase tracking-widest">High Score</span>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]" />
            <span className="text-3xl font-black text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
              {gameState.highScore.toString().padStart(3, '0')}
            </span>
          </div>
        </div>
      </div>

      <div 
        className="relative bg-slate-900/50 rounded-xl border-4 border-slate-800 overflow-hidden shadow-inner"
        style={{ 
          width: GRID_SIZE * 20, 
          height: GRID_SIZE * 20,
        }}
      >
        {/* Grid Background */}
        <div className="absolute inset-0 grid grid-cols-20 grid-rows-20 opacity-10 pointer-events-none">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-cyan-500" />
          ))}
        </div>

        {/* Snake */}
        {gameState.snake.map((segment, i) => (
          <motion.div
            key={`${i}`}
            initial={false}
            animate={{
              left: `${(segment.x / GRID_SIZE) * 100}%`,
              top: `${(segment.y / GRID_SIZE) * 100}%`,
            }}
            transition={{
              type: "tween",
              ease: "linear",
              duration: gameState.speed / 1000,
            }}
            className={`absolute rounded-sm shadow-[0_0_10px_rgba(34,211,238,0.5)] ${
              i === 0 ? 'bg-cyan-400 z-10 scale-110' : 'bg-cyan-600'
            }`}
            style={{
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
            }}
          />
        ))}

        {/* Food */}
        <motion.div
          animate={{ 
            left: `${(gameState.food.x / GRID_SIZE) * 100}%`,
            top: `${(gameState.food.y / GRID_SIZE) * 100}%`,
            scale: [1, 1.2, 1],
            rotate: [0, 90, 180, 270, 360],
          }}
          transition={{ 
            left: { duration: 0 },
            top: { duration: 0 },
            scale: { repeat: Infinity, duration: 2 },
            rotate: { repeat: Infinity, duration: 2, ease: "linear" }
          }}
          className="absolute bg-pink-500 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.8)]"
          style={{
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
          }}
        />

        {/* Overlays */}
        <AnimatePresence>
          {gameState.isGameOver && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-20"
            >
              <h2 className="text-5xl font-black text-pink-500 mb-2 tracking-tighter italic">GAME OVER</h2>
              <p className="text-cyan-400 font-mono mb-8">Final Score: {gameState.score}</p>
              <button 
                onClick={resetGame}
                className="group flex items-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 px-8 rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.5)]"
              >
                <RotateCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500 drop-shadow-[0_0_3px_rgba(0,0,0,0.5)]" />
                RETRY
              </button>
            </motion.div>
          )}

          {isPaused && !gameState.isGameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center z-20"
            >
              <button 
                onClick={() => setIsPaused(false)}
                className="group p-6 bg-white/10 hover:bg-white/20 rounded-full border border-white/20 transition-all hover:scale-110 active:scale-90 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                <Play className="w-12 h-12 text-white fill-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              </button>
              <p className="mt-4 text-white/60 font-medium tracking-widest uppercase text-sm">Press Space to Start</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        <div className="col-start-2">
          <ControlButton direction="UP" active={gameState.direction === 'UP'} onClick={() => setGameState(p => p.direction !== 'DOWN' ? { ...p, direction: 'UP' } : p)} />
        </div>
        <div className="col-start-1 row-start-2">
          <ControlButton direction="LEFT" active={gameState.direction === 'LEFT'} onClick={() => setGameState(p => p.direction !== 'RIGHT' ? { ...p, direction: 'LEFT' } : p)} />
        </div>
        <div className="col-start-2 row-start-2">
          <ControlButton direction="DOWN" active={gameState.direction === 'DOWN'} onClick={() => setGameState(p => p.direction !== 'UP' ? { ...p, direction: 'DOWN' } : p)} />
        </div>
        <div className="col-start-3 row-start-2">
          <ControlButton direction="RIGHT" active={gameState.direction === 'RIGHT'} onClick={() => setGameState(p => p.direction !== 'LEFT' ? { ...p, direction: 'RIGHT' } : p)} />
        </div>
      </div>
    </div>
  );
};

const ControlButton: React.FC<{ direction: Direction; active: boolean; onClick: () => void }> = ({ direction, active, onClick }) => {
  const icons = {
    UP: '▲',
    DOWN: '▼',
    LEFT: '◀',
    RIGHT: '▶',
  };

  return (
    <button
      onClick={onClick}
      className={`w-full aspect-square flex items-center justify-center rounded-xl border-2 transition-all active:scale-90 ${
        active 
          ? 'bg-cyan-500 border-cyan-400 text-black shadow-[0_0_15px_rgba(6,182,212,0.6)]' 
          : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500'
      }`}
    >
      <span className={`text-xl font-bold ${active ? 'drop-shadow-[0_0_3px_rgba(0,0,0,0.5)]' : 'drop-shadow-[0_0_5px_rgba(148,163,184,0.3)]'}`}>{icons[direction]}</span>
    </button>
  );
};
