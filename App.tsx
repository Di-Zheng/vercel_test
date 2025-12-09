import React from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import GomokuGame from './pages/GomokuGame';
import Library from './pages/Library';
import MatchGame from './pages/MatchGame';
import SpellingGame from './pages/SpellingGame';
import { ToastProvider } from './components/Toast';
import { Gamepad2, Star, Library as LibraryIcon } from 'lucide-react';

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link to={to} className={`
      flex items-center gap-2 px-4 py-2 rounded-full font-title font-bold transition-all
      ${isActive 
        ? 'bg-white text-yellow-600 shadow-sm' 
        : 'text-yellow-800 hover:bg-yellow-400/30'}
    `}>
      {icon}
      <span>{label}</span>
    </Link>
  );
};

const AppContent: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col font-body text-slate-700">
      {/* Playful Header */}
      <header className="bg-yellow-300 border-b-4 border-yellow-400 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 cursor-pointer group select-none">
            <div className="relative">
              <div className="absolute inset-0 bg-white rounded-2xl rotate-6 group-hover:rotate-12 transition-transform"></div>
              <div className="relative p-3 bg-white rounded-2xl border-4 border-blue-400 shadow-[4px_4px_0_rgba(0,0,0,0.1)] group-hover:-translate-y-1 transition-transform">
                <Gamepad2 className="w-8 h-8 text-blue-500" strokeWidth={3} />
              </div>
            </div>
            <div className="flex flex-col ml-2">
              <h1 className="text-3xl font-title font-bold text-white drop-shadow-[2px_2px_0_rgba(0,0,0,0.2)] tracking-wide leading-none stroke-black" style={{ textShadow: '3px 3px 0px #FF9F1C' }}>
                Word<span className="text-white">Play</span>
              </h1>
            </div>
          </Link>
          
          <nav className="flex items-center gap-2">
             <NavLink to="/library" icon={<LibraryIcon className="w-5 h-5" />} label="Library" />
             <Link to="/" className="hidden md:flex bg-white/30 px-4 py-2 rounded-full font-title font-bold text-yellow-700 items-center gap-2 border-2 border-yellow-400/50 ml-2 hover:bg-white/60 transition-colors cursor-pointer group hover:scale-105 transform duration-200">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)] animate-pulse" />
                <span className="text-yellow-800 group-hover:text-yellow-900">Let's Play!</span>
             </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/gomoku" element={<GomokuGame />} />
          <Route path="/match" element={<MatchGame />} />
          <Route path="/spelling" element={<SpellingGame />} />
        </Routes>
      </main>

      <footer className="text-center p-8">
        <div className="inline-block px-6 py-3 bg-white rounded-full border-2 border-slate-100 shadow-sm">
          <span className="text-slate-400 font-title font-bold text-sm">
            Have Fun & Learn English! • 🎈
          </span>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ToastProvider>
      <Router>
        <AppContent />
      </Router>
    </ToastProvider>
  );
};

export default App;