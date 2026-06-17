import { create } from 'zustand';
import type { AuthorNote, OptimizationFlag, AuthorViewState } from '../types';
import { saveToStorage, loadFromStorage } from '../utils/storage';

interface AuthorStore extends AuthorViewState {
  addNote: (lessonId: string, content: string, author: string) => void;
  deleteNote: (noteId: string, lessonId: string) => void;
  setFlag: (lessonId: string, flagged: boolean, priority: 'low' | 'medium' | 'high', reason: string) => void;
  clearFlag: (lessonId: string) => void;
  getNotes: (lessonId: string) => AuthorNote[];
  getFlag: (lessonId: string) => OptimizationFlag | null;
}

const generateId = () => Math.random().toString(36).substring(2, 10);

export const useAuthorStore = create<AuthorStore>((set, get) => {
  const stored = loadFromStorage<AuthorViewState | null>('author_view', null);

  return {
    notes: stored?.notes || {},
    flags: stored?.flags || {},

    addNote: (lessonId, content, author) => {
      set((state) => {
        const note: AuthorNote = {
          id: generateId(),
          lessonId,
          content,
          author,
          createdAt: new Date().toISOString()
        };
        const newNotes = {
          ...state.notes,
          [lessonId]: [...(state.notes[lessonId] || []), note]
        };
        const newState = { ...state, notes: newNotes };
        saveToStorage('author_view', newState);
        return newState;
      });
    },

    deleteNote: (noteId, lessonId) => {
      set((state) => {
        const newNotes = {
          ...state.notes,
          [lessonId]: (state.notes[lessonId] || []).filter(n => n.id !== noteId)
        };
        const newState = { ...state, notes: newNotes };
        saveToStorage('author_view', newState);
        return newState;
      });
    },

    setFlag: (lessonId, flagged, priority, reason) => {
      set((state) => {
        const flag: OptimizationFlag = {
          lessonId,
          flagged,
          priority,
          reason,
          updatedAt: new Date().toISOString()
        };
        const newFlags = {
          ...state.flags,
          [lessonId]: flag
        };
        const newState = { ...state, flags: newFlags };
        saveToStorage('author_view', newState);
        return newState;
      });
    },

    clearFlag: (lessonId) => {
      set((state) => {
        const newFlags = { ...state.flags };
        delete newFlags[lessonId];
        const newState = { ...state, flags: newFlags };
        saveToStorage('author_view', newState);
        return newState;
      });
    },

    getNotes: (lessonId) => {
      return get().notes[lessonId] || [];
    },

    getFlag: (lessonId) => {
      return get().flags[lessonId] || null;
    }
  };
});
