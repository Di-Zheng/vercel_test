import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Trophy } from 'lucide-react';
import { getActiveDefinitions } from '../utils/storage';
import { WordItem } from '../types';
import { shuffleArray } from '../data/wordLists';
import { initAudio, playSound } from '../utils/sound';
import { useToast } from '../components/Toast';
import confetti from 'canvas-confetti';

interface MatchItem {
  id: string;
  text: string;
  type: 'word' | 'definition';
  pairId: string; // The ID of its matching partner's text
}

interface Connection {
  from: string; // ID of word item
  to: string; // ID of def item
  status: 'correct' | 'wrong';
}

const MatchGame: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  // Game Data
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  
  // Interaction State
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<'loading' | 'playing' | 'finished'>('loading');
  const [score, setScore] = useState(0);

  // Refs for Line Drawing
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Initialize
  useEffect(() => {
    initAudio();
    startRound();
  }, []);

  const startRound = () => {
    const allDefs = getActiveDefinitions();
    if (allDefs.length < 4) {
      showToast('Need at least 4 defined words! Check Library.', 'error');
      navigate('/');
      return;
    }

    // Pick 5 random pairs (or fewer if not enough)
    const roundSize = Math.min(5, allDefs.length);
    const roundPairs = shuffleArray(allDefs).slice(0, roundSize);

    // Create Left Column (Words)
    const left: MatchItem[] = roundPairs.map((item, idx) => ({
      id: `word-${idx}`,
      text: item.term,
      type: 'word',
      pairId: item.definition! 
    }));

    // Create Right Column (Definitions)
    const right: MatchItem[] = shuffleArray(roundPairs).map((item, idx) => ({
      id: `def-${idx}`,
      text: item.definition!,
      type: 'definition',
      pairId: item.term
    }));

    setLeftItems(left);
    setRightItems(right);
    setConnections([]);
    setSelectedLeftId(null);
    setScore(0);
    setGameState('playing');
  };

  const handleItemClick = (item: MatchItem) => {
    if (gameState !== 'playing') return;
    
    // Check if already matched
    const isMatched = connections.some(c => 
      c.from === item.id || c.to === item.id
    );
    if (isMatched) return;

    if (item.type === 'word') {
      // Select Word
      playSound('click');
      setSelectedLeftId(item.id);
    } else {
      // Select Definition (Try Match)
      if (!selectedLeftId) {
        showToast('Select a word on the left first!', 'info');
        return;
      }
      
      checkMatch(selectedLeftId, item);
    }
  };

  const checkMatch = (wordId: string, defItem: MatchItem) => {
    const wordItem = leftItems.find(i => i.id === wordId);
    if (!wordItem) return;

    const isCorrect = wordItem.pairId === defItem.text; // Basic check: word's pair ID (def text) matches def item's text

    // Optimistic UI update
    const newConnection: Connection = {
      from: wordId,
      to: defItem.id,
      status: isCorrect ? 'correct' : 'wrong'
    };
    
    setConnections(prev => [...prev, newConnection]);
    setSelectedLeftId(null);

    if (isCorrect) {
      playSound('place');
      setScore(s => s + 1);
      confetti({
        particleCount: 20,
        spread: 40,
        origin: { y: 0.6 }
      });
      
      // Check Win Condition
      const correctCount = connections.filter(c => c.status === 'correct').length + 1;
      if (correctCount === leftItems.length) {
        setTimeout(() => {
          playSound('win');
          setGameState('finished');
          launchFinale();
        }, 500);
      }
    } else {
      playSound('error');
      // Remove wrong connection after delay
      setTimeout(() => {
        setConnections(prev => prev.filter(c => c.from !== wordId || c.to !== defItem.id));
      }, 800);
    }
  };

  const launchFinale = () => {
    const duration = 2000;
    const end = Date.now() + duration;
    const frame = () => {
        confetti({ particleCount: 5, spread: 60, origin: { x: Math.random(), y: 0.6 } });
        if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  // Render SVG Lines
  const renderLines = () => {
    if (!containerRef.current) return null;
    
    // We need to delay calculation to ensure DOM is rendered, but for React updates we can calculate on render 
    // if we store ref positions. However, safer to re-calc on each render if refs are stable.
    
    return connections.map((conn, idx) => {
      const fromEl = itemRefs.current.get(conn.from);
      const toEl = itemRefs.current.get(conn.to);
      
      if (!fromEl || !toEl) return null;

      const containerRect = containerRef.current!.getBoundingClientRect();
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();

      const x1 = fromRect.right - containerRect.left;
      const y1 = fromRect.top + fromRect.height / 2 - containerRect.top;
      const x2 = toRect.left - containerRect.left;
      const y2 = toRect.top + toRect.height / 2 - containerRect.top;

      const color = conn.status === 'correct' ? '#4ADE80' : '#EF4444'; // green-400 : red-500

      return (
        <g key={`${conn.from}-${conn.to}`}>
          <path
            d={`M ${x1} ${y1} C ${x1 + 50} ${y1}, ${x2 - 50} ${y2}, ${x2} ${y2}`}
            stroke={color}
            strokeWidth="4"
            fill="none"
            className="drop-shadow-sm transition-all duration-300"
            strokeDasharray={conn.status === 'wrong' ? '5,5' : 'none'}
          />
          <circle cx={x1} cy={y1} r="4" fill={color} />
          <circle cx={x2} cy={y2} r="4" fill={color} />
        </g>
      );
    });
  };

  // Helper to store refs
  const setRef = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) itemRefs.current.set(id, el);
    else itemRefs.current.delete(id);
  };

  // Rerender trigger for line positions on resize
  const [, setTick] = useState(0);
  useEffect(() => {
    const handleResize = () => setTick(t => t + 1);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);


  if (gameState === 'finished') {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] w-full max-w-md mx-auto p-4">
        <div className="bg-white rounded-[2.5rem] shadow-[0_10px_0_#e9d5ff] border-4 border-purple-100 p-8 w-full text-center space-y-6">
           <Trophy className="w-24 h-24 text-purple-400 mx-auto" />
           <h2 className="text-4xl font-title font-bold text-purple-600">Matched All!</h2>
           <p className="text-slate-500 font-bold">Excellent job connecting words!</p>
           <button 
             onClick={startRound}
             className="w-full bg-purple-500 hover:bg-purple-400 text-white font-title font-bold text-xl py-3 rounded-2xl shadow-[0_4px_0_#9333ea] active:shadow-none active:translate-y-[4px] transition-all"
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

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => navigate('/')}
          className="p-2 bg-white rounded-xl border-2 border-slate-100 hover:bg-slate-50 text-slate-400 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-title font-bold text-purple-600">Connect the Pairs</h2>
        <button 
          onClick={startRound}
          className="p-2 bg-white rounded-xl border-2 border-slate-100 hover:bg-slate-50 text-purple-500 transition-colors"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>

      {/* Game Area */}
      <div className="relative flex-1 bg-white rounded-[2.5rem] shadow-[0_8px_0_#f3e8ff] border-4 border-purple-50 p-6 md:p-10 flex gap-8 md:gap-20 justify-between items-center overflow-hidden select-none">
        
        {/* SVG Overlay */}
        <div className="absolute inset-0 pointer-events-none z-10" ref={containerRef}>
          <svg className="w-full h-full overflow-visible">
            {renderLines()}
            {/* Draw active line if selected */}
            {selectedLeftId && itemRefs.current.get(selectedLeftId) && (
               <ActiveLine 
                 startEl={itemRefs.current.get(selectedLeftId)!} 
                 containerRef={containerRef} 
               />
            )}
          </svg>
        </div>

        {/* Left Column (Words) */}
        <div className="flex flex-col gap-6 w-1/3 z-20">
          {leftItems.map(item => {
             const isSelected = selectedLeftId === item.id;
             const conn = connections.find(c => c.from === item.id);
             const isMatched = !!conn;
             const status = conn?.status;

             return (
              <button
                key={item.id}
                ref={setRef(item.id)}
                onClick={() => handleItemClick(item)}
                disabled={isMatched}
                className={`
                  p-4 md:p-6 rounded-2xl border-4 font-title font-bold text-lg md:text-xl text-center transition-all duration-300
                  ${isMatched && status === 'correct' ? 'bg-green-100 border-green-300 text-green-700 opacity-80' : ''}
                  ${isMatched && status === 'wrong' ? 'bg-red-100 border-red-300 text-red-700 animate-shake' : ''}
                  ${isSelected ? 'bg-purple-100 border-purple-400 text-purple-700 scale-105 shadow-md ring-4 ring-purple-100' : ''}
                  ${!isMatched && !isSelected ? 'bg-slate-50 border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-white hover:scale-105 cursor-pointer btn-3d' : ''}
                `}
              >
                {item.text}
              </button>
             );
          })}
        </div>

        {/* Right Column (Definitions) */}
        <div className="flex flex-col gap-6 w-2/3 z-20">
          {rightItems.map(item => {
             const conn = connections.find(c => c.to === item.id);
             const isMatched = !!conn;
             const status = conn?.status;

             return (
              <button
                key={item.id}
                ref={setRef(item.id)}
                onClick={() => handleItemClick(item)}
                disabled={isMatched}
                className={`
                  p-4 md:p-6 rounded-2xl border-4 font-body font-bold text-md md:text-lg text-left transition-all duration-300 leading-tight
                  ${isMatched && status === 'correct' ? 'bg-green-100 border-green-300 text-green-700 opacity-80' : ''}
                  ${isMatched && status === 'wrong' ? 'bg-red-100 border-red-300 text-red-700 animate-shake' : ''}
                  ${!isMatched ? 'bg-slate-50 border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-white hover:scale-[1.02] cursor-pointer btn-3d' : ''}
                `}
              >
                {item.text}
              </button>
             );
          })}
        </div>
      </div>
    </div>
  );
};

// Component to draw the line following mouse (Visual flair)
const ActiveLine: React.FC<{ startEl: HTMLElement, containerRef: React.RefObject<HTMLDivElement> }> = ({ startEl, containerRef }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [containerRef]);

  if (!containerRef.current) return null;
  
  const startRect = startEl.getBoundingClientRect();
  const containerRect = containerRef.current.getBoundingClientRect();
  
  const x1 = startRect.right - containerRect.left;
  const y1 = startRect.top + startRect.height / 2 - containerRect.top;

  return (
    <path
      d={`M ${x1} ${y1} C ${x1 + 50} ${y1}, ${mousePos.x - 50} ${mousePos.y}, ${mousePos.x} ${mousePos.y}`}
      stroke="#A855F7" 
      strokeWidth="4"
      fill="none"
      strokeDasharray="5,5"
      className="opacity-50 pointer-events-none"
    />
  );
};

export default MatchGame;