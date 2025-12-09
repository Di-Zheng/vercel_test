export const BUILTIN_WORDS = [
  'get up late', 'watch TV', 'angry', 'hungry', 'go shopping', 'play games', 'park', 'my friend',
  'eat rice', 'delicious', 'clean the room', 'ride a bike', 'visit my grandparents', 'happy',
  'listen to music', 'have a picnic', 'read a book', 'sunny', 'do homework', 'supermarket',
  'play football', 'tired', 'help my mom', 'climb a mountain', 'go to the zoo', 'see animals',
  'long', 'short', 'drink water', 'buy a new toy', 'eat ice cream', 'play with my dog', 'beautiful',
  'boring', 'go swimming', 'have a big dinner', 'weekend', 'holiday', 'morning', 'afternoon',
  'evening', 'night', 'sleep', 'breakfast', 'lunch', 'dinner', 'cake', 'juice', 'water', 'family',
  'friend', 'computer', 'keyboard', 'mouse', 'screen', 'internet', 'website', 'teacher', 'student',
  'classroom', 'school', 'pencil', 'eraser', 'notebook', 'book', 'red', 'blue', 'green', 'yellow',
  'black', 'white', 'run', 'walk', 'jump', 'sing', 'dance', 'draw', 'write'
];

export const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};