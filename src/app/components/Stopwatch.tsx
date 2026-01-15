'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Theme } from '@/lib/themes';
import EditableTitle from './EditableTitle';

interface StopwatchProps {
  theme: Theme;
  onSaveSession: (title: string, duration: number) => Promise<void>;
}

export default function Stopwatch({ theme, onSaveSession }: StopwatchProps) {
  const [time, setTime] = useState(0); // time in milliseconds
  const [isRunning, setIsRunning] = useState(false);
  const [title, setTitle] = useState('Untitled Timer');
  const [isSaving, setIsSaving] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);

  // High-precision timer using requestAnimationFrame pattern
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - accumulatedTimeRef.current;
      
      intervalRef.current = setInterval(() => {
        setTime(Date.now() - startTimeRef.current);
      }, 10);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      accumulatedTimeRef.current = time;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const formatTime = useCallback((ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);

    if (hours > 0) {
      return {
        main: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
        sub: `.${centiseconds.toString().padStart(2, '0')}`,
      };
    }
    return {
      main: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
      sub: `.${centiseconds.toString().padStart(2, '0')}`,
    };
  }, []);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = useCallback(async () => {
    if (time > 0) {
      setIsSaving(true);
      try {
        await onSaveSession(title, time);
      } catch (error) {
        console.error('Error saving session:', error);
      }
      setIsSaving(false);
    }
    
    setIsRunning(false);
    setTime(0);
    accumulatedTimeRef.current = 0;
    setTitle('Untitled Timer');
  }, [time, title, onSaveSession]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input
      if (e.target instanceof HTMLInputElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (isRunning) {
          setIsRunning(false);
        } else {
          setIsRunning(true);
        }
      }
      
      if (e.key === 'r' || e.key === 'R') {
        if (time > 0 && !isSaving) {
          handleReset();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, time, isSaving, handleReset]);

  const { main, sub } = formatTime(time);

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-8">
      {/* Editable Title */}
      <EditableTitle
        value={title}
        onChange={setTitle}
        theme={theme}
      />

      {/* Timer Display */}
      <div 
        className="relative flex items-baseline justify-center"
        style={{
          textShadow: isRunning ? theme.colors.primaryGlow : 'none',
        }}
      >
        <span 
          className="font-mono text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight transition-all duration-300"
          style={{ color: theme.colors.primary }}
        >
          {main}
        </span>
        <span 
          className="font-mono text-3xl md:text-4xl lg:text-5xl font-bold transition-all duration-300"
          style={{ color: theme.colors.textMuted }}
        >
          {sub}
        </span>
        
        {/* Pulsing glow effect when running */}
        {isRunning && (
          <div 
            className="absolute inset-0 rounded-3xl opacity-30 animate-pulse -z-10"
            style={{
              boxShadow: theme.colors.primaryGlow,
              filter: 'blur(40px)',
            }}
          />
        )}
      </div>

      {/* Control Buttons */}
      <div className="flex gap-4 mt-4">
        {!isRunning ? (
          <button
            onClick={handleStart}
            disabled={isSaving}
            className="group relative px-8 py-4 rounded-2xl font-semibold text-lg
                       transition-all duration-300 hover:scale-105 active:scale-95
                       disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: theme.colors.primary,
              color: theme.colors.background,
              boxShadow: theme.colors.primaryGlow,
            }}
          >
            {time === 0 ? 'Start' : 'Resume'}
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="group relative px-8 py-4 rounded-2xl font-semibold text-lg
                       transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: theme.colors.surface,
              color: theme.colors.text,
              border: `2px solid ${theme.colors.primary}`,
            }}
          >
            Pause
          </button>
        )}

        <button
          onClick={handleReset}
          disabled={time === 0 || isSaving}
          className="group relative px-8 py-4 rounded-2xl font-semibold text-lg
                     transition-all duration-300 hover:scale-105 active:scale-95
                     disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{
            background: theme.colors.surface,
            color: theme.colors.textMuted,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          {isSaving ? 'Saving...' : 'Reset'}
        </button>
      </div>

      {/* Keyboard hint */}
      <p 
        className="text-sm opacity-50 mt-4"
        style={{ color: theme.colors.textMuted }}
      >
        Press Space to {isRunning ? 'pause' : 'start'} • R to reset
      </p>
    </div>
  );
}
