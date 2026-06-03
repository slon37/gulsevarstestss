export interface QuestionItem {
  num: number;
  text?: string;
  type: string;
}

export interface QuestionGroup {
  range: [number, number];
  instruction: string;
  type: string;
  items: QuestionItem[];
}

export interface Passage {
  number: number;
  title: string;
  text: string;
  questions: QuestionGroup[];
}

export interface AnswerEntry {
  answer: string;
  hint?: string;
}

export interface DayData {
  day: number;
  testGroup: number;
  passages: Passage[];
  answers: Record<string, AnswerEntry>;
}

export interface WordEntry {
  num: number;
  word: string;
  pos: string;
  definition: string;
  example: string;
}

export interface WordListGroup {
  day: number;
  passage: number;
  title: string;
  words: WordEntry[];
}

export interface ChallengeData {
  title: string;
  subtitle: string;
  totalDays: number;
  days: DayData[];
  wordLists: WordListGroup[];
}

export interface DayProgress {
  completed: boolean;
  answers: Record<string, string>;
  checked: Record<string, boolean>;
  timeSpent: number;
}

export type ProgressMap = Record<string, DayProgress>;
