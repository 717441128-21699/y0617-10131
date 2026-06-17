import { create } from 'zustand';
import type { Course, Lesson, LessonStatus } from '../types';
import { courses } from '../data/courses';

interface CourseState {
  courses: Course[];
  activeCourseId: string | null;
  activeLessonId: string | null;
  setActiveCourse: (courseId: string | null) => void;
  setActiveLesson: (lessonId: string | null) => void;
  findLesson: (lessonId: string) => { lesson: Lesson; course: Course } | null;
  getLessonsWithStatus: (
    courseId: string,
    allLessons: { id: string; prerequisiteLessonIds: string[] }[],
    completedIds: string[],
    inProgressId: string | null,
    isUnlocked: (id: string, list: typeof allLessons) => boolean
  ) => Array<Lesson & { status: LessonStatus }>;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  courses,
  activeCourseId: null,
  activeLessonId: null,

  setActiveCourse: (courseId) => set({ activeCourseId: courseId }),
  setActiveLesson: (lessonId) => set({ activeLessonId: lessonId }),

  findLesson: (lessonId) => {
    const { courses } = get();
    for (const course of courses) {
      const lesson = course.lessons.find(l => l.id === lessonId);
      if (lesson) return { lesson, course };
    }
    return null;
  },

  getLessonsWithStatus: (courseId, allLessons, completedIds, inProgressId, isUnlocked) => {
    const { courses } = get();
    const course = courses.find(c => c.id === courseId);
    if (!course) return [];

    return course.lessons.map(lesson => {
      let status: LessonStatus;
      if (completedIds.includes(lesson.id)) status = 'completed';
      else if (lesson.id === inProgressId) status = 'in-progress';
      else if (isUnlocked(lesson.id, allLessons)) status = 'unlocked';
      else status = 'locked';

      return { ...lesson, status };
    });
  }
}));
