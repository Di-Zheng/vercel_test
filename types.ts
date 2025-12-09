export enum Player {
  RED = 'RED',
  BLUE = 'BLUE',
}

export interface PlayerInfo {
  name: string; // Default name, can be overridden
  colorClass: string;
  shadowClass: string;
  displayColor: string;
}

export interface LibraryUnit {
  id: string;
  name: string;
  content: string; // Raw text content
  isActive: boolean; // Is this the currently selected unit for games?
}

export interface WordItem {
  term: string;
  definition?: string;
}

export const PLAYERS: Record<Player, PlayerInfo> = {
  [Player.RED]: { 
    name: 'Red Team', 
    colorClass: 'bg-gradient-to-b from-[#FF8A80] to-[#FF5252]',
    shadowClass: 'shadow-[0_4px_0_#D32F2F]',
    displayColor: '#FF5252'
  },
  [Player.BLUE]: { 
    name: 'Blue Team', 
    colorClass: 'bg-gradient-to-b from-[#80D8FF] to-[#00B0FF]',
    shadowClass: 'shadow-[0_4px_0_#0288D1]',
    displayColor: '#00B0FF'
  }
};