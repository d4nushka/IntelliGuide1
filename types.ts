
export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  image?: string; // base64
  timestamp: number;
}

export interface QuizResult {
  id: string;
  topic: string;
  score: number;
  totalQuestions: number;
  date: string; // ISO String
  difficulty: Difficulty;
}

export interface UserProfile {
  name: string;
  email: string;
  streak: number;
  lastActiveDate?: string; // ISO String
  avatar?: string;
  quizHistory: QuizResult[];
}

export interface CourseRecommendation {
  title: string;
  provider: string;
  description: string;
  isPaid: boolean;
}

export interface Hackathon {
  name: string;
  focusArea: string;
  description: string;
}

export interface Trend {
  topic: string;
  description: string;
}

export interface ProjectIdea {
  title: string;
  difficulty: string;
  description: string;
  technologies: string[];
}

export interface DashboardInsights {
  domainAnalysis: string;
  suggestedQuizTopics: string[];
  freeCourses: CourseRecommendation[];
  paidCourses: CourseRecommendation[];
  hackathons: Hackathon[];
  globalTrends: Trend[];
  projects: ProjectIdea[];
}

export interface Note {
  id: string;
  content: string;
  timestamp: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation: string;
}

export interface Quiz {
  title: string;
  questions: QuizQuestion[];
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  difficulty: Difficulty;
}
