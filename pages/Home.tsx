import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Smile, Library, BrainCircuit, Zap } from 'lucide-react';
import { getActiveWords, getActiveDefinitions } from '../utils/storage';
import { useToast } from '../components/Toast';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleGameClick = (path: string, type: 'gomoku' | 'match' | 'spelling') => {
    const words = getActiveWords();
    if (words.length === 0) {
       showToast('Your Word Chest is empty! Add words in Library first! 📚', 'error');
       return;
    }

    if (type === 'gomoku') {
      if (words.length < 10) {
        showToast('You need at least 10 words for Gomoku! 🍎', 'error');
        return;
      }
    } else if (type === 'match') {
      const defs = getActiveDefinitions();
      if (defs.length < 4) {
        showToast('You need at least 4 definitions (Word :: Def) for Matching! 📝', 'error');
        return;
      }
    }
    navigate(path);
  };

  return (
    <div className="flex flex-col items-center py-6 space-y-12">
      
      {/* Intro Section */}
      <div className="text-center space-y-4 max-w-2xl relative">
        <div className="absolute -top-10 -left-10 text-6xl animate-bounce delay-1000 hidden md:block">🎨</div>
        <div className="absolute -bottom-5 -right-10 text-6xl animate-bounce delay-700 hidden md:block">🧩</div>
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-pink-200 text-pink-500 font-title font-bold shadow-sm mb-2 transform hover:scale-105 transition-transform cursor-default">
          <Sparkles className="w-5 h-5 fill-pink-500" /> Fun Learning Zone
        </div>
        <h2 className="text-5xl md:text-6xl font-title font-bold text-slate-800 drop-shadow-sm">
          Pick a <span className="text-blue-500 underline decoration-wavy decoration-blue-300 underline-offset-4">Game!</span>
        </h2>
        <p className="text-xl text-slate-500 font-body font-semibold">
          Get your words ready and let's play!
        </p>
        
        <div className="pt-4">
           <button 
             onClick={() => navigate('/library')}
             className="px-6 py-3 bg-white text-blue-500 border-2 border-blue-200 hover:border-blue-400 rounded-2xl font-title font-bold shadow-sm hover:shadow-md transition-all flex items-center gap-2 mx-auto"
           >
             <Library className="w-5 h-5" /> Manage Words in Library
           </button>
        </div>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
        {/* Game Card 1: Gomoku */}
        <div 
          onClick={() => handleGameClick('/gomoku', 'gomoku')}
          className="group relative h-full bg-white rounded-[2rem] border-4 border-white shadow-[0_8px_0_rgba(203,213,225,0.4)] cursor-pointer hover:-translate-y-2 hover:shadow-[0_15px_0_rgba(203,213,225,0.4)] transition-all duration-300 overflow-hidden"
        >
          <div className="absolute inset-0 border-4 border-transparent group-hover:border-yellow-400 rounded-[1.8rem] transition-colors z-10 pointer-events-none"></div>
          
          <div className="h-44 bg-yellow-100 flex items-center justify-center relative overflow-hidden group-hover:bg-yellow-200 transition-colors">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#F59E0B 2px, transparent 2px)', backgroundSize: '20px 20px' }}></div>
             <div className="relative z-10 flex gap-4 transform group-hover:scale-110 transition-transform duration-500">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-500 shadow-lg ring-4 ring-white border-2 border-red-200 flex items-center justify-center text-2xl">🍎</div>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 shadow-lg ring-4 ring-white border-2 border-blue-200 flex items-center justify-center text-2xl">🐳</div>
             </div>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-yellow-600 text-xs font-bold uppercase tracking-wider bg-yellow-100 px-3 py-1 rounded-full border border-yellow-200">Classic</span>
            </div>
            <h3 className="text-2xl font-title font-bold text-slate-800 mb-2 group-hover:text-yellow-500 transition-colors">
              Five-in-a-Row
            </h3>
            <p className="text-slate-500 font-bold mb-6 leading-relaxed">
              Connect 5 words in a line to win! Watch out for your opponent!
            </p>
            <div className="w-full py-3 bg-slate-50 rounded-xl font-title font-bold text-slate-400 text-center group-hover:bg-yellow-400 group-hover:text-white transition-colors flex items-center justify-center gap-2">
              Play Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Game Card 2: Speed Spell */}
        <div 
          onClick={() => handleGameClick('/spelling', 'spelling')}
          className="group relative h-full bg-white rounded-[2rem] border-4 border-white shadow-[0_8px_0_rgba(203,213,225,0.4)] cursor-pointer hover:-translate-y-2 hover:shadow-[0_15px_0_rgba(203,213,225,0.4)] transition-all duration-300 overflow-hidden"
        >
          <div className="absolute inset-0 border-4 border-transparent group-hover:border-green-400 rounded-[1.8rem] transition-colors z-10 pointer-events-none"></div>
          
          <div className="h-44 bg-green-100 flex items-center justify-center relative overflow-hidden group-hover:bg-green-200 transition-colors">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#22C55E 2px, transparent 2px)', backgroundSize: '20px 20px' }}></div>
             <div className="relative z-10 transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                <Zap className="w-24 h-24 text-green-500/80 fill-green-400/50" />
             </div>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-600 text-xs font-bold uppercase tracking-wider bg-green-100 px-3 py-1 rounded-full border border-green-200">Speed</span>
            </div>
            <h3 className="text-2xl font-title font-bold text-slate-800 mb-2 group-hover:text-green-500 transition-colors">
              Speed Spell
            </h3>
            <p className="text-slate-500 font-bold mb-6 leading-relaxed">
              Unscramble the letters as fast as you can! Race against the clock!
            </p>
            <div className="w-full py-3 bg-slate-50 rounded-xl font-title font-bold text-slate-400 text-center group-hover:bg-green-400 group-hover:text-white transition-colors flex items-center justify-center gap-2">
              Start Race <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Game Card 3: Definition Match */}
        <div 
          onClick={() => handleGameClick('/match', 'match')}
          className="group relative h-full bg-white rounded-[2rem] border-4 border-white shadow-[0_8px_0_rgba(203,213,225,0.4)] cursor-pointer hover:-translate-y-2 hover:shadow-[0_15px_0_rgba(203,213,225,0.4)] transition-all duration-300 overflow-hidden"
        >
          <div className="absolute inset-0 border-4 border-transparent group-hover:border-purple-400 rounded-[1.8rem] transition-colors z-10 pointer-events-none"></div>
          
          <div className="h-44 bg-purple-100 flex items-center justify-center relative overflow-hidden group-hover:bg-purple-200 transition-colors">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#9333EA 2px, transparent 2px)', backgroundSize: '20px 20px' }}></div>
             <div className="relative z-10 transform group-hover:scale-110 transition-transform duration-500">
                <BrainCircuit className="w-24 h-24 text-purple-400/80" />
             </div>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-purple-600 text-xs font-bold uppercase tracking-wider bg-purple-100 px-3 py-1 rounded-full border border-purple-200">Quiz</span>
            </div>
            <h3 className="text-2xl font-title font-bold text-slate-800 mb-2 group-hover:text-purple-500 transition-colors">
              Definition Match
            </h3>
            <p className="text-slate-500 font-bold mb-6 leading-relaxed">
              Read the definition and pick the right word! Requires definitions (::).
            </p>
            <div className="w-full py-3 bg-slate-50 rounded-xl font-title font-bold text-slate-400 text-center group-hover:bg-purple-400 group-hover:text-white transition-colors flex items-center justify-center gap-2">
              Start Quiz <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;