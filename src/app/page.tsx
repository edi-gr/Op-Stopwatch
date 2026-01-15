'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useTheme } from '@/lib/hooks/useTheme';
import { saveSession } from '@/lib/storage';
import Stopwatch from './components/Stopwatch';
import History from './components/History';
import AuthButton from './components/AuthButton';
import ThemeSwitcher from './components/ThemeSwitcher';

type Tab = 'stopwatch' | 'history';

export default function Home() {
  const { user, loading: authLoading, signInWithGoogle, signOut } = useAuth();
  const { theme, themeName, cycleTheme, loading: themeLoading } = useTheme(user?.uid ?? null);
  const [activeTab, setActiveTab] = useState<Tab>('stopwatch');
  const [historyRefresh, setHistoryRefresh] = useState(0);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input
      if (e.target instanceof HTMLInputElement) return;

      if (e.key === '1') setActiveTab('stopwatch');
      if (e.key === '2') setActiveTab('history');
      if (e.key === 't' || e.key === 'T') cycleTheme();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cycleTheme]);

  const handleSaveSession = useCallback(async (title: string, duration: number) => {
    if (!user) {
      console.log('Session not saved: user not logged in');
      return;
    }
    
    await saveSession(user.uid, title, duration);
    setHistoryRefresh((prev) => prev + 1);
  }, [user]);

  // Show loading state
  if (authLoading || themeLoading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ background: theme.colors.backgroundGradient }}
      >
        <div 
          className="w-12 h-12 rounded-full border-3 border-t-transparent animate-spin"
          style={{ borderColor: theme.colors.primary, borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  return (
    <main 
      className="min-h-screen flex flex-col transition-all duration-500"
      style={{ 
        background: theme.colors.backgroundGradient,
      }}
    >
      {/* Header */}
      <header 
        className="flex items-center justify-between p-4 md:p-6"
        style={{ borderBottom: `1px solid ${theme.colors.border}` }}
      >
        {/* Theme switcher */}
        <ThemeSwitcher 
          currentTheme={themeName} 
          onCycleTheme={cycleTheme} 
        />

        {/* Auth button */}
        <AuthButton
          user={user}
          loading={authLoading}
          theme={theme}
          onSignIn={signInWithGoogle}
          onSignOut={signOut}
        />
      </header>

      {/* Tab navigation */}
      <nav className="flex justify-center py-4">
        <div 
          className="flex rounded-2xl p-1.5 gap-1"
          style={{ background: theme.colors.surface }}
        >
          {([
            { id: 'stopwatch' as Tab, label: 'Stopwatch', icon: '⏱️' },
            { id: 'history' as Tab, label: 'History', icon: '📊' },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm
                         transition-all duration-300 hover:scale-105"
              style={{
                background: activeTab === tab.id ? theme.colors.primary : 'transparent',
                color: activeTab === tab.id ? theme.colors.background : theme.colors.textMuted,
                boxShadow: activeTab === tab.id ? theme.colors.primaryGlow : 'none',
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {activeTab === 'stopwatch' ? (
          <div className="animate-fade-in">
            <Stopwatch 
              theme={theme} 
              onSaveSession={handleSaveSession}
            />
          </div>
        ) : (
          <div className="animate-fade-in">
            <History 
              theme={theme} 
              userId={user?.uid ?? null}
              refreshTrigger={historyRefresh}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer 
        className="text-center py-4 text-xs"
        style={{ color: theme.colors.textMuted }}
      >
        <p>Press 1/2 to switch tabs • T to change theme</p>
      </footer>
    </main>
  );
}
