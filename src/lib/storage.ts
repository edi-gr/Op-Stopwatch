import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  doc,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

export interface Session {
  id?: string;
  userId: string;
  title: string;
  duration: number; // in milliseconds
  timestamp: Date;
}

export interface SessionData {
  userId: string;
  title: string;
  duration: number;
  timestamp: Timestamp;
}

const SESSIONS_COLLECTION = 'sessions';
const RETENTION_DAYS = 30;

export async function saveSession(userId: string, title: string, duration: number): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    console.warn('Firebase not configured. Session not saved.');
    return;
  }

  const sessionData: SessionData = {
    userId,
    title,
    duration,
    timestamp: Timestamp.now(),
  };

  await addDoc(collection(db, SESSIONS_COLLECTION), sessionData);
}

export async function getSessions(userId: string, days: number = 30): Promise<Session[]> {
  if (!isFirebaseConfigured || !db) {
    return [];
  }

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const sessionsQuery = query(
    collection(db, SESSIONS_COLLECTION),
    where('userId', '==', userId),
    where('timestamp', '>=', Timestamp.fromDate(cutoffDate)),
    orderBy('timestamp', 'desc')
  );

  const snapshot = await getDocs(sessionsQuery);
  
  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data() as SessionData;
    return {
      id: docSnapshot.id,
      userId: data.userId,
      title: data.title,
      duration: data.duration,
      timestamp: data.timestamp.toDate(),
    };
  });
}

export async function cleanupOldSessions(userId: string): Promise<number> {
  if (!isFirebaseConfigured || !db) {
    return 0;
  }

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);

  const oldSessionsQuery = query(
    collection(db, SESSIONS_COLLECTION),
    where('userId', '==', userId),
    where('timestamp', '<', Timestamp.fromDate(cutoffDate))
  );

  const snapshot = await getDocs(oldSessionsQuery);
  
  if (snapshot.empty) return 0;

  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnapshot) => {
    batch.delete(doc(db, SESSIONS_COLLECTION, docSnapshot.id));
  });

  await batch.commit();
  return snapshot.size;
}

export function groupSessionsByDay(sessions: Session[]): Map<string, Session[]> {
  const grouped = new Map<string, Session[]>();

  sessions.forEach((session) => {
    const dateKey = session.timestamp.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }
    grouped.get(dateKey)!.push(session);
  });

  return grouped;
}

export function formatDuration(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function getTotalDuration(sessions: Session[]): number {
  return sessions.reduce((total, session) => total + session.duration, 0);
}
