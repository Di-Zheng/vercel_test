import { BUILTIN_WORDS } from '../data/wordLists';
import { Player, LibraryUnit, WordItem } from '../types';

const OLD_STORAGE_KEY = 'english_game_hub_words'; // Legacy key for migration
const LIBRARY_KEY = 'english_game_hub_library';
const LEADERBOARD_KEY = 'english_game_hub_leaderboard';
const PLAYER_NAMES_KEY = 'english_game_hub_player_names';

export interface LeaderboardEntry {
  name: string;
  score: number;
}

// --- Library Management ---

export const getLibraryUnits = (): LibraryUnit[] => {
  const stored = localStorage.getItem(LIBRARY_KEY);
  let units: LibraryUnit[] = [];

  if (stored) {
    try {
      units = JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse library", e);
    }
  }

  // Migration: If no units exist, check for old data or create default
  if (units.length === 0) {
    const legacyWords = localStorage.getItem(OLD_STORAGE_KEY);
    const initialContent = legacyWords || BUILTIN_WORDS.join('\n');
    
    const defaultUnit: LibraryUnit = {
      id: 'default-unit',
      name: 'My First Unit',
      content: initialContent,
      isActive: true
    };
    units = [defaultUnit];
    saveLibraryUnits(units);
    
    // Clean up old key
    if (legacyWords) localStorage.removeItem(OLD_STORAGE_KEY);
  }

  return units;
};

export const saveLibraryUnits = (units: LibraryUnit[]) => {
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(units));
};

export const getActiveUnit = (): LibraryUnit => {
  const units = getLibraryUnits();
  return units.find(u => u.isActive) || units[0];
};

// Helper to parse "Word :: Definition" or just "Word"
export const parseWordContent = (content: string): WordItem[] => {
  return content
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => {
      const parts = line.split('::');
      if (parts.length > 1) {
        return {
          term: parts[0].trim(),
          definition: parts[1].trim()
        };
      }
      return { term: line };
    });
};

export const getActiveWords = (): string[] => {
  const unit = getActiveUnit();
  return parseWordContent(unit.content).map(item => item.term);
};

export const getActiveDefinitions = (): WordItem[] => {
  const unit = getActiveUnit();
  return parseWordContent(unit.content).filter(item => !!item.definition);
};

// --- Legacy Leaderboard & Player Storage ---

export const getLeaderboard = (): LeaderboardEntry[] => {
  const stored = localStorage.getItem(LEADERBOARD_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
};

export const updateScore = (playerName: string) => {
  const currentBoard = getLeaderboard();
  const existingEntryIndex = currentBoard.findIndex(e => e.name === playerName);
  
  if (existingEntryIndex >= 0) {
    currentBoard[existingEntryIndex].score += 1;
  } else {
    currentBoard.push({ name: playerName, score: 1 });
  }
  
  currentBoard.sort((a, b) => b.score - a.score);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(currentBoard));
  return currentBoard;
};

export const getStoredPlayerNames = (): Record<Player, string> | null => {
  const stored = localStorage.getItem(PLAYER_NAMES_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return null;
    }
  }
  return null;
};

export const savePlayerNames = (names: Record<Player, string>) => {
  localStorage.setItem(PLAYER_NAMES_KEY, JSON.stringify(names));
};