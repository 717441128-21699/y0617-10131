import { create } from 'zustand';
import type { Discussion, Reply } from '../types';
import { initialDiscussions } from '../data/mockData';
import { saveToStorage, loadFromStorage } from '../utils/storage';

interface DiscussionState {
  discussions: Discussion[];
  fetchDiscussions: (lessonId: string) => Discussion[];
  addDiscussion: (params: {
    lessonId: string;
    userId: string;
    userName: string;
    avatarColor: string;
    content: string;
    codeSnippet?: string;
  }) => void;
  toggleLike: (discussionId: string, userId: string) => void;
  addReply: (params: {
    discussionId: string;
    userId: string;
    userName: string;
    avatarColor: string;
    content: string;
  }) => void;
}

const AVATAR_COLORS = ['#667eea', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6'];

const generateId = () => Math.random().toString(36).substring(2, 10);

export const useDiscussionStore = create<DiscussionState>((set, get) => {
  const storedDiscussions = loadFromStorage<Discussion[] | null>('discussions', null);
  
  return {
    discussions: storedDiscussions || JSON.parse(JSON.stringify(initialDiscussions)),

    fetchDiscussions: (lessonId) => {
      return get().discussions
        .filter(d => d.lessonId === lessonId)
        .sort((a, b) => {
          if (a.isHotSolution !== b.isHotSolution) return a.isHotSolution ? -1 : 1;
          if (b.likes !== a.likes) return b.likes - a.likes;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
    },

    addDiscussion: ({ lessonId, userId, userName, avatarColor, content, codeSnippet }) => {
      set((state) => {
        const colorIndex = Math.floor(Math.random() * AVATAR_COLORS.length);
        const newDiscussion: Discussion = {
          id: generateId(),
          lessonId,
          userId,
          userName,
          avatarColor: avatarColor || AVATAR_COLORS[colorIndex],
          content,
          codeSnippet,
          likes: 0,
          likedBy: [],
          isHotSolution: false,
          replies: [],
          createdAt: new Date().toISOString()
        };
        const newList = [...state.discussions, newDiscussion];
        saveToStorage('discussions', newList);
        return { discussions: newList };
      });
    },

    toggleLike: (discussionId, userId) => {
      set((state) => {
        const newList = state.discussions.map(d => {
          if (d.id !== discussionId) return d;
          const isLiked = d.likedBy.includes(userId);
          const newLikedBy = isLiked
            ? d.likedBy.filter(id => id !== userId)
            : [...d.likedBy, userId];
          const newLikes = isLiked ? d.likes - 1 : d.likes + 1;
          return {
            ...d,
            likedBy: newLikedBy,
            likes: newLikes,
            isHotSolution: newLikes >= 15
          };
        });
        saveToStorage('discussions', newList);
        return { discussions: newList };
      });
    },

    addReply: ({ discussionId, userId, userName, avatarColor, content }) => {
      set((state) => {
        const newList = state.discussions.map(d => {
          if (d.id !== discussionId) return d;
          const colorIndex = Math.floor(Math.random() * AVATAR_COLORS.length);
          const newReply: Reply = {
            id: generateId(),
            userId,
            userName,
            avatarColor: avatarColor || AVATAR_COLORS[colorIndex],
            content,
            createdAt: new Date().toISOString()
          };
          return {
            ...d,
            replies: [...d.replies, newReply]
          };
        });
        saveToStorage('discussions', newList);
        return { discussions: newList };
      });
    }
  };
});
