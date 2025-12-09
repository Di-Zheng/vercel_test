import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Timer, RefreshCw, Trophy, AlertCircle, CheckCircle, Lightbulb } from 'lucide-react';
import { getActiveUnit, parseWordContent } from '../utils/storage';
import { WordItem } from '../types';
import { shuffleArray } from '../data/wordLists';
import { initAudio, playSound } from '../utils/sound';
import { useToast } from '../components/Toast';
import confetti from 'canvas-confetti';

interface LetterTile {
  id: string;
  char: string;
}

const SpellingGame: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const TIME_LIMIT = 10;

  // Game Data
  const [gameItems, setGameItems] = useState<WordItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Round State
  const [scrambledLetters, setScrambledLetters] = useState<LetterTile[]>([]);
  const [placedLetters, setPlacedLetters] = useState<LetterTile[]>([]);
  
  // Stats & Timer
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [stats, setStats] = useState({ correct: 0, wrong: 0 });
  const [isFinished, setIsFinished] = useState(false);
  const [shake, setShake] = useState(false);
  
  // To prevent multiple triggers
  const isProcessingRef = useRef(false);

  // Initialize
  useEffect(() => {
    initAudio();
    startGame();
  }, []);

  const startGame = () => {
    const unit = getActiveUnit();
    const allItems = parseWordContent(unit.content);
    
    if (allItems.length === 0) {
      navigate('/');
      return;
    }
    // Pick 10 random words (or fewer) for the round
    const roundItems = shuffleArray(allItems).slice(0, 10);
    setGameItems(roundItems);
    setStats({ correct: 0, wrong: 0 });
    setCurrentIndex(0);
    setIsFinished(false);
    isProcessingRef.current = false;
    
    if (roundItems.length > 0) {
      setupWord(roundItems[0]);
    }
  };

  const setupWord = (item: WordItem) => {
    const word = item.term.trim();
    if (!word) return;
    
    // Create tiles including spaces if any
    const chars = word.split('');
    const tiles = chars.map((char, i) => ({
      id: `${char}-${i}-${Math.random()}`,
      char: char
    }));
    
    setScrambledLetters(shuffleArray(tiles));
    setPlacedLetters([]);
    setTimeLeft(TIME_LIMIT);
    isProcessingRef.current = false;
  };

  // Timer Countdown
  useEffect(() => {
    if (isFinished || isProcessingRef.current) return;

    // Timer interval
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 0.1;
        if (next <= 0) {
           return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentIndex, isFinished]);

  // Handle Timeout
  useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isProcessingRef.current) {
        handleTimeout();
    }
  }, [timeLeft, isFinished]);

  const handleTimeout = () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    playSound('error');
    setStats(prev => ({ ...prev, wrong: prev.wrong + 1 }));
    showToast(`Time's up! The word was: ${gameItems[currentIndex].term}`, 'error');
    
    // Small delay before next word
    setTimeout(() => {
        nextWord();
    }, 1500);
  };

  const handleTileClick = (tile: LetterTile, source: 'pool' | 'placed') => {
    if (isFinished || isProcessingRef.current) return;
    playSound('click');

    if (source === 'pool') {
      // Move from pool to placed
      setScrambledLetters(prev => prev.filter(t => t.id !== tile.id));
      const newPlaced = [...placedLetters, tile];
      setPlacedLetters(newPlaced);
      checkWord(newPlaced);
    } else {
      // Move from placed back to pool
      setPlacedLetters(prev => prev.filter(t => t.id !== tile.id));
      setScrambledLetters(prev => [...prev, tile]);
    }
  };

  const checkWord = (currentPlaced: LetterTile[]) => {
    const currentItem = gameItems[currentIndex];
    const currentWord = currentItem.term.trim();
    const attempt = currentPlaced.map(t => t.char).join('');
    
    // Only check if length matches
    if (attempt.length === currentWord.length) {
      if (attempt === currentWord) {
        handleSuccess();
      } else {
        // Wrong spelling but correct length
        playSound('error');
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    }
  };

  const handleSuccess = () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    playSound('place');
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 },
      colors: ['#4ADE80', '#22C55E']
    });
    setStats(prev => ({ ...prev, correct: prev.correct + 1 }));

    setTimeout(() => {
        nextWord();
    }, 500);
  };

  const nextWord = () => {
    if (currentIndex < gameItems.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setupWord(gameItems[nextIndex]);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    setIsFinished(true);
    playSound('win');
  };

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] w-full max-w-md mx-auto p-4">
        <div className="bg-white rounded-[2.5rem] shadow-[0_10px_0_#dcfce7] border-4 border-green-100 p-8 w-full text-center space-y-6">
           <Trophy className="w-24 h-24 text-green-400 mx-auto" />
           <h2 className="text-4xl font-title font-bold text-green-600">Round Complete!</h2>
           
           <div className="grid grid-cols-2 gap-4 py-4">
              <div className="bg-green-50 p-4 rounded-2xl border-2 border-green-100 flex flex-col items-center">
                 <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
                 <span className="text-3xl font-title font-bold text-green-600">{stats.correct}</span>
                 <span className="text-xs font-bold text-green-400 uppercase">Correct</span>
              </div>
              <div className="bg-red-50 p-4 rounded-2xl border-2 border-red-100 flex flex-col items-center">
                 <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
                 <span className="text-3xl font-title font-bold text-red-600">{stats.wrong}</span>
                 <span className="text-xs font-bold text-red-400 uppercase">Missed</span>
              </div>
           </div>

           <button 
             onClick={startGame}
             className="w-full bg-green-500 hover:bg-green-400 text-white font-title font-bold text-xl py-3 rounded-2xl shadow-[0_4px_0_#15803d] active:shadow-none active:translate-y-[4px] transition-all"
           >
             Play Again
           </button>
           <button 
             onClick={() => navigate('/')}
             className="w-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-title font-bold text-xl py-3 rounded-2xl transition-all"
           >
             Back Home
           </button>
        </div>
      </div>
    );
  }

  // Calculate timer color
  const timerColor = timeLeft < 3 ? 'text-red-500' : 'text-slate-700';
  const progressColor = timeLeft < 3 ? 'bg-red-500' : 'bg-green-400';
  
  const currentItem = gameItems[currentIndex];
  const firstLetter = currentItem?.term.trim().charAt(0) || '?';

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col p-4 items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-6">
        <button 
          onClick={() => navigate('/')}
          className="p-2 bg-white rounded-xl border-2 border-slate-100 hover:bg-slate-50 text-slate-400 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <div className="flex flex-col items-center gap-1 w-full max-w-xs mx-4">
           <div className="flex items-center gap-2 justify-center w-full">
              <Timer className={`w-6 h-6 ${timerColor}`} />
              <span className={`font-title font-bold text-3xl w-16 text-center ${timerColor}`}>
                {Math.max(0, timeLeft).toFixed(1)}s
              </span>
           </div>
           {/* Timer Bar */}
           <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
              <div 
                className={`h-full ${progressColor} transition-all duration-100 ease-linear`}
                style={{ width: `${(timeLeft / TIME_LIMIT) * 100}%` }}
              ></div>
           </div>
        </div>

        <button 
          onClick={startGame}
          className="p-2 bg-white rounded-xl border-2 border-slate-100 hover:bg-slate-50 text-green-500 transition-colors"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>

      {/* Progress Stats */}
      <div className="w-full max-w-lg mb-4 flex justify-between items-center text-sm font-bold text-slate-400 uppercase tracking-wide px-4">
         <span>Word {currentIndex + 1} of {gameItems.length}</span>
         <div className="flex gap-3">
             <span className="text-green-500 flex items-center gap-1"><CheckCircle className="w-4 h-4"/> {stats.correct}</span>
             <span className="text-red-400 flex items-center gap-1"><AlertCircle className="w-4 h-4"/> {stats.wrong}</span>
         </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 w-full max-w-3xl flex flex-col justify-center items-center gap-8">
        
        {/* Definition and Hint Area */}
        <div className="text-center w-full space-y-2">
           <h2 className="text-3xl md:text-4xl font-title font-bold text-slate-700 drop-shadow-sm min-h-[3rem] flex items-center justify-center">
             {currentItem?.definition || <span className="text-slate-300 italic text-2xl">Match the letters!</span>}
           </h2>
           
           <div className="flex items-center justify-center gap-2 mt-2">
             <div className="bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-200 flex items-center gap-2 shadow-sm">
                <Lightbulb className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                <span className="text-yellow-700 font-bold text-sm uppercase">Starts with:</span>
                <span className="w-8 h-8 flex items-center justify-center bg-white text-yellow-600 font-title font-bold text-xl rounded-lg border-2 border-yellow-100 shadow-sm">
                  {firstLetter}
                </span>
             </div>
           </div>
        </div>

        {/* Answer Box */}
        <div className={`
           flex flex-wrap justify-center gap-2 min-h-[6rem] items-center p-6 rounded-[2rem] bg-white border-4 border-slate-100 w-full shadow-sm transition-colors
           ${shake ? 'animate-shake border-red-200 bg-red-50' : ''}
        `}>
           {placedLetters.length === 0 && (
             <span className="text-slate-300 font-title font-bold text-2xl animate-pulse">Spell it quickly!</span>
           )}
           
           {placedLetters.map((tile) => (
             <button
               key={tile.id}
               onClick={() => handleTileClick(tile, 'placed')}
               className="w-12 h-14 md:w-16 md:h-20 bg-green-100 border-b-4 border-green-300 text-green-700 rounded-xl font-title font-bold text-2xl md:text-3xl shadow-sm hover:-translate-y-1 transition-transform animate-in zoom-in duration-200"
             >
               {tile.char}
             </button>
           ))}
        </div>

        {/* Letter Pool */}
        <div className="flex flex-wrap justify-center gap-3 md:gap-4 p-4 min-h-[8rem]">
           {scrambledLetters.map((tile) => (
             <button
               key={tile.id}
               onClick={() => handleTileClick(tile, 'pool')}
               className="w-12 h-14 md:w-16 md:h-20 bg-white border-b-4 border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 rounded-xl font-title font-bold text-2xl md:text-3xl shadow-sm transition-all active:border-b-0 active:translate-y-1 btn-3d"
             >
               {tile.char}
             </button>
           ))}
        </div>

      </div>

    </div>
  );
};

export default SpellingGame;