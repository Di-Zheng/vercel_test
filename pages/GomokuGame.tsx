import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Trophy, User, Play, Settings, Star } from 'lucide-react';
import Modal from '../components/Modal';
import { Player, PLAYERS } from '../types';
import { shuffleArray } from '../data/wordLists';
import { getActiveWords, updateScore, getLeaderboard, LeaderboardEntry, getStoredPlayerNames, savePlayerNames } from '../utils/storage';
import { initAudio, playSound } from '../utils/sound';
import { BOARD_SIZE, checkForWin, launchFireworks } from '../utils/gameLogic';
import { useToast } from '../components/Toast';

const GomokuGame: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  // App State
  const [isInitialized, setIsInitialized] = useState(false);
  const [gamePhase, setGamePhase] = useState<'setup' | 'playing'>('setup');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Setup State
  const [playerNames, setPlayerNames] = useState({
    [Player.RED]: '',
    [Player.BLUE]: ''
  });

  // Game Play State
  const [boardWords, setBoardWords] = useState<string[]>([]);
  const [board, setBoard] = useState<(Player | null)[]>(Array(BOARD_SIZE * BOARD_SIZE).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.RED);
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);

  // Modal States
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);

  // Initialize
  useEffect(() => {
    const init = async () => {
      await initAudio();
      setLeaderboard(getLeaderboard());
      const storedNames = getStoredPlayerNames();
      if (storedNames) {
        setPlayerNames(storedNames);
      }
      setIsInitialized(true);
    };
    init();
  }, []);

  const handleStartGame = () => {
    const finalRedName = playerNames[Player.RED].trim() || "Red";
    const finalBlueName = playerNames[Player.BLUE].trim() || "Blue";

    if (finalRedName.toLowerCase() === finalBlueName.toLowerCase()) {
      showToast('Oops! Use different names please! 👯', 'error');
      return;
    }

    const finalNames = {
      [Player.RED]: finalRedName,
      [Player.BLUE]: finalBlueName
    };

    setPlayerNames(finalNames);
    savePlayerNames(finalNames);

    const storedWords = getActiveWords();
    if (storedWords.length === 0) {
      showToast('The Word Chest is empty! Go back and add some! 🗝️', 'error');
      return;
    }

    // Shuffle
    const totalCells = BOARD_SIZE * BOARD_SIZE;
    let fullBoardList: string[] = [];
    while (fullBoardList.length < totalCells) {
      fullBoardList = [...fullBoardList, ...storedWords];
    }
    fullBoardList = shuffleArray(fullBoardList.slice(0, totalCells));
    
    setBoardWords(fullBoardList);
    setBoard(Array(totalCells).fill(null));
    setCurrentPlayer(Player.RED);
    setWinningCells([]);
    setIsGameOver(false);
    setShowWinModal(false);
    setActiveCellIndex(null);
    setGamePhase('playing');
    playSound('click');
  };

  const handleReset = () => handleStartGame();
  const handleFullReset = () => setGamePhase('setup');

  const handleCellClick = (index: number) => {
    if (isGameOver) return;
    if (board[index] !== null) {
      showToast('Someone is already there! Try another spot! 🚧', 'error');
      playSound('error');
      return;
    }
    setActiveCellIndex(index);
  };

  const handleAnswer = (correct: boolean) => {
    if (activeCellIndex === null) return;

    if (correct) {
      playSound('place');
      const newBoard = [...board];
      newBoard[activeCellIndex] = currentPlayer;
      setBoard(newBoard);

      const winLine = checkForWin(newBoard, activeCellIndex, currentPlayer);
      
      if (winLine) {
        setWinningCells(winLine);
        setIsGameOver(true);
        playSound('win');
        launchFireworks();
        const winnerName = playerNames[currentPlayer];
        const newLeaderboard = updateScore(winnerName);
        setLeaderboard(newLeaderboard);
        setTimeout(() => setShowWinModal(true), 800);
      } else if (!newBoard.includes(null)) {
        setIsGameOver(true);
        setShowWinModal(true);
      } else {
        setCurrentPlayer(prev => prev === Player.RED ? Player.BLUE : Player.RED);
      }
    } else {
      playSound('error');
      showToast('Wrong answer! Turn skipped! 🙈', 'info');
      setCurrentPlayer(prev => prev === Player.RED ? Player.BLUE : Player.RED);
    }
    setActiveCellIndex(null);
  };

  if (!isInitialized) {
    return <div className="flex items-center justify-center h-screen text-blue-400 font-title text-2xl animate-bounce">Loading... 🎈</div>;
  }

  // --- SETUP PHASE ---
  if (gamePhase === 'setup') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] w-full max-w-lg mx-auto p-4">
         <div className="bg-white rounded-[2.5rem] shadow-[0_10px_0_#e2e8f0] border-4 border-slate-100 p-8 w-full relative overflow-hidden">
            {/* Decorative background circle */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-100 rounded-full opacity-50 z-0"></div>
            <div className="absolute bottom-10 -left-10 w-20 h-20 bg-blue-100 rounded-full opacity-50 z-0"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-center gap-3 mb-8">
                <div className="bg-yellow-400 p-3 rounded-2xl shadow-sm rotate-3">
                  <Settings className="w-8 h-8 text-white" strokeWidth={3} />
                </div>
                <h1 className="text-3xl font-title font-bold text-slate-800 tracking-wide">Game Setup</h1>
              </div>
              
              <div className="space-y-6">
                <div className="group">
                  <label className="block text-sm font-bold text-red-400 mb-2 ml-1">Team Red Name</label>
                  <input 
                    type="text" 
                    value={playerNames[Player.RED]}
                    onChange={(e) => setPlayerNames(prev => ({...prev, [Player.RED]: e.target.value}))}
                    placeholder="e.g. Red Rabbits"
                    className="w-full bg-red-50 border-2 border-red-100 rounded-2xl px-5 py-4 text-slate-700 font-title font-bold text-lg focus:border-red-400 focus:bg-white outline-none transition-all placeholder:text-red-200"
                  />
                </div>

                <div className="group">
                  <label className="block text-sm font-bold text-blue-400 mb-2 ml-1">Team Blue Name</label>
                  <input 
                    type="text" 
                    value={playerNames[Player.BLUE]}
                    onChange={(e) => setPlayerNames(prev => ({...prev, [Player.BLUE]: e.target.value}))}
                    placeholder="e.g. Blue Bears"
                    className="w-full bg-blue-50 border-2 border-blue-100 rounded-2xl px-5 py-4 text-slate-700 font-title font-bold text-lg focus:border-blue-400 focus:bg-white outline-none transition-all placeholder:text-blue-200"
                  />
                </div>

                <button 
                  onClick={handleStartGame}
                  className="w-full mt-6 bg-green-500 hover:bg-green-400 text-white font-title font-bold text-2xl py-4 rounded-2xl shadow-[0_6px_0_#15803d] active:shadow-none active:translate-y-[6px] transition-all flex items-center justify-center gap-3 btn-3d"
                >
                  Start Game! <Play className="w-6 h-6 fill-current" />
                </button>
                
                <button 
                  onClick={() => navigate('/')} 
                  className="w-full text-slate-400 font-bold py-2 hover:text-slate-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
         </div>
      </div>
    );
  }

  // --- PLAYING PHASE ---
  return (
    <div className="flex flex-col lg:flex-row h-full gap-8 items-center lg:items-start justify-center p-2">
      {/* Sidebar */}
      <div className="w-full lg:w-80 flex flex-col gap-6 order-2 lg:order-1 h-[600px]">
        
        {/* Game Info Card */}
        <div className="bg-white p-6 rounded-[2rem] shadow-[0_8px_0_#f1f5f9] border-4 border-slate-50">
          <button 
            onClick={() => navigate('/')} 
            className="text-slate-400 hover:text-slate-600 flex items-center gap-2 transition-colors text-sm font-bold mb-6"
          >
            <ArrowLeft className="w-5 h-5 bg-slate-100 rounded-full p-1" /> Back to Home
          </button>
          
          <div className="flex flex-col items-center w-full mb-6">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Current Turn</div>
            <div 
              className="px-6 py-2 rounded-xl text-2xl font-title font-bold animate-pulse shadow-sm border-2 border-white"
              style={{ 
                backgroundColor: currentPlayer === Player.RED ? '#FFEBEE' : '#E1F5FE',
                color: PLAYERS[currentPlayer].displayColor 
              }}
            >
              {playerNames[currentPlayer]}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleReset}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 border-b-4 border-slate-200 active:border-b-0 active:translate-y-1 btn-3d"
            >
              <RefreshCw className="w-4 h-4" /> Restart
            </button>
            <button 
              onClick={handleFullReset}
              className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 border-b-4 border-yellow-200 active:border-b-0 active:translate-y-1 btn-3d"
            >
              <Settings className="w-4 h-4" /> Setup
            </button>
          </div>
        </div>

        {/* Leaderboard Card */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_0_#f1f5f9] border-4 border-slate-50 flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="p-5 border-b-2 border-slate-100 flex items-center gap-2 bg-yellow-50">
            <div className="p-1.5 bg-yellow-400 rounded-lg shadow-sm">
              <Trophy className="w-4 h-4 text-white fill-white" />
            </div>
            <h3 className="font-title font-bold text-slate-700 text-lg">Hall of Fame</h3>
          </div>
          <div className="overflow-y-auto p-4 flex-1">
            {leaderboard.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-300">
                 <span className="font-bold">No winners yet! 🏆</span>
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((entry, idx) => (
                  <div key={`${entry.name}-${idx}`} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                       <div className={`
                         w-8 h-8 rounded-full flex items-center justify-center font-title font-bold text-sm border-2
                         ${idx === 0 ? 'bg-yellow-100 text-yellow-600 border-yellow-200' : 
                           idx === 1 ? 'bg-slate-200 text-slate-600 border-slate-300' : 
                           idx === 2 ? 'bg-orange-100 text-orange-600 border-orange-200' : 
                           'bg-white text-slate-400 border-slate-100'}
                       `}>
                         {idx + 1}
                       </div>
                       <span className="font-bold text-slate-700">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-100 shadow-sm">
                       <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                       <span className="font-bold text-slate-600 text-sm">{entry.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="order-1 lg:order-2 bg-[#FFF8E1] p-4 rounded-[2rem] shadow-[0_12px_0_rgba(0,0,0,0.1)] border-8 border-white aspect-square w-full max-w-[95vw] md:max-w-2xl shrink-0 relative">
        <div className="grid grid-cols-10 grid-rows-10 gap-1 md:gap-2 h-full w-full">
          {board.map((cellOwner, index) => {
            const word = boardWords[index];
            const isWinning = winningCells.includes(index);
            
            return (
              <div
                key={index}
                onClick={() => handleCellClick(index)}
                className={`
                  relative cursor-pointer select-none flex items-center justify-center w-full h-full rounded-lg md:rounded-xl transition-all duration-200
                  ${!cellOwner 
                    ? 'bg-white hover:scale-110 hover:shadow-lg hover:z-10 hover:bg-blue-50 border-2 border-[#EAD8B1]' 
                    : 'bg-white/50 border-2 border-[#EAD8B1]'}
                  ${isWinning ? 'animate-bounce bg-yellow-200 border-yellow-400 z-20' : ''}
                `}
              >
                {!cellOwner && (
                  <span className="text-[10px] md:text-xs text-center leading-tight break-words text-slate-600 font-bold px-0.5 select-none">
                    {word}
                  </span>
                )}
                
                {cellOwner && (
                  <div 
                    className={`
                      w-[80%] h-[80%] rounded-full shadow-lg
                      ${PLAYERS[cellOwner].colorClass}
                      animate-in zoom-in duration-300
                      border-2 border-white/40
                      relative
                    `}
                  >
                     {/* Shine effect */}
                     <div className="absolute top-1 right-2 w-2 h-2 bg-white/40 rounded-full"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Challenge Modal */}
      <Modal isOpen={activeCellIndex !== null}>
        <div className="text-center space-y-6">
          <div className="inline-block px-4 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold uppercase tracking-wider">
             Verify Word
          </div>
          
          <div className="py-8 px-4 bg-slate-50 rounded-2xl border-4 border-dashed border-slate-200">
             <h3 className="text-3xl md:text-5xl font-title font-bold text-slate-700 break-words drop-shadow-sm">
                {activeCellIndex !== null && boardWords[activeCellIndex]}
             </h3>
          </div>

          <p className="text-slate-400 font-bold">Did the player get it right?</p>

          <div className="flex gap-4 justify-center pt-2">
            {/* Buttons Swapped: Correct on Left, Incorrect on Right. No Emojis in Text. */}
            <button
              onClick={() => handleAnswer(true)}
              className="flex-1 bg-green-500 border-b-4 border-green-700 text-white hover:bg-green-400 font-title font-bold text-xl py-3 rounded-xl shadow-lg transition-all active:border-b-0 active:translate-y-1"
            >
              Yes
            </button>
            <button
              onClick={() => handleAnswer(false)}
              className="flex-1 bg-white border-b-4 border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 font-title font-bold text-xl py-3 rounded-xl transition-all active:border-b-0 active:translate-y-1"
            >
              No
            </button>
          </div>
        </div>
      </Modal>

      {/* Win Modal */}
      <Modal isOpen={showWinModal} title="Game Over!">
         <div className="text-center space-y-8">
            {winningCells.length > 0 ? (
               <div className="space-y-4 py-2">
                 <div className="w-24 h-24 mx-auto bg-yellow-100 rounded-full flex items-center justify-center mb-4 animate-bounce border-4 border-yellow-200">
                   <Trophy className="w-12 h-12 text-yellow-500 fill-yellow-500" />
                 </div>
                 <h2 
                   className="text-4xl font-title font-bold"
                   style={{ color: PLAYERS[currentPlayer].displayColor }}
                 >
                   {playerNames[currentPlayer]} Wins! 🎉
                 </h2>
                 <p className="text-slate-400 font-bold">+1 Point Added to Scoreboard</p>
               </div>
            ) : (
              <h2 className="text-3xl font-title font-bold text-slate-700">It's a Draw! 🤝</h2>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 bg-blue-500 hover:bg-blue-400 border-b-4 border-blue-700 text-white font-title font-bold text-lg py-3 rounded-xl transition-all active:border-b-0 active:translate-y-1"
              >
                Play Again
              </button>
              <button
                onClick={() => navigate('/')}
                className="flex-1 bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-slate-500 font-bold text-lg py-3 rounded-xl transition-all active:border-b-0 active:translate-y-1"
              >
                Exit
              </button>
            </div>
         </div>
      </Modal>

    </div>
  );
};

export default GomokuGame;