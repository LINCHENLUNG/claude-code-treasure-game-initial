import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

interface ScoreEntry {
  id: string;
  score: number;
  result: 'win' | 'tie' | 'loss';
  timestamp: Timestamp | null;
}

function getInitials(str: string): string {
  return str
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(s => s[0].toUpperCase())
    .join('');
}

function formatDate(ts: Timestamp | null): string {
  if (!ts) return '—';
  return ts.toDate().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ScoreHistory() {
  const { user } = useAuth();
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'scores'), where('userId', '==', user.uid));
    return onSnapshot(q, snap => {
      setScores(
        snap.docs
          .map(d => ({
            id: d.id,
            score: d.data().score as number,
            result: d.data().result as 'win' | 'tie' | 'loss',
            timestamp: (d.data().timestamp as Timestamp) ?? null,
          }))
          .sort((a, b) => (b.timestamp?.seconds ?? 0) - (a.timestamp?.seconds ?? 0))
          .slice(0, 10)
      );
      setLoading(false);
    });
  }, [user]);

  if (!user) return null;

  const nick = user.displayName ?? user.email?.split('@')[0] ?? 'Player';
  const avatar = getInitials(user.displayName ?? user.email ?? 'P');

  return (
    <div className="w-full lg:w-72 bg-amber-200/60 backdrop-blur-sm border-2 border-amber-400 rounded-xl shadow-lg overflow-hidden">
      {/* Profile header */}
      <div className="bg-amber-300/80 px-4 py-3 flex items-center gap-3 border-b border-amber-400">
        <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {avatar}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-amber-900 truncate">{nick}</p>
          {user.displayName && user.email && (
            <p className="text-xs text-amber-700 truncate">{user.email}</p>
          )}
        </div>
      </div>

      {/* Score list */}
      <div className="px-4 py-3">
        <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">
          Score History
        </p>
        {loading ? (
          <p className="text-amber-700 text-sm text-center py-4">Loading…</p>
        ) : scores.length === 0 ? (
          <p className="text-amber-600 text-sm text-center py-4 italic">No games yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-80 overflow-y-auto">
            {scores.map(e => (
              <div
                key={e.id}
                className="flex items-center gap-2 text-sm bg-amber-100/70 rounded-lg px-3 py-2"
              >
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    e.result === 'win'
                      ? 'bg-green-200 text-green-800'
                      : e.result === 'loss'
                      ? 'bg-red-200 text-red-800'
                      : 'bg-amber-200 text-amber-800'
                  }`}
                >
                  {e.result.toUpperCase()}
                </span>
                <span
                  className={`font-semibold shrink-0 ${
                    e.score > 0
                      ? 'text-green-700'
                      : e.score < 0
                      ? 'text-red-700'
                      : 'text-amber-700'
                  }`}
                >
                  {e.score >= 0 ? '+' : ''}${e.score}
                </span>
                <span className="text-amber-600 text-xs ml-auto">{formatDate(e.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
