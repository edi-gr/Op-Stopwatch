'use client';

import { useState, useEffect } from 'react';
import { Theme } from '@/lib/themes';
import { 
  Session, 
  getSessions, 
  groupSessionsByDay, 
  formatDuration, 
  getTotalDuration,
  cleanupOldSessions 
} from '@/lib/storage';

interface HistoryProps {
  theme: Theme;
  userId: string | null;
  refreshTrigger: number;
}

type ViewMode = 'week' | 'month';

export default function History({ theme, userId, refreshTrigger }: HistoryProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('week');

  useEffect(() => {
    const loadSessions = async () => {
      if (!userId) {
        setSessions([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Clean up old sessions first
        await cleanupOldSessions(userId);
        
        // Get sessions based on view mode
        const days = viewMode === 'week' ? 7 : 30;
        const data = await getSessions(userId, days);
        setSessions(data);
      } catch (error) {
        console.error('Error loading sessions:', error);
      }
      setLoading(false);
    };

    loadSessions();
  }, [userId, viewMode, refreshTrigger]);

  const groupedSessions = groupSessionsByDay(sessions);
  const totalDuration = getTotalDuration(sessions);

  if (!userId) {
    return (
      <div 
        className="flex flex-col items-center justify-center py-16 px-4"
        style={{ color: theme.colors.textMuted }}
      >
        <svg 
          className="w-16 h-16 mb-4 opacity-50"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={1.5}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
          />
        </svg>
        <p className="text-center text-lg">Sign in to save and view your history</p>
        <p className="text-center text-sm mt-2 opacity-70">
          Your sessions will sync across all your devices
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-4 px-4 max-w-2xl mx-auto w-full">
      {/* Header with view toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h2 
          className="text-2xl font-semibold"
          style={{ color: theme.colors.text }}
        >
          Session History
        </h2>
        
        {/* View mode toggle */}
        <div 
          className="flex rounded-xl p-1"
          style={{ background: theme.colors.surface }}
        >
          {(['week', 'month'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300"
              style={{
                background: viewMode === mode ? theme.colors.primary : 'transparent',
                color: viewMode === mode ? theme.colors.background : theme.colors.textMuted,
              }}
            >
              {mode === 'week' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Total summary */}
      <div 
        className="p-4 rounded-2xl text-center"
        style={{ 
          background: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
        }}
      >
        <p style={{ color: theme.colors.textMuted }} className="text-sm mb-1">
          Total time ({viewMode === 'week' ? 'past 7 days' : 'past 30 days'})
        </p>
        <p 
          className="text-3xl font-bold font-mono"
          style={{ color: theme.colors.primary }}
        >
          {formatDuration(totalDuration)}
        </p>
        <p style={{ color: theme.colors.textMuted }} className="text-sm mt-1">
          {sessions.length} session{sessions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Sessions list */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div 
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: theme.colors.primary, borderTopColor: 'transparent' }}
          />
        </div>
      ) : sessions.length === 0 ? (
        <div 
          className="text-center py-12"
          style={{ color: theme.colors.textMuted }}
        >
          <p className="text-lg">No sessions recorded yet</p>
          <p className="text-sm mt-2">Start tracking time to see your history here</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {Array.from(groupedSessions.entries()).map(([date, daySessions]) => {
            const dayTotal = getTotalDuration(daySessions);
            const formattedDate = new Date(date).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            });
            const isToday = new Date(date).toDateString() === new Date().toDateString();

            return (
              <div key={date}>
                {/* Day header */}
                <div className="flex items-center justify-between mb-2 px-1">
                  <h3 
                    className="font-medium flex items-center gap-2"
                    style={{ color: theme.colors.text }}
                  >
                    {formattedDate}
                    {isToday && (
                      <span 
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ 
                          background: theme.colors.primary,
                          color: theme.colors.background,
                        }}
                      >
                        Today
                      </span>
                    )}
                  </h3>
                  <span 
                    className="text-sm font-mono"
                    style={{ color: theme.colors.accent }}
                  >
                    {formatDuration(dayTotal)}
                  </span>
                </div>

                {/* Sessions for this day */}
                <div 
                  className="rounded-xl overflow-hidden"
                  style={{ 
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                  }}
                >
                  {daySessions.map((session, idx) => (
                    <div
                      key={session.id || idx}
                      className="flex items-center justify-between p-4 transition-colors duration-200"
                      style={{
                        borderTop: idx > 0 ? `1px solid ${theme.colors.border}` : 'none',
                      }}
                    >
                      <div className="flex flex-col">
                        <span 
                          className="font-medium"
                          style={{ color: theme.colors.text }}
                        >
                          {session.title}
                        </span>
                        <span 
                          className="text-xs"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {session.timestamp.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <span 
                        className="font-mono text-sm"
                        style={{ color: theme.colors.textMuted }}
                      >
                        {formatDuration(session.duration)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
