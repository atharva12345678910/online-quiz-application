export interface Question {
  id?: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface LeaderboardEntry {
  id?: string;
  username: string;
  score: number;
  category: string;
  timestamp: any;
}

export interface UserProfile {
  uid: string;
  username: string;
  isAdmin: boolean;
}

export type QuizCategory = 'PHP' | 'Python' | 'AI/ML' | 'Cloud Computing' | 'Cyber Security';

export const CATEGORIES: QuizCategory[] = ['PHP', 'Python', 'AI/ML', 'Cloud Computing', 'Cyber Security'];
