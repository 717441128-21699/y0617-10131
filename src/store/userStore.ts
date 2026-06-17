import { create } from 'zustand';
import type { User, UserProgress, LessonScore } from '../types';
import { defaultUser, defaultProgress } from '../data/mockData';
import { saveToStorage, loadFromStorage } from '../utils/storage';

interface UserState {
  user: User;
  progress: UserProgress;
  login: () => void;
  useHint: (lessonId: string, level: 1 | 2 | 3, cost: 5 | 15 | 30) => void;
  updateStageProgress: (lessonId: string, stageIndex: number) => void;
  completeLesson: (lessonId: string, finalScore: number) => void;
  recordError: (lessonId: string, errorTitle: string) => void;
  isLessonUnlocked: (lessonId: string, allLessons: { id: string; prerequisiteLessonIds: string[] }[]) => boolean;
  isCourseUnlocked: (courseId: string, allCourses: { id: string; prerequisiteCourseIds: string[]; lessons: { id: string }[]; title: string }[]) => boolean;
  isLessonFullyAccessible: (
    lessonId: string, 
    courseId: string,
    allLessons: { id: string; prerequisiteLessonIds: string[] }[],
    allCourses: { id: string; prerequisiteCourseIds: string[]; lessons: { id: string }[]; title: string }[]
  ) => { unlocked: boolean; reason: string; redirectTo: string | null };
  getScoreForLesson: (lessonId: string) => number;
}

