export type Category = 'javascript' | 'python' | 'algorithm' | 'html-css';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type StageType = 'knowledge' | 'fill-blank' | 'implementation';
export type LessonStatus = 'locked' | 'unlocked' | 'completed' | 'in-progress';

export interface HintLevel {
  level: 1 | 2 | 3;
  cost: 5 | 15 | 30;
  content: string;
  codeSnippet?: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface CodeBlank {
  startLine: number;
  endLine: number;
  placeholder: string;
  answer: string;
}

export interface LessonStage {
  type: StageType;
  content: string;
  starterCode: string;
  solutionCode: string;
  hints: HintLevel[];
  testCases: TestCase[];
  blanks?: CodeBlank[];
}

export interface Lesson {
  id: string;
  title: string;
  order: number;
  prerequisiteLessonIds: string[];
  stages: LessonStage[];
  points: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  category: Category;
  difficulty: Difficulty;
  estimatedHours: number;
  enrolledCount: number;
  lessons: Lesson[];
  prerequisiteCourseIds: string[];
}

export interface LessonScore {
  lessonId: string;
  stage: number;
  score: number;
  hintsUsed: number[];
  errorCount: Record<string, number>;
  completedAt: string | null;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface ErrorRecord {
  title: string;
  timestamp: string;
}

export interface UserProgress {
  userId: string;
  completedLessonIds: string[];
  inProgressLessonId: string | null;
  lessonScores: Record<string, LessonScore>;
  totalPoints: number;
  streakDays: number;
  achievements: Achievement[];
  unlockedAt: Record<string, string>;
  errorRecords: Record<string, ErrorRecord[]>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

export interface Reply {
  id: string;
  userId: string;
  userName: string;
  avatarColor: string;
  content: string;
  createdAt: string;
}

export interface Discussion {
  id: string;
  lessonId: string;
  userId: string;
  userName: string;
  avatarColor: string;
  content: string;
  codeSnippet?: string;
  likes: number;
  likedBy: string[];
  isHotSolution: boolean;
  replies: Reply[];
  createdAt: string;
}

export interface FriendlyError {
  originalError: string;
  zhTitle: string;
  zhExplanation: string;
  fixSuggestions: string[];
  relatedConcept: string;
}

export interface ExecutionResult {
  success: boolean;
  output: string[];
  errors: FriendlyError[];
  executionTime: number | null;
  testResults?: { passed: boolean; message: string }[];
}

export interface LessonAnalytics {
  lessonId: string;
  completionRate: number;
  avgScore: number;
  hintUsageCounts: number[];
  topErrors: { type: string; count: number }[];
  avgTimeSpent: number;
  title: string;
}

export interface AuthorNote {
  id: string;
  lessonId: string;
  content: string;
  createdAt: string;
  author: string;
}

export interface OptimizationFlag {
  lessonId: string;
  flagged: boolean;
  priority: 'low' | 'medium' | 'high';
  reason: string;
  updatedAt: string;
}

export interface AuthorViewState {
  notes: Record<string, AuthorNote[]>;
  flags: Record<string, OptimizationFlag>;
}
