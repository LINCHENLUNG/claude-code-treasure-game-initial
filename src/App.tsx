import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Button } from './components/ui/button';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '@/components/AuthModal';
import ScoreHistory from '@/components/ScoreHistory';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';
import keyImage from './assets/key.png';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const { user, loading, signOut } = useAuth();
  const [isGuest, setIsGuest] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  // Clear guest/modal state when user signs in
  useEffect(() => {
    if (user) {
      setIsGuest(false);
      setShowAuthModal(false);
    }
  }, [user]);

  // Save score to Firestore when game ends (authenticated users only)
  useEffect(() => {
    if (!gameEnded || !user) return;
    const result = score > 0 ? 'win' : score === 0 ? 'tie' : 'loss';
    addDoc(collection(db, 'scores'), {
      userId: user.uid,
      email: user.email,
      score,
      result,
      timestamp: serverTimestamp(),
    })
      .then(() => toast.success('Score saved!'))
      .catch(() => toast.error('Failed to save score.'));
  }, [gameEnded, score, user]);

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound).play();
          const newScore = box.hasTreasure ? score + 169 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  const resetGame = () => {
    initializeGame();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center">
        <p className="text-amber-800 text-xl">Loading…</p>
      </div>
    );
  }

  const authModalOpen = !user && (!isGuest || showAuthModal);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 p-4 lg:p-8">

      <AuthModal
        isOpen={authModalOpen}
        onGuest={() => { setIsGuest(true); setShowAuthModal(false); }}
      />

      {/* Top-right action bar */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        {user ? (
          <Button
            variant="outline"
            size="sm"
            onClick={signOut}
            className="border-amber-400 text-amber-800 hover:bg-amber-100"
          >
            Sign Out
          </Button>
        ) : isGuest ? (
          <>
            <span className="text-sm text-amber-600 hidden sm:inline">Guest</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAuthModal(true)}
              className="border-amber-400 text-amber-800 hover:bg-amber-100"
            >
              Sign In
            </Button>
          </>
        ) : null}
      </div>

      {/* Main layout: game center + score history on the right when signed in */}
      <div className={`flex gap-8 ${
        user
          ? 'flex-col items-center lg:flex-row lg:items-start lg:justify-center pt-14'
          : 'flex-col items-center justify-center min-h-screen'
      }`}>

        {/* Game section */}
        <div className="flex flex-col items-center">
          <div className="text-center mb-8">
            <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
            <p className="text-amber-800 mb-4">
              Click on the treasure chests to discover what's inside!
            </p>
            <p className="text-amber-700 text-sm">
              💰 Treasure: +$169 | 💀 Skeleton: -$50
            </p>
          </div>

          <div className="mb-8 flex items-center gap-4">
            <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
              <span className="text-amber-900">Current Score: </span>
              <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${score}
              </span>
            </div>

            {gameEnded && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className={`w-40 h-40 rounded-full flex items-center justify-center text-gray-900 font-bold text-4xl shadow-lg border-4 ${
                  score > 0
                    ? 'bg-green-500 border-green-700'
                    : score === 0
                    ? 'bg-amber-400 border-amber-600'
                    : 'bg-red-500 border-red-700'
                }`}
              >
                {score > 0 ? 'WIN' : score === 0 ? 'TIE' : 'LOSS'}
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {boxes.map((box) => (
              <motion.div
                key={box.id}
                className="flex flex-col items-center"
                style={!box.isOpen ? { cursor: `url(${keyImage}) 8 8, pointer` } : { cursor: 'default' }}
                whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
                whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
                onClick={() => openBox(box.id)}
              >
                <motion.div
                  initial={{ rotateY: 0 }}
                  animate={{
                    rotateY: box.isOpen ? 180 : 0,
                    scale: box.isOpen ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.6, ease: 'easeInOut' }}
                  className="relative"
                >
                  <img
                    src={box.isOpen ? (box.hasTreasure ? treasureChest : skeletonChest) : closedChest}
                    alt={box.isOpen ? (box.hasTreasure ? 'Treasure!' : 'Skeleton!') : 'Treasure Chest'}
                    className="w-48 h-48 object-contain drop-shadow-lg"
                  />

                  {box.isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                      className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                    >
                      {box.hasTreasure ? (
                        <div className="text-2xl animate-bounce">✨💰✨</div>
                      ) : (
                        <div className="text-2xl animate-pulse">💀👻💀</div>
                      )}
                    </motion.div>
                  )}
                </motion.div>

                <div className="mt-4 text-center">
                  {box.isOpen ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4, duration: 0.3 }}
                      className={`text-lg p-2 rounded-lg ${
                        box.hasTreasure
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      {box.hasTreasure ? '+$169' : '-$50'}
                    </motion.div>
                  ) : (
                    <div className="text-amber-700 p-2">Click to open!</div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {gameEnded && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
                <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
                <p className="text-lg text-amber-800">
                  Final Score:{' '}
                  <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${score}
                  </span>
                </p>
                <p className="text-sm text-amber-600 mt-2">
                  {boxes.some(box => box.isOpen && box.hasTreasure)
                    ? 'Treasure found! Well done, treasure hunter! 🎉'
                    : 'No treasure found this time! Better luck next time! 💀'}
                </p>
                {isGuest && (
                  <p className="text-sm text-amber-600 mt-2">
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="underline hover:text-amber-900 transition-colors"
                    >
                      Sign in
                    </button>{' '}
                    to save your score next time.
                  </p>
                )}
              </div>

              <Button
                onClick={resetGame}
                className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Play Again
              </Button>
            </motion.div>
          )}
        </div>

        {/* Score history panel — visible only when signed in */}
        {user && (
          <div className="w-full lg:w-auto shrink-0 lg:sticky lg:top-8">
            <ScoreHistory />
          </div>
        )}
      </div>
    </div>
  );
}
