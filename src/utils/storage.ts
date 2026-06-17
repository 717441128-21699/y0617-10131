export interface StoredValue<T> {
  data: T;
  timestamp: number;
}

const PREFIX = 'cl_';

export function saveToStorage<T>(key: string, data: T): void {
  try {
    const wrapped: StoredValue<T> = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(PREFIX + key, JSON.stringify(wrapped));
  } catch (e) {
    console.error('Failed to save to storage:', e);
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return defaultValue;
    const wrapped: StoredValue<T> = JSON.parse(raw);
    return wrapped.data;
  } catch (e) {
    console.error('Failed to load from storage:', e);
    return defaultValue;
  }
}

export function removeFromStorage(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch (e) {
    console.error('Failed to remove from storage:', e);
  }
}

export function saveCodeDraft(lessonId: string, stageIndex: number, code: string): void {
  saveToStorage(`code_draft_${lessonId}_${stageIndex}`, code);
}

export function loadCodeDraft(lessonId: string, stageIndex: number, defaultValue: string): string {
  return loadFromStorage(`code_draft_${lessonId}_${stageIndex}`, defaultValue);
}

export function throttle<T extends (...args: any[]) => void>(fn: T, wait: number): T {
  let lastCall = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;

  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();
    const remaining = wait - (now - lastCall);
    lastArgs = args;

    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      lastCall = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastCall = Date.now();
        timer = null;
        if (lastArgs) fn.apply(this, lastArgs);
      }, remaining);
    }
  } as T;
}
