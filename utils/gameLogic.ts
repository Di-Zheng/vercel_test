import confetti from 'canvas-confetti';
import { Player } from '../types';

export const BOARD_SIZE = 10;
const WIN_CONDITION = 5;

export const checkForWin = (board: (Player | null)[], index: number, currentPlayer: Player) => {
  const x = index % BOARD_SIZE;
  const y = Math.floor(index / BOARD_SIZE);
  const directions = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: -1 }];

  const isValid = (tx: number, ty: number) => 
    tx >= 0 && tx < BOARD_SIZE && ty >= 0 && ty < BOARD_SIZE;

  for (const dir of directions) {
    let line = [index];
    // Check forward
    for (let i = 1; i < WIN_CONDITION; i++) {
      const newX = x + i * dir.x;
      const newY = y + i * dir.y;
      const newIndex = newY * BOARD_SIZE + newX;
      if (isValid(newX, newY) && board[newIndex] === currentPlayer) {
        line.push(newIndex);
      } else {
        break;
      }
    }
    // Check backward
    for (let i = 1; i < WIN_CONDITION; i++) {
      const newX = x - i * dir.x;
      const newY = y - i * dir.y;
      const newIndex = newY * BOARD_SIZE + newX;
      if (isValid(newX, newY) && board[newIndex] === currentPlayer) {
        line.push(newIndex);
      } else {
        break;
      }
    }
    if (line.length >= WIN_CONDITION) return line;
  }
  return null;
};

export const launchFireworks = () => {
  const duration = 3000;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#e74c3c', '#3498db', '#f1c40f']
    });
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#e74c3c', '#3498db', '#f1c40f']
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };
  frame();
};