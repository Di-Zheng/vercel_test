import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Save, CheckCircle, BookOpen, Wand2 } from 'lucide-react';
import { getLibraryUnits, saveLibraryUnits, parseWordContent } from '../utils/storage';
import { LibraryUnit } from '../types';
import { useToast } from '../components/Toast';

const Library: React.FC = () => {
  const { showToast } = useToast();
  const [units, setUnits] = useState<LibraryUnit[]>([]);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  
  // Load units on mount
  useEffect(() => {
    const loadedUnits = getLibraryUnits();
    setUnits(loadedUnits);
    // Select active unit or the first one by default
    const active = loadedUnits.find(u => u.isActive) || loadedUnits[0];
    if (active) {
      setSelectedUnitId(active.id);
    }
  }, []);

  const selectedUnit = units.find(u => u.id === selectedUnitId);

  // Check if content looks like it needs analysis (has bullets but no separators)
  const needsAnalysis = useMemo(() => {
    if (!selectedUnit) return false;
    const lines = selectedUnit.content.split('\n');
    // If we find lines starting with • but NOT containing ::, we need analysis
    return lines.some(line => {
      const trimmed = line.trim();
      return trimmed.startsWith('•') && !trimmed.includes('::');
    });
  }, [selectedUnit?.content]);

  const handleSaveContent = (content: string) => {
    if (!selectedUnit) return;
    const updatedUnits = units.map(u => 
      u.id === selectedUnitId ? { ...u, content } : u
    );
    setUnits(updatedUnits);
    // Auto-save to local state, but we might block persistent save if needs analysis
    saveLibraryUnits(updatedUnits);
  };

  const handleManualSave = () => {
    if (needsAnalysis) {
      showToast('Please click "Analyse" to format your text first! 🪄', 'error');
      return;
    }
    saveLibraryUnits(units);
    showToast('Saved successfully! ✅', 'success');
  };

  const handleAnalyse = () => {
    if (!selectedUnit) return;
    
    const lines = selectedUnit.content.split('\n');
    let changedCount = 0;
    
    // Regex to match: • word (pos) definition
    const pattern = /^[•\-]?\s*(.+?)\s+(\(.*\).*)$/;

    const newLines = lines.map(line => {
      const trimmed = line.trim();
      
      // Skip empty lines or lines already formatted
      if (!trimmed || trimmed.includes('::')) return line;

      const match = trimmed.match(pattern);
      if (match) {
        changedCount++;
        // match[1] is the word, match[2] is "(pos) def"
        return `${match[1].trim()} :: ${match[2].trim()}`;
      }
      return line;
    });

    if (changedCount > 0) {
      handleSaveContent(newLines.join('\n'));
      showToast(`Formatted ${changedCount} items! Ready to save. ✨`, 'success');
    } else {
      if (needsAnalysis) {
        showToast('Could not auto-format. Check if text matches: "• word (pos) def"', 'error');
      } else {
        showToast('No changes needed! 👍', 'info');
      }
    }
  };

  const handleSetActive = (id: string) => {
    const updatedUnits = units.map(u => ({
      ...u,
      isActive: u.id === id
    }));
    setUnits(updatedUnits);
    saveLibraryUnits(updatedUnits);
    setSelectedUnitId(id);
    showToast('Active Unit Updated! 🌟', 'success');
  };

  const handleCreateUnit = () => {
    const newUnit: LibraryUnit = {
      id: Date.now().toString(),
      name: `New Unit ${units.length + 1}`,
      content: '',
      isActive: false
    };
    const updatedUnits = [...units, newUnit];
    setUnits(updatedUnits);
    saveLibraryUnits(updatedUnits);
    setSelectedUnitId(newUnit.id);
    showToast('New Unit Created! 📝', 'success');
  };

  const handleDeleteUnit = (id: string) => {
    if (units.length <= 1) {
      showToast('You must keep at least one unit! 🛡️', 'error');
      return;
    }
    if (confirm('Are you sure you want to delete this unit?')) {
      const updatedUnits = units.filter(u => u.id !== id);
      // If we deleted the active or selected unit, reset to first
      if (updatedUnits.find(u => u.isActive) === undefined) {
        updatedUnits[0].isActive = true;
      }
      setUnits(updatedUnits);
      saveLibraryUnits(updatedUnits);
      setSelectedUnitId(updatedUnits[0].id);
      showToast('Unit Deleted! 🗑️', 'info');
    }
  };

  const handleNameChange = (newName: string) => {
    if (!selectedUnit) return;
    const updatedUnits = units.map(u => 
      u.id === selectedUnitId ? { ...u, name: newName } : u
    );
    setUnits(updatedUnits);
    saveLibraryUnits(updatedUnits);
  };

  const wordCount = selectedUnit ? parseWordContent(selectedUnit.content).length : 0;
  const defCount = selectedUnit ? parseWordContent(selectedUnit.content).filter(w => !!w.definition).length : 0;

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-140px)] gap-6">
      
      {/* Sidebar - Unit List */}
      <div className="w-full md:w-64 bg-white rounded-[2rem] border-4 border-yellow-100 shadow-sm flex flex-col overflow-hidden shrink-0">
        <div className="p-4 bg-yellow-50 border-b-2 border-yellow-100 flex items-center justify-between">
          <h2 className="font-title font-bold text-yellow-700 text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Library
          </h2>
          <button 
            onClick={handleCreateUnit}
            className="p-2 bg-white rounded-xl hover:bg-yellow-200 text-yellow-600 transition-colors shadow-sm border border-yellow-100"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {units.map(unit => (
            <div 
              key={unit.id}
              onClick={() => setSelectedUnitId(unit.id)}
              className={`
                p-3 rounded-xl cursor-pointer border-2 transition-all group relative
                ${selectedUnitId === unit.id 
                  ? 'bg-blue-50 border-blue-200 shadow-sm' 
                  : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-100'}
              `}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`font-bold text-sm truncate ${selectedUnitId === unit.id ? 'text-blue-600' : 'text-slate-600'}`}>
                  {unit.name}
                </span>
                {unit.isActive && <CheckCircle className="w-4 h-4 text-green-500" />}
              </div>
              <div className="text-xs text-slate-400 font-semibold flex justify-between">
                 <span>{unit.content.split('\n').filter(l => l.trim()).length} words</span>
                 {selectedUnitId === unit.id && !unit.isActive && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleSetActive(unit.id); }}
                      className="text-blue-400 hover:text-blue-600 underline decoration-dotted"
                    >
                      Set Active
                    </button>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content - Editor */}
      <div className="flex-1 bg-white rounded-[2rem] border-4 border-slate-100 shadow-sm flex flex-col overflow-hidden relative">
        {selectedUnit && (
          <>
            {/* Toolbar */}
            <div className="p-4 border-b-2 border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50">
               <div className="flex items-center gap-3 w-full sm:w-auto">
                 <input 
                   type="text" 
                   value={selectedUnit.name}
                   onChange={(e) => handleNameChange(e.target.value)}
                   className="bg-white border-2 border-slate-200 rounded-xl px-3 py-2 font-title font-bold text-xl text-slate-700 focus:border-blue-400 outline-none w-full sm:w-64"
                 />
                 {selectedUnit.isActive && (
                   <span className="px-3 py-1 bg-green-100 text-green-600 text-xs font-bold rounded-full border border-green-200 shrink-0">
                     Active Unit
                   </span>
                 )}
               </div>

               <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <div className="flex flex-col items-end mr-2 hidden lg:flex">
                     <span className="text-xs font-bold text-slate-400">{wordCount} Words</span>
                     <span className="text-xs font-bold text-slate-400">{defCount} Definitions</span>
                  </div>
                  
                  <button 
                    onClick={handleAnalyse}
                    className={`
                      p-3 rounded-xl transition-all border flex items-center gap-2 font-bold
                      ${needsAnalysis 
                        ? 'bg-purple-100 text-purple-600 border-purple-200 animate-pulse ring-2 ring-purple-200 ring-offset-1' 
                        : 'bg-purple-50 text-purple-500 hover:bg-purple-100 border-purple-100'}
                    `}
                    title="Convert '• word (pos) def' to game format"
                  >
                    <Wand2 className="w-5 h-5" />
                    <span className="hidden sm:inline">Analyse</span>
                  </button>

                  <button 
                    onClick={handleManualSave}
                    disabled={needsAnalysis}
                    className={`
                      p-3 rounded-xl transition-colors border flex items-center gap-2 font-bold
                      ${needsAnalysis 
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                        : 'bg-blue-50 text-blue-500 hover:bg-blue-100 border-blue-100 cursor-pointer'}
                    `}
                    title={needsAnalysis ? "Analyse text first!" : "Save Changes"}
                  >
                    <Save className="w-5 h-5" />
                    <span className="hidden sm:inline">Save</span>
                  </button>

                  <button 
                    onClick={() => handleDeleteUnit(selectedUnit.id)}
                    className="p-3 bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 rounded-xl transition-colors border border-red-100"
                    title="Delete Unit"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
               </div>
            </div>

            {/* Text Area */}
            <div className="flex-1 p-4 bg-white/50">
              <textarea
                value={selectedUnit.content}
                onChange={(e) => handleSaveContent(e.target.value)}
                placeholder="Enter your vocabulary list here..."
                className="w-full h-full p-6 resize-none outline-none font-body text-lg text-slate-700 leading-relaxed placeholder:text-slate-300 bg-[#FAFAFA] border-2 border-slate-100 rounded-2xl focus:border-blue-200 focus:bg-white transition-all shadow-inner"
                spellCheck={false}
              />
            </div>
          </>
        )}
        
        {!selectedUnit && (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
             <BookOpen className="w-16 h-16 mb-4" />
             <p className="font-title font-bold text-xl">Select a unit to edit</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;