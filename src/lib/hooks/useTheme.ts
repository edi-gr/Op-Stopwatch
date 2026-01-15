'use client';

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { ThemeName, themes, getNextTheme } from '../themes';

const LOCAL_STORAGE_KEY = 'stopwatch-theme';

export function useTheme(userId: string | null) {
  const [themeName, setThemeName] = useState<ThemeName>('midnight');
  const [loading, setLoading] = useState(true);

  // Load theme on mount
  useEffect(() => {
    const loadTheme = async () => {
      // First try localStorage for immediate display
      const localTheme = localStorage.getItem(LOCAL_STORAGE_KEY) as ThemeName | null;
      if (localTheme && themes[localTheme]) {
        setThemeName(localTheme);
      }

      // If user is logged in and Firebase is configured, sync with Firestore
      if (userId && isFirebaseConfigured && db) {
        try {
          const userDoc = await getDoc(doc(db, 'users', userId));
          if (userDoc.exists() && userDoc.data().theme) {
            const firestoreTheme = userDoc.data().theme as ThemeName;
            if (themes[firestoreTheme]) {
              setThemeName(firestoreTheme);
              localStorage.setItem(LOCAL_STORAGE_KEY, firestoreTheme);
            }
          }
        } catch (error) {
          console.error('Error loading theme from Firestore:', error);
        }
      }
      
      setLoading(false);
    };

    loadTheme();
  }, [userId]);

  // Apply theme to CSS variables
  useEffect(() => {
    const theme = themes[themeName];
    const root = document.documentElement;
    
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }, [themeName]);

  const setTheme = useCallback(async (newTheme: ThemeName) => {
    setThemeName(newTheme);
    localStorage.setItem(LOCAL_STORAGE_KEY, newTheme);

    // Sync to Firestore if user is logged in and Firebase is configured
    if (userId && isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'users', userId), { theme: newTheme }, { merge: true });
      } catch (error) {
        console.error('Error saving theme to Firestore:', error);
      }
    }
  }, [userId]);

  const cycleTheme = useCallback(() => {
    const nextTheme = getNextTheme(themeName);
    setTheme(nextTheme);
  }, [themeName, setTheme]);

  return {
    theme: themes[themeName],
    themeName,
    setTheme,
    cycleTheme,
    loading,
  };
}