export const useUserStore = create<UserState>((set, get) => {
  const storedProgress = loadFromStorage<UserProgress | null>('user_progress', null);
  const storedUser = loadFromStorage<User | null>('user_info', null);

  return {
    user: storedUser || defaultUser,
    progress: storedProgress || JSON.parse(JSON.stringify(defaultProgress)),

    login: () => {
      const state = get();
      saveToStorage('user_info', state.user);
      saveToStorage('user_progress', state.progress);
    },

    useHint: (lessonId, level, cost) => {
      set((state) => {
        const existing = state.progress.lessonScores[lessonId] || {
          lessonId,
          stage: 0,
          score: 100,
          hintsUsed: [],
          errorCount: {},
          completedAt: null
        };
        const baseScore = 100;
        const newHintsUsed = existing.hintsUsed.includes(level) 
          ? existing.hintsUsed 
          : [...existing.hintsUsed, level];
        const totalCost = newHintsUsed.reduce((sum, lv) => {
          if (lv === 1) return sum + 5;
          if (lv === 2) return sum + 15;
          return sum + 30;
        }, 0);
        
        const newScores = {
          ...state.progress.lessonScores,
          [lessonId]: {
            ...existing,
            hintsUsed: newHintsUsed,
            score: Math.max(0, baseScore - totalCost)
          }
        };

        const newProgress = {
          ...state.progress,
          lessonScores: newScores
        };
        
        saveToStorage('user_progress', newProgress);
        return { progress: newProgress };
      });
    },

    updateStageProgress: (lessonId, stageIndex) => {
      set((state) => {
        const existing = state.progress.lessonScores[lessonId] || {
          lessonId,
          stage: 0,
          score: 100,
          hintsUsed: [],
          errorCount: {},
          completedAt: null
        };
        const newScores = {
          ...state.progress.lessonScores,
          [lessonId]: {
            ...existing,
            stage: Math.max(existing.stage, stageIndex + 1)
          }
        };
        const newProgress = {
          ...state.progress,
          lessonScores: newScores,
          inProgressLessonId: lessonId
        };
        saveToStorage('user_progress', newProgress);
        return { progress: newProgress };
      });
    },

    completeLesson: (lessonId, finalScore) => {
      set((state) => {
        if (state.progress.completedLessonIds.includes(lessonId)) {
          return {};
        }
        const existing = state.progress.lessonScores[lessonId] || {
          lessonId,
          stage: 3,
          score: finalScore,
          hintsUsed: [],
          errorCount: {},
          completedAt: new Date().toISOString()
        };
        const newCompleted = [...state.progress.completedLessonIds, lessonId];
        const newUnlockedAt = { ...state.progress.unlockedAt, [lessonId]: new Date().toISOString() };
        const newScores = {
          ...state.progress.lessonScores,
          [lessonId]: {
            ...existing,
            score: Math.min(existing.score, finalScore),
            completedAt: new Date().toISOString(),
            stage: 3
          }
        };

        const newTotal = newCompleted.reduce((sum, lid) => {
          const s = newScores[lid];
          return sum + (s?.score ?? 0);
        }, 0);

        const newProgress = {
          ...state.progress,
          completedLessonIds: newCompleted,
          lessonScores: newScores,
          unlockedAt: newUnlockedAt,
          inProgressLessonId: null,
          totalPoints: newTotal
        };
        saveToStorage('user_progress', newProgress);
        return { progress: newProgress };
      });
    },

    recordError: (lessonId, errorTitle) => {
      set((state) => {
        const existing = state.progress.lessonScores[lessonId] || {
          lessonId,
          stage: 0,
          score: 100,
          hintsUsed: [],
          errorCount: {},
          completedAt: null
        };
        const currentCount = existing.errorCount[errorTitle] || 0;
        const newScores = {
          ...state.progress.lessonScores,
          [lessonId]: {
            ...existing,
            errorCount: {
              ...existing.errorCount,
              [errorTitle]: currentCount + 1
            }
          }
        };
        
        const existingErrors = state.progress.errorRecords?.[lessonId] || [];
        const newErrorRecords = {
          ...(state.progress.errorRecords || {}),
          [lessonId]: [
            ...existingErrors,
            { title: errorTitle, timestamp: new Date().toISOString() }
          ].slice(-50) // 只保留最近50条
        };
        
        const newProgress = { 
          ...state.progress, 
          lessonScores: newScores,
          errorRecords: newErrorRecords
        };
        saveToStorage('user_progress', newProgress);
        return { progress: newProgress };
      });
    },

    isLessonUnlocked: (lessonId, allLessons) => {
      const { progress } = get();
      if (progress.completedLessonIds.includes(lessonId)) return true;
      const lesson = allLessons.find(l => l.id === lessonId);
      if (!lesson) return false;
      if (lesson.prerequisiteLessonIds.length === 0) return true;
      return lesson.prerequisiteLessonIds.every(prereqId =>
        progress.completedLessonIds.includes(prereqId)
      );
    },

    isCourseUnlocked: (courseId, allCourses) => {
      const { progress } = get();
      const course = allCourses.find(c => c.id === courseId);
      if (!course) return false;
      if (course.prerequisiteCourseIds.length === 0) return true;
      
      for (const prereqCourseId of course.prerequisiteCourseIds) {
        const prereqCourse = allCourses.find(c => c.id === prereqCourseId);
        if (!prereqCourse) continue;
        const allPrereqLessonsDone = prereqCourse.lessons.every(l =>
          progress.completedLessonIds.includes(l.id)
        );
        if (!allPrereqLessonsDone) return false;
      }
      return true;
    },

    isLessonFullyAccessible: (lessonId, courseId, allLessons, allCourses) => {
      const { progress } = get();
      
      const course = allCourses.find(c => c.id === courseId);
      if (!course) {
        return { unlocked: false, reason: '课程不存在', redirectTo: '/courses' };
      }

      const courseUnlocked = get().isCourseUnlocked(courseId, allCourses);
      if (!courseUnlocked) {
        const prereqNames = course.prerequisiteCourseIds
          .map(pid => allCourses.find(c => c.id === pid)?.title)
          .filter(Boolean)
          .join('、');
        return { 
          unlocked: false, 
          reason: `需要先完成前置课程：${prereqNames}`, 
          redirectTo: '/courses' 
        };
      }

      const lessonUnlocked = get().isLessonUnlocked(lessonId, allLessons);
      if (!lessonUnlocked) {
        const lesson = allLessons.find(l => l.id === lessonId);
        if (lesson && lesson.prerequisiteLessonIds.length > 0) {
          return { 
            unlocked: false, 
            reason: '需要先完成前置课题', 
            redirectTo: `/courses` 
          };
        }
      }

      return { unlocked: true, reason: '', redirectTo: null };
    },

    getScoreForLesson: (lessonId) => {
      const { progress } = get();
      const score = progress.lessonScores[lessonId];
      return score?.score ?? 100;
    }
  };
});
