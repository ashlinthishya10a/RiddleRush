import { Riddle, RiddleDifficulty } from '../types';

export interface BoardCell {
  number: number;
  type: RiddleDifficulty | 'Normal' | 'Start' | 'End';
  name: string;
  icon?: string;
}

export const BOARD_CELLS: BoardCell[] = [
  { number: 1, type: 'Start', name: 'Starting Gate' },
  { number: 2, type: 'Medium', name: 'Cryptic Path' },
  { number: 3, type: 'Easy', name: 'Logic Lane' },
  { number: 4, type: 'Special', name: 'Double Point Zone' },
  { number: 5, type: 'Hard', name: 'Turing Pit' },
  { number: 6, type: 'Medium', name: 'Binary Bridge' },
  { number: 7, type: 'Easy', name: 'Boolean Alley' },
  { number: 8, type: 'Special', name: 'Mystery Vault' },
  { number: 9, type: 'Hard', name: 'Cyber Labyrinth' },
  { number: 10, type: 'Medium', name: 'Stack Overflow' },
  { number: 11, type: 'Easy', name: 'Bitwise Bend' },
  { number: 12, type: 'Special', name: 'Warp Portal' },
  { number: 13, type: 'Hard', name: 'Fibonacci Forest' },
  { number: 14, type: 'Medium', name: 'Recursive Ravine' },
  { number: 15, type: 'Easy', name: 'Pixel Path' },
  { number: 16, type: 'Special', name: 'Fortune Wheel' },
  { number: 17, type: 'Hard', name: 'Compiler Dungeon' },
  { number: 18, type: 'Medium', name: 'Asymptotic Ascent' },
  { number: 19, type: 'Easy', name: 'Data Stream' },
  { number: 20, type: 'Special', name: 'Quantum Leap' },
  { number: 21, type: 'Hard', name: 'Singularity Peak' },
  { number: 22, type: 'Medium', name: 'Algorithm Abyss' },
  { number: 23, type: 'Easy', name: 'Heuristic Hills' },
  { number: 24, type: 'End', name: 'Victory Arch' },
];

export const SAMPLE_RIDDLES: Omit<Riddle, 'category' | 'usedInCurrentGame' | 'timesAsked' | 'timesCorrect' | 'timesWrong'>[] = [
  {
    id: 'e1',
    difficulty: 'Easy',
    question: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
    answer: "An Echo",
    points: 10
  },
  {
    id: 'e2',
    difficulty: 'Easy',
    question: "What has keys but can't open a single lock?",
    answer: "A Piano (or Keyboard)",
    points: 10
  },
  {
    id: 'e3',
    difficulty: 'Easy',
    question: "The more of them you take, the more you leave behind. What are they?",
    answer: "Footsteps",
    points: 10
  },
  {
    id: 'm1',
    difficulty: 'Medium',
    question: "A doctor and a bus driver are both in love with the same woman, Sarah. The bus driver had to go on a long bus trip that would last a week. Before he left, he gave Sarah seven apples. Why?",
    answer: "An apple a day keeps the doctor away!",
    points: 20
  },
  {
    id: 'm2',
    difficulty: 'Medium',
    question: "What is thirty feet long, has two eyes, and eats garbage?",
    answer: "A Garbage Truck (or Dump Truck)",
    points: 20
  },
  {
    id: 'm3',
    difficulty: 'Medium',
    question: "A man stands on one side of a river, his dog on the other. The man calls his dog, who immediately crosses the river without getting wet and without using a bridge or a boat. How did the dog do it?",
    answer: "The river was frozen",
    points: 20
  },
  {
    id: 'h1',
    difficulty: 'Hard',
    question: "I have keys but open no locks. I have space but no room. You can enter but can't go outside. What am I?",
    answer: "A Keyboard",
    points: 30
  },
  {
    id: 'h2',
    difficulty: 'Hard',
    question: "What is black when you buy it, red when you use it, and gray when you throw it away?",
    answer: "Charcoal",
    points: 30
  },
  {
    id: 'h3',
    difficulty: 'Hard',
    question: "First you eat me, then you get eaten. What am I?",
    answer: "A Fishhook",
    points: 30
  },
  {
    id: 's1',
    difficulty: 'Special',
    question: "A prisoner is forced to choose between three rooms. The first is full of raging fires. The second is full of assassins with loaded guns. The third is full of lions who haven't eaten in three years. Which room is the safest?",
    answer: "The third room (Lions that haven't eaten in three years are dead)",
    points: 40
  },
  {
    id: 's2',
    difficulty: 'Special',
    question: "If you have me, you want to share me. If you share me, you haven't got me. What am I?",
    answer: "A Secret",
    points: 40
  }
];
