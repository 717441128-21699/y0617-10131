import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView } from '@codemirror/view';
import {
  BookOpen, Code2, Rocket, Play, RotateCcw, Save, ChevronLeft,
  Lightbulb, AlertCircle, MessageCircle, Send, ThumbsUp,
  CheckCircle2, X, ChevronDown, Sparkles, Clock, ArrowRight,
  Home, BookMarked, Lock, Star, Award, Eye, Flame,
  History, TrendingUp, Copy
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useUserStore } from '../store/userStore';
import { useDiscussionStore } from '../store/discussionStore';
import { createCodeRunner } from '../utils/codeRunner';
import { saveCodeDraft, loadCodeDraft, throttle } from '../utils/storage';
import { cn } from '../lib/utils';
import type { LessonScore, StageType } from '../types';

interface RunRecord {
  id: number;
  timestamp: number;
  passed: boolean;
  output: string[];
  testResults: { passed: boolean; message: string }[];
  executionTime: number | null;
  failDetail: string | null;
}

const STAGES: { type: StageType; label: string; icon: any; description: string }[] = [
  { type: 'knowledge', label: '知识讲解', icon: BookOpen, description: '理解概念' },
  { type: 'fill-blank', label: '代码填空', icon: Code2, description: '小试牛刀' },
  { type: 'implementation', label: '完整实现', icon: Rocket, description: '综合挑战' }
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return `${days} 天前`;
}

export default function LearningClassroom() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { courses, findLesson } = useCourseStore();
  const { user, progress, useHint, updateStageProgress, completeLesson, recordError, isLessonUnlocked, isLessonFullyAccessible, getScoreForLesson } = useUserStore();
  const { discussions: allDiscussions, fetchDiscussions, addDiscussion, toggleLike, addReply } = useDiscussionStore();

  const found = findLesson(lessonId || '');
  const course = courses.find(c => c.id === courseId) || found?.course;
  const lesson = found?.lesson;

  const allLessons = useMemo(
    () => courses.flatMap(c => c.lessons.map(l => ({ id: l.id, prerequisiteLessonIds: l.prerequisiteLessonIds }))),
    [courses]
  );

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string[]>([]);
  const [friendlyErrors, setFriendlyErrors] = useState<any[]>([]);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<{ passed: boolean; message: string }[]>([]);
  const [expandedHints, setExpandedHints] = useState<number[]>([]);
  const [showHintConfirm, setShowHintConfirm] = useState<{ level: 1 | 2 | 3; cost: 5 | 15 | 30 } | null>(null);
  const [newComment, setNewComment] = useState('');
  const [newCommentCode, setNewCommentCode] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [leftPaneWidth, setLeftPaneWidth] = useState(42);
  const [isDragging, setIsDragging] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [runHistory, setRunHistory] = useState<RunRecord[]>([]);
  const [showRunHistory, setShowRunHistory] = useState(false);
  const runIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<ReturnType<typeof createCodeRunner> | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  // Initialize runner
  useEffect(() => {
    runnerRef.current = createCodeRunner();
    return () => { runnerRef.current?.cleanup(); };
  }, []);

  // Check unlock (enhanced)
  useEffect(() => {
    if (lesson && course && courseId && lessonId) {
      const access = isLessonFullyAccessible(lessonId, courseId, allLessons, courses);
      if (!access.unlocked && access.redirectTo) {
        // 存储提示信息，重定向后显示
        sessionStorage.setItem('unlock_message', access.reason);
        navigate(access.redirectTo);
      }
    }
  }, [lesson, course, courseId, lessonId, allLessons, courses, isLessonFullyAccessible, navigate]);

  // Initialize active stage from progress
  useEffect(() => {
    if (lesson) {
      const score = progress.lessonScores[lesson.id];
      if (score && score.stage > 0 && score.stage < 3) {
        setActiveStageIdx(score.stage);
      }
      // Load code drafts
      const initialStage = score?.stage ?? 0;
      const draft = loadCodeDraft(lesson.id, initialStage, '');
      if (draft) {
        setCode(draft);
      } else if (lesson.stages[initialStage]) {
        setCode(lesson.stages[initialStage].starterCode);
      }
    }
  }, [lesson, progress.lessonScores]);

  // Scroll output to bottom
  useEffect(() => {
    if (outputRef.current && output.length > 0) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  // Welcome auto-hide
  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 3500);
    return () => clearTimeout(t);
  }, [lessonId]);

  // Throttled code save
  const throttledSave = useMemo(
    () => throttle((lid: string, sidx: number, c: string) => saveCodeDraft(lid, sidx, c), 400),
    []
  );

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (lesson) throttledSave(lesson.id, activeStageIdx, val);
  };

  const handleStageChange = (idx: number) => {
    if (!lesson) return;
    setActiveStageIdx(idx);
    const draft = loadCodeDraft(lesson.id, idx, '');
    setCode(draft || lesson.stages[idx].starterCode);
    setOutput([]);
    setFriendlyErrors([]);
    setTestResults([]);
    setExpandedHints([]);
    setRunHistory([]);
    updateStageProgress(lesson.id, Math.max(0, idx - 1));
  };

  const runCode = async (options: { autoRun?: boolean } = {}) => {
    if (!lesson || !runnerRef.current) return;
    const { autoRun = false } = options;
    
    if (autoRun) {
      setIsAutoRunning(true);
    } else {
      setIsRunning(true);
    }
    
    setOutput([]);
    setFriendlyErrors([]);
    setTestResults([]);
    setExecutionTime(null);

    const currentStage = lesson.stages[activeStageIdx];
    let codeToRun = code;

    if (currentStage.type === 'fill-blank' && currentStage.blanks) {
      codeToRun = code;
    }

    let runOutput: string[] = [];
    let runErrors: any[] = [];
    let runTestResults: { passed: boolean; message: string }[] = [];
    let runExecTime: number | null = null;
    let runSuccess = false;

    try {
      const runPromise = runnerRef.current.runCode(codeToRun, currentStage.testCases, 10000);
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('RUN_TIMEOUT')), 11000)
      );
      const result = await Promise.race([runPromise, timeoutPromise]);
      
      runOutput = result.output;
      runErrors = result.errors;
      runExecTime = result.executionTime;
      runTestResults = result.testResults || [];
      runSuccess = result.success;

      setOutput(result.output);
      setFriendlyErrors(result.errors);
      setExecutionTime(result.executionTime);
      if (result.testResults) setTestResults(result.testResults);

      if (result.errors.length > 0) {
        result.errors.forEach(e => recordError(lesson.id, e.zhTitle));
      }

      const testsAllPassed = result.testResults ? result.testResults.every(t => t.passed) : true;
      if (result.success && testsAllPassed && result.output.length > 0) {
        updateStageProgress(lesson.id, activeStageIdx);
        if (activeStageIdx === lesson.stages.length - 1) {
          const score = getScoreForLesson(lesson.id);
          completeLesson(lesson.id, score);
        }
      }
    } catch (e) {
      if (String(e) === 'RUN_TIMEOUT' || String(e).includes('timeout')) {
        runOutput = ['⏱️ 代码执行超时（超过 10 秒限制）', 
                   '可能的原因：',
                   '• 存在死循环（如 while(true) 或递归无终止）',
                   '• 处理数据量过大',
                   '建议：添加 console.log 排查循环执行次数'];
        runErrors = [{
          originalError: 'Execution timeout',
          zhTitle: '代码执行超时',
          zhExplanation: '你的代码运行了超过 10 秒仍未结束。通常是因为存在无限循环或递归缺少正确的终止条件。',
          fixSuggestions: [
            '检查 while 循环的条件是否会在某个时刻变为 false',
            '确认递归函数有基础情形（停止条件）',
            '在循环内添加 console.log 跟踪执行次数，帮助定位问题',
            '如果处理大量数据，先从小数据集测试'
          ],
          relatedConcept: '循环与递归的终止条件'
        }];
        runSuccess = false;
        
        setOutput(runOutput);
        setFriendlyErrors(runErrors);
        setTestResults([]);
      } else {
        runOutput = ['❌ 执行过程发生异常：' + String(e)];
        setOutput(runOutput);
      }
    } finally {
      setIsRunning(false);
      setIsAutoRunning(false);
      
      const testsAllPassed = runTestResults.length > 0 && runTestResults.every(t => t.passed);
      const failTests = runTestResults.filter(t => !t.passed);
      const failDetail = failTests.length > 0
        ? failTests.map((t, i) => `测试 ${i + 1}: ${t.message}`).join('\n')
        : (!runSuccess && runErrors.length > 0 ? runErrors[0].zhTitle : null);
      
      const record: RunRecord = {
        id: ++runIdRef.current,
        timestamp: Date.now(),
        passed: testsAllPassed,
        output: [...runOutput],
        testResults: [...runTestResults],
        executionTime: runExecTime,
        failDetail
      };
      setRunHistory(prev => [record, ...prev].slice(0, 10));
    }
  };

  const saveAndRun = async () => {
    if (!lesson) return;
    
    try {
      setSaveStatus('saving');
      saveCodeDraft(lesson.id, activeStageIdx, code);
      setSaveStatus('saved');
      
      if (activeStageIdx > 0) {
        try {
          await runCode({ autoRun: true });
        } catch {
          // 运行失败不影响保存状态，runCode内部已处理恢复
        }
      }
      
      setTimeout(() => setSaveStatus('idle'), 1500);
    } catch (e) {
      setSaveStatus('error');
      console.error('保存失败:', e);
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const resetCode = () => {
    if (!lesson) return;
    const starter = lesson.stages[activeStageIdx].starterCode;
    setCode(starter);
    try {
      saveCodeDraft(lesson.id, activeStageIdx, starter);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 1200);
    } catch {
      // ignore save errors on reset
    }
    setOutput([]);
    setFriendlyErrors([]);
    setTestResults([]);
  };

  const confirmUseHint = (level: 1 | 2 | 3, cost: 5 | 15 | 30) => {
    setShowHintConfirm({ level, cost });
  };

  const executeUseHint = () => {
    if (!showHintConfirm || !lesson) return;
    useHint(lesson.id, showHintConfirm.level, showHintConfirm.cost);
    setExpandedHints(prev => [...new Set([...prev, showHintConfirm.level])]);
    setShowHintConfirm(null);
  };

  const submitComment = () => {
    if (!lesson || !newComment.trim()) return;
    addDiscussion({
      lessonId: lesson.id,
      userId: user.id,
      userName: user.name,
      avatarColor: user.avatarColor,
      content: newComment.trim(),
      codeSnippet: newCommentCode.trim() || undefined
    });
    setNewComment('');
    setNewCommentCode('');
  };

  const submitReply = (discussionId: string) => {
    if (!replyText.trim()) return;
    addReply({
      discussionId,
      userId: user.id,
      userName: user.name,
      avatarColor: user.avatarColor,
      content: replyText.trim()
    });
    setReplyingTo(null);
    setReplyText('');
  };

  // Handle resize
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const percent = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPaneWidth(Math.max(25, Math.min(60, percent)));
    };
    const handleMouseUp = () => setIsDragging(false);
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  if (!lesson || !course) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <BookMarked className="w-16 h-16 text-slate-600 mb-4" />
        <h2 className="text-xl font-semibold text-slate-300 mb-2">课题未找到</h2>
        <p className="text-slate-500 mb-6">该课题不存在或已被移除</p>
        <Link to="/courses" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> 返回课程列表
        </Link>
      </div>
    );
  }

  const currentStage = lesson.stages[activeStageIdx];
  const currentScore: LessonScore | undefined = progress.lessonScores[lesson.id];
  const lessonDiscussions = fetchDiscussions(lesson.id);
  const isLessonCompleted = progress.completedLessonIds.includes(lesson.id);
  const currentLessonScore = getScoreForLesson(lesson.id);

  // Find prev/next
  const courseLessons = course.lessons;
  const curLessonIdx = courseLessons.findIndex(l => l.id === lesson.id);
  const prevLesson = curLessonIdx > 0 ? courseLessons[curLessonIdx - 1] : null;
  const nextLesson = curLessonIdx < courseLessons.length - 1 ? courseLessons[curLessonIdx + 1] : null;
  const nextUnlocked = nextLesson ? isLessonUnlocked(nextLesson.id, allLessons) : false;

  return (
    <div className="flex flex-col gap-4 -m-8" style={{ height: 'calc(100vh - 2rem)' }}>
      {/* Top breadcrumb / toolbar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-white/5 bg-slate-900/40 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/courses" className="shrink-0 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-slate-200">
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Home className="w-3 h-3" />
              <Link to="/" className="hover:text-indigo-400">首页</Link>
              <span>/</span>
              <Link to="/courses" className="hover:text-indigo-400">{course.title}</Link>
            </div>
            <h1 className="text-base font-semibold text-white truncate mt-0.5">
              {String(curLessonIdx + 1).padStart(2, '0')}. {lesson.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isLessonCompleted && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-300">课题已完成</span>
              <span className="text-xs font-bold text-emerald-400 ml-1">{currentLessonScore} 分</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-slate-400">满分 {lesson.points}</span>
          </div>
        </div>
      </div>

      {/* Stage tabs */}
      <div className="px-8">
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.03] border border-white/5 w-fit">
          {STAGES.map((s, idx) => {
            const Icon = s.icon;
            const isActive = idx === activeStageIdx;
            const isCompleted = currentScore && currentScore.stage > idx;
            const isLocked = currentScore ? idx > currentScore.stage : idx > 0;
            return (
              <button
                key={s.type}
                onClick={() => !isLocked && handleStageChange(idx)}
                disabled={isLocked}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all',
                  isActive
                    ? 'text-white shadow-md'
                    : isCompleted
                      ? 'text-emerald-300 hover:text-emerald-200'
                      : isLocked
                        ? 'text-slate-600 cursor-not-allowed'
                        : 'text-slate-400 hover:text-slate-200'
                )}
                style={isActive ? { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } : {}}
              >
                <div className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                  isActive ? 'bg-white/20 text-white' :
                  isCompleted ? 'bg-emerald-500/20 text-emerald-300' :
                  isLocked ? 'bg-slate-800 text-slate-600' : 'bg-white/5 text-slate-400'
                )}>
                  {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : isLocked ? <Lock className="w-3 h-3" /> : idx + 1}
                </div>
                <span className="whitespace-nowrap">{s.label}</span>
                <span className={cn(
                  'text-[10px] hidden sm:inline px-1.5 py-0.5 rounded-full',
                  isActive ? 'bg-white/15' : isCompleted ? 'bg-emerald-500/10' : 'bg-white/[0.04]'
                )}>
                  {s.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main content: split view */}
      <div 
        ref={containerRef}
        className="flex-1 flex overflow-hidden px-8 pb-8 min-h-0 relative"
      >
        {/* Left: learning content */}
        <div 
          className="flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm"
          style={{ width: `${leftPaneWidth}%` }}
        >
          {/* Content header */}
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {(() => { const I = STAGES[activeStageIdx].icon; return <I className="w-4 h-4 text-indigo-400 shrink-0" />; })()}
              <h2 className="text-sm font-semibold text-white truncate">
                {STAGES[activeStageIdx].label}
              </h2>
              {activeStageIdx === 1 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-medium shrink-0">填空练习</span>
              )}
              {activeStageIdx === 2 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 font-medium shrink-0">挑战关卡</span>
              )}
            </div>
            {currentScore && (
              <div className="flex items-center gap-1.5 shrink-0">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-bold text-amber-300">{currentLessonScore}</span>
                <span className="text-[10px] text-slate-500">/ {lesson.points}</span>
              </div>
            )}
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {/* Knowledge markdown */}
            <div className="p-6 pb-12">
              <div className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-indigo-400 prose-strong:text-slate-200 prose-code:bg-white/5 prose-code:border prose-code:border-white/10 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-amber-300 prose-pre:bg-slate-900/80 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-blockquote:border-indigo-400/40 prose-blockquote:bg-indigo-500/5 prose-blockquote:text-slate-300 prose-blockquote:rounded-lg prose-blockquote:py-1 prose-th:text-slate-200 prose-td:text-slate-400 prose-th:bg-white/5 prose-th:border-white/10 prose-td:border-white/5 text-[14px] leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {currentStage.content}
                </ReactMarkdown>
              </div>

              {/* Hints panel */}
              {currentStage.hints && currentStage.hints.length > 0 && activeStageIdx > 0 && (
                <div className="mt-8 p-5 rounded-2xl border border-amber-400/15 bg-gradient-to-br from-amber-500/5 to-orange-500/[0.02]">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" 
                         style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.3) 0%, rgba(239,68,68,0.2) 100%)' }}>
                      <Lightbulb className="w-4.5 h-4.5 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-amber-100">分级提示系统</h3>
                      <p className="text-[11px] text-amber-200/60">卡住了？提示会扣减分数，先尝试自己思考！</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {currentStage.hints.map((hint, idx) => {
                      const isExpanded = expandedHints.includes(hint.level);
                      const hasUsed = currentScore?.hintsUsed.includes(hint.level);
                      const colorMap: Record<number, { bg: string; border: string; text: string }> = {
                        1: { bg: 'from-emerald-500/10 to-emerald-500/[0.02]', border: 'border-emerald-400/20', text: 'text-emerald-300' },
                        2: { bg: 'from-amber-500/10 to-amber-500/[0.02]', border: 'border-amber-400/20', text: 'text-amber-300' },
                        3: { bg: 'from-rose-500/10 to-rose-500/[0.02]', border: 'border-rose-400/20', text: 'text-rose-300' }
                      };
                      const c = colorMap[hint.level];
                      return (
                        <div key={hint.level} className={cn('rounded-xl border overflow-hidden bg-gradient-to-br', c.bg, c.border)}>
                          <button
                            onClick={() => {
                              if (!isExpanded && !hasUsed) confirmUseHint(hint.level as 1|2|3, hint.cost as 5|15|30);
                              else if (isExpanded || hasUsed) setExpandedHints(prev => prev.includes(hint.level) ? prev.filter(x=>x!==hint.level) : [...prev, hint.level]);
                            }}
                            className="w-full flex items-center justify-between px-4 py-3 text-left"
                          >
                            <div className="flex items-center gap-3">
                              <div className={cn('w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold', c.text)}>
                                {hint.level}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-slate-200">
                                  {hint.level === 1 ? '方向提示' : hint.level === 2 ? '代码片段提示' : '查看参考答案'}
                                </span>
                                <span className="text-[10px] text-slate-500">{hint.content.slice(0, 28)}...</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5">
                              {hasUsed && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400">已使用</span>
                              )}
                              <span className={cn(
                                'text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0',
                                hint.level === 1 ? 'bg-emerald-500/15 text-emerald-400' :
                                hint.level === 2 ? 'bg-amber-500/15 text-amber-400' : 'bg-rose-500/15 text-rose-400'
                              )}>
                                -{hint.cost}分
                              </span>
                              <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform', isExpanded && 'rotate-180')} />
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="px-4 pb-4 pt-0.5 border-t border-white/5 animate-slideDown">
                              <div className="mt-3 text-[13px] text-slate-300 leading-relaxed bg-black/20 rounded-lg p-3">
                                {hint.content}
                              </div>
                              {hint.codeSnippet && (
                                <div className="mt-3 rounded-lg overflow-hidden border border-white/10">
                                  <div className="px-3 py-1.5 bg-white/[0.04] border-b border-white/5 flex items-center gap-1.5">
                                    <Code2 className="w-3 h-3 text-indigo-400" />
                                    <span className="text-[10px] text-slate-400 font-medium">代码参考</span>
                                  </div>
                                  <pre className="p-3 text-xs text-amber-200/90 font-mono overflow-x-auto bg-slate-950/50 leading-relaxed">
                                    {hint.codeSnippet}
                                  </pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Discussion area */}
              <div className="mt-10">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-indigo-400" />
                    </div>
                    讨论与解题思路
                    <span className="text-xs text-slate-500 font-normal">({lessonDiscussions.length})</span>
                  </h3>
                </div>

                {/* New comment form */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 mb-5">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="分享你的解题思路、疑问或者心得体会..."
                    className="w-full bg-transparent border-none resize-none outline-none text-sm text-slate-200 placeholder:text-slate-500 min-h-[60px]"
                  />
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <button
                      onClick={() => setNewCommentCode(newCommentCode ? '' : 'show')}
                      className={cn(
                        'text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                        newCommentCode ? 'text-indigo-300 bg-indigo-500/10' : 'text-slate-500 hover:text-slate-300'
                      )}
                    >
                      <Code2 className="w-3.5 h-3.5" /> 附加代码
                    </button>
                    <button
                      onClick={submitComment}
                      disabled={!newComment.trim()}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all',
                        newComment.trim()
                          ? 'text-white shadow-md hover:-translate-y-0.5'
                          : 'bg-white/[0.04] text-slate-500 cursor-not-allowed'
                      )}
                      style={newComment.trim() ? { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } : {}}
                    >
                      <Send className="w-3.5 h-3.5" />
                      发布
                    </button>
                  </div>
                  {newCommentCode && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-white/10">
                      <textarea
                        value={newCommentCode}
                        onChange={(e) => setNewCommentCode(e.target.value)}
                        placeholder="在此粘贴你的代码片段..."
                        className="w-full bg-slate-950/50 border-none resize-none outline-none text-xs text-amber-200/90 font-mono p-3 min-h-[80px] placeholder:text-slate-600"
                      />
                    </div>
                  )}
                </div>

                {/* Discussion list */}
                <div className="space-y-4">
                  {lessonDiscussions.length === 0 && (
                    <div className="text-center py-10 rounded-xl border border-dashed border-white/5">
                      <MessageCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">还没有人发言</p>
                      <p className="text-xs text-slate-600 mt-0.5">来做第一个分享的人吧！</p>
                    </div>
                  )}

                  {lessonDiscussions.map(d => (
                    <div key={d.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex items-start gap-3">
                        <div 
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-md"
                          style={{ background: d.avatarColor }}
                        >
                          {d.userName.substring(0, 1)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-slate-200">{d.userName}</span>
                            {d.isHotSolution && (
                              <span className="text-[9px] px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500/20 to-rose-500/20 border border-orange-400/30 text-orange-300 font-bold flex items-center gap-1">
                                <Flame className="w-2.5 h-2.5" /> 热门思路
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500">{formatDate(d.createdAt)}</span>
                          </div>
                          <p className="text-[13px] text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap">{d.content}</p>

                          {d.codeSnippet && (
                            <div className="mt-3 rounded-lg overflow-hidden border border-white/10">
                              <pre className="p-3 text-xs text-amber-200/90 font-mono overflow-x-auto bg-slate-950/40 leading-relaxed">
                                {d.codeSnippet}
                              </pre>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-3 mt-3">
                            <button
                              onClick={() => toggleLike(d.id, user.id)}
                              className={cn(
                                'inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg transition-all',
                                d.likedBy.includes(user.id)
                                  ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/20'
                                  : 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/5'
                              )}
                            >
                              <ThumbsUp className={cn('w-3.5 h-3.5', d.likedBy.includes(user.id) && 'fill-current')} />
                              <span className="font-medium">{d.likes}</span>
                            </button>
                            <button
                              onClick={() => setReplyingTo(replyingTo === d.id ? null : d.id)}
                              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/5 transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>回复 {d.replies.length > 0 && `(${d.replies.length})`}</span>
                            </button>
                          </div>

                          {/* Replies */}
                          {d.replies.length > 0 && (
                            <div className="mt-4 space-y-3 pl-3 border-l-2 border-white/10">
                              {d.replies.map(r => (
                                <div key={r.id} className="flex items-start gap-2.5">
                                  <div 
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                    style={{ background: r.avatarColor }}
                                  >
                                    {r.userName.substring(0, 1)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-semibold text-slate-300">{r.userName}</span>
                                      <span className="text-[9px] text-slate-500">{formatDate(r.createdAt)}</span>
                                    </div>
                                    <p className="text-[12px] text-slate-400 mt-1">{r.content}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reply input */}
                          {replyingTo === d.id && (
                            <div className="mt-3 flex items-center gap-2">
                              <input
                                autoFocus
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`回复 ${d.userName}...`}
                                onKeyDown={(e) => { if (e.key === 'Enter') submitReply(d.id); }}
                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-indigo-400/40"
                              />
                              <button
                                onClick={() => submitReply(d.id)}
                                className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                              >
                                发送
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Drag handle */}
        <div
          onMouseDown={() => setIsDragging(true)}
          className={cn(
            'w-1.5 cursor-col-resize mx-1 shrink-0 rounded-full transition-colors relative group',
            isDragging ? 'bg-indigo-400' : 'bg-white/5 hover:bg-indigo-400/40'
          )}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-8 rounded-md bg-white/5 group-hover:bg-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="space-y-0.5">
              <div className="w-0.5 h-0.5 rounded-full bg-slate-500" />
              <div className="w-0.5 h-0.5 rounded-full bg-slate-500" />
              <div className="w-0.5 h-0.5 rounded-full bg-slate-500" />
            </div>
          </div>
        </div>

        {/* Right: IDE + output */}
        <div className="flex-1 flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm min-w-0">
          {/* IDE toolbar */}
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <div className="ml-3 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 flex items-center gap-1.5">
                <Code2 className="w-3 h-3 text-amber-400" />
                <span className="text-[10px] font-medium text-slate-400">solution.js</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 bg-white/[0.03] border border-white/5 hover:text-slate-200 hover:bg-white/[0.06] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置
              </button>
              <button
                onClick={saveAndRun}
                disabled={saveStatus === 'saving' || isAutoRunning}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  saveStatus === 'saved' 
                    ? 'text-emerald-300 bg-emerald-500/10 border border-emerald-400/30'
                    : saveStatus === 'error'
                    ? 'text-rose-300 bg-rose-500/10 border border-rose-400/30'
                    : saveStatus === 'saving'
                    ? 'text-indigo-300 bg-indigo-500/10 border border-indigo-400/30 cursor-wait'
                    : 'text-slate-400 bg-white/[0.03] border border-white/5 hover:text-slate-200 hover:bg-white/[0.06]'
                )}
              >
                {saveStatus === 'saving' || isAutoRunning ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                    {isAutoRunning ? '保存并运行中...' : '保存中...'}
                  </>
                ) : saveStatus === 'saved' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    已保存
                  </>
                ) : saveStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    保存失败
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    保存并运行
                  </>
                )}
              </button>
              <button
                onClick={() => runCode()}
                disabled={isRunning}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-md',
                  isRunning ? 'opacity-70 cursor-wait' : 'hover:shadow-lg hover:-translate-y-0.5'
                )}
                style={{ background: 'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)', color: 'white' }}
              >
                <Play className={cn('w-3.5 h-3.5', isRunning && 'animate-pulse')} />
                {isRunning ? '运行中...' : '手动运行'}
              </button>
            </div>
          </div>

          {/* Code editor */}
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col" style={{ minHeight: '40%' }}>
            {activeStageIdx === 0 ? (
              <div className="flex-1 flex items-center justify-center p-8 text-center overflow-auto">
                <div>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg"
                       style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.25) 0%, rgba(118,75,162,0.15) 100%)' }}>
                    <BookOpen className="w-8 h-8 text-indigo-300" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">知识讲解阶段</h3>
                  <p className="text-sm text-slate-500 mb-5 max-w-md">
                    本阶段不需要写代码。请仔细阅读左侧的知识点，理解后切换到「代码填空」开始练习。
                  </p>
                  <button
                    onClick={() => handleStageChange(1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                    style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    开始代码填空练习
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-hidden">
                <CodeMirror
                  value={code}
                  height="100%"
                  theme="dark"
                  extensions={[
                    javascript(),
                    EditorView.lineWrapping,
                    EditorView.theme({
                      '&': { backgroundColor: 'transparent !important' },
                      '.cm-scroller': { fontFamily: '"JetBrains Mono", Consolas, monospace', fontSize: '13px' },
                      '.cm-activeLine': { backgroundColor: 'rgba(102,126,234,0.08)' },
                      '.cm-gutters': { backgroundColor: 'rgba(255,255,255,0.01)', color: '#64748b', border: 'none' },
                      '.cm-activeLineGutter': { backgroundColor: 'rgba(102,126,234,0.1)' }
                    })
                  ]}
                  onChange={handleCodeChange}
                  basicSetup={{
                    lineNumbers: true,
                    highlightActiveLine: true,
                    highlightActiveLineGutter: true,
                    foldGutter: true,
                    bracketMatching: true,
                    closeBrackets: true,
                    autocompletion: true,
                    indentOnInput: true,
                    rectangularSelection: true
                  }}
                />
              </div>
            )}
          </div>

          {/* Output panel */}
          <div className="border-t border-white/5 flex flex-col shrink-0" style={{ maxHeight: '40%' }}>
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/[0.02] shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-semibold text-slate-300">运行结果</span>
                </div>
                {executionTime !== null && (
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {executionTime} ms
                  </span>
                )}
                {testResults.length > 0 && (
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                       style={testResults.every(t=>t.passed) 
                         ? { background: 'rgba(16,185,129,0.1)', color: '#6ee7b7' } 
                         : { background: 'rgba(239,68,68,0.1)', color: '#fca5a5' }}>
                    {testResults.every(t=>t.passed) ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                    {testResults.filter(t=>t.passed).length}/{testResults.length} 测试通过
                  </div>
                )}
                {runHistory.length > 0 && (
                  <button
                    onClick={() => setShowRunHistory(!showRunHistory)}
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors',
                      showRunHistory 
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                        : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:text-slate-200'
                    )}
                  >
                    <History className="w-3 h-3" />
                    记录({runHistory.length})
                  </button>
                )}
              </div>
              {output.length > 0 && (
                <button
                  onClick={() => { setOutput([]); setFriendlyErrors([]); setTestResults([]); }}
                  className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> 清空
                </button>
              )}
            </div>

            {/* Friendly errors */}
            {friendlyErrors.length > 0 && (
              <div className="px-4 py-3 space-y-3 border-b border-white/5">
                {friendlyErrors.map((err, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-rose-500/5 border border-rose-400/20 relative overflow-hidden">
                    <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-rose-400 to-orange-400" />
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-500/15 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-4.5 h-4.5 text-rose-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-rose-200">💡 {err.zhTitle}</h4>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-medium">
                            关联: {err.relatedConcept}
                          </span>
                        </div>
                        <p className="text-[13px] text-rose-100/90 mt-2 leading-relaxed">{err.zhExplanation}</p>
                        <div className="mt-3">
                          <p className="text-[11px] font-semibold text-amber-200 mb-1.5">🛠 修复建议：</p>
                          <ul className="space-y-1">
                            {err.fixSuggestions.map((s: string, i: number) => (
                              <li key={i} className="text-[12px] text-rose-50/80 flex items-start gap-2">
                                <span className="text-emerald-400 shrink-0 mt-0.5">→</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Test results */}
            {testResults.length > 0 && (
              <div className="px-4 py-3 space-y-2 border-b border-white/5">
                {testResults.map((t, idx) => (
                  <div key={idx} className={cn(
                    'p-3 rounded-lg flex items-start gap-2.5 text-xs',
                    t.passed ? 'bg-emerald-500/5 border border-emerald-400/15' : 'bg-amber-500/5 border border-amber-400/15'
                  )}>
                    {t.passed 
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      : <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    }
                    <div>
                      <p className={cn('font-semibold', t.passed ? 'text-emerald-300' : 'text-amber-300')}>
                        测试用例 {idx + 1}: {t.passed ? '通过 ✅' : '未通过 ❌'}
                      </p>
                      {!t.passed && (
                        <pre className="mt-2 whitespace-pre-wrap text-[11px] text-amber-100/80 font-mono leading-relaxed p-2 rounded bg-black/30">
{t.message}
                        </pre>
                      )}
                    </div>
                  </div>
                ))}
                {testResults.every(t => t.passed) && activeStageIdx < 2 && (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <div>
                        <p className="text-sm font-semibold text-emerald-200">太棒了！本阶段测试全部通过 🎉</p>
                        <p className="text-[11px] text-emerald-300/70">继续下一阶段挑战自己吧！</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleStageChange(activeStageIdx + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white shadow-md"
                      style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                    >
                      进入下一阶段 <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {testResults.every(t => t.passed) && activeStageIdx === 2 && !isLessonCompleted && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/15 via-indigo-500/15 to-rose-500/15 border border-emerald-400/30 text-center">
                    <Sparkles className="w-7 h-7 text-amber-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-white">恭喜！本课题全部阶段均已通关！🏆</p>
                    <p className="text-[11px] text-slate-400 mt-1">获得 {currentLessonScore} 分 · {currentScore?.hintsUsed.length || 0} 次提示</p>
                  </div>
                )}
              </div>
            )}

            {/* Raw output */}
            <div 
              ref={outputRef}
              className="px-4 py-3 overflow-y-auto font-mono text-[12px] min-h-[120px] max-h-[220px]"
            >
              {output.length === 0 && friendlyErrors.length === 0 && testResults.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-5">
                  <Clock className="w-7 h-7 text-slate-600 mb-2" />
                  <p className="text-xs text-slate-500">点击右上角「运行代码」查看输出</p>
                  <p className="text-[10px] text-slate-600 mt-0.5">使用 Ctrl/⌘ + Enter 快捷键运行</p>
                </div>
              ) : (
                output.length > 0 && (
                  <div className="space-y-1.5">
                    {output.map((line, idx) => (
                      <div 
                        key={idx} 
                        className={cn(
                          'px-3 py-1.5 rounded-lg leading-relaxed',
                          line.includes('⚠️') || line.includes('原始错误') || line.includes('⏱️')
                            ? 'text-amber-300/80 bg-amber-500/5'
                            : 'text-slate-300 bg-slate-900/50'
                        )}
                      >
                        <pre className="whitespace-pre-wrap break-all">{line}</pre>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>

            {/* Run history panel */}
            {showRunHistory && runHistory.length > 0 && (
              <div className="border-t border-white/5 px-4 py-3 max-h-[200px] overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <History className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-xs font-semibold text-slate-300">阶段通关记录</span>
                    <span className="text-[10px] text-slate-500">最近 {runHistory.length} 次运行</span>
                  </div>
                  <button
                    onClick={() => setRunHistory([])}
                    className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    清空记录
                  </button>
                </div>
                <div className="space-y-2">
                  {runHistory.map((rec) => {
                    const timeAgo = Math.floor((Date.now() - rec.timestamp) / 1000);
                    const timeLabel = timeAgo < 60 ? `${timeAgo}秒前` : timeAgo < 3600 ? `${Math.floor(timeAgo / 60)}分钟前` : `${Math.floor(timeAgo / 3600)}小时前`;
                    
                    return (
                      <div 
                        key={rec.id}
                        className={cn(
                          'p-3 rounded-xl border transition-colors',
                          rec.passed 
                            ? 'bg-emerald-500/5 border-emerald-400/15' 
                            : 'bg-rose-500/[0.03] border-rose-400/10'
                        )}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {rec.passed 
                              ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              : <AlertCircle className="w-4 h-4 text-rose-400" />
                            }
                            <span className={cn('text-xs font-semibold', rec.passed ? 'text-emerald-300' : 'text-rose-300')}>
                              {rec.passed ? '通关通过 ✅' : '未通过'}
                            </span>
                            {rec.testResults.length > 0 && (
                              <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium',
                                rec.passed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                              )}>
                                {rec.testResults.filter(t => t.passed).length}/{rec.testResults.length}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {rec.executionTime !== null && (
                              <span className="text-[10px] text-slate-500">{rec.executionTime}ms</span>
                            )}
                            <span className="text-[10px] text-slate-600">{timeLabel}</span>
                          </div>
                        </div>
                        
                        {!rec.passed && rec.failDetail && (
                          <div className="mt-1 p-2 rounded-lg bg-black/20 text-[11px] text-rose-200/80 font-mono leading-relaxed whitespace-pre-wrap line-clamp-3">
                            {rec.failDetail}
                          </div>
                        )}
                        
                        {rec.output.length > 0 && (
                          <div className="mt-2 p-2 rounded-lg bg-black/10 text-[10px] text-slate-400 font-mono leading-relaxed max-h-[60px] overflow-y-auto">
                            {rec.output.slice(0, 5).map((line, i) => (
                              <div key={i} className="truncate">{line}</div>
                            ))}
                            {rec.output.length > 5 && (
                              <div className="text-slate-600">...还有 {rec.output.length - 5} 行</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                {runHistory.length >= 2 && (
                  <div className="mt-3 p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-400/10">
                    <div className="flex items-center gap-1.5 mb-1">
                      <TrendingUp className="w-3 h-3 text-indigo-400" />
                      <span className="text-[10px] font-semibold text-indigo-300">进度对比</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {runHistory.slice(0, 5).reverse().map((rec, i) => (
                        <div key={rec.id} className="flex flex-col items-center gap-0.5">
                          <div className={cn(
                            'w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold',
                            rec.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                          )}>
                            {rec.testResults.filter(t => t.passed).length}/{rec.testResults.length || '-'}
                          </div>
                          <div className={cn('w-0.5 h-1.5 rounded-full', rec.passed ? 'bg-emerald-500/40' : 'bg-rose-500/40')} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Welcome toast */}
        {showWelcome && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 animate-slideDown">
            <div className="px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-indigo-400/30"
                 style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.95) 0%, rgba(118,75,162,0.95) 100%)' }}>
              <Sparkles className="w-4.5 h-4.5 text-amber-200" />
              <div>
                <p className="text-sm font-bold text-white">欢迎来到：{lesson.title}</p>
                <p className="text-[11px] text-indigo-100/80">三阶段引导式学习 · 共 {lesson.stages.length} 步</p>
              </div>
            </div>
          </div>
        )}

        {/* Hint confirm modal */}
        {showHintConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-sm rounded-2xl p-6 shadow-2xl border border-white/10 bg-slate-900 animate-slideDown">
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{ background: showHintConfirm.level === 1 
                    ? 'linear-gradient(135deg, #10b981, #0ea5e9)'
                    : showHintConfirm.level === 2 
                      ? 'linear-gradient(135deg, #f59e0b, #ef4444)'
                      : 'linear-gradient(135deg, #ef4444, #8b5cf6)'
                  }}
                >
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    使用 {showHintConfirm.level === 1 ? '方向' : showHintConfirm.level === 2 ? '代码片段' : '参考答案'} 提示
                  </h3>
                  <p className="text-[11px] text-slate-400">请确认是否使用提示</p>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-400/20 mb-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-200">将扣减分数</span>
                  <span className={cn(
                    'text-lg font-bold',
                    showHintConfirm.level === 1 ? 'text-emerald-400' :
                    showHintConfirm.level === 2 ? 'text-amber-400' : 'text-rose-400'
                  )}>
                    -{showHintConfirm.cost} 分
                  </span>
                </div>
                <div className="mt-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                    <span>当前分数</span>
                    <span>使用后</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-white/[0.04] overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${currentLessonScore}%`,
                          background: 'linear-gradient(90deg, #667eea, #764ba2)'
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white">{currentLessonScore}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500" />
                    <span className={cn(
                      'text-xs font-bold',
                      currentLessonScore - showHintConfirm.cost >= 60 ? 'text-emerald-400' : 'text-rose-400'
                    )}>
                      {Math.max(0, currentLessonScore - showHintConfirm.cost)}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-amber-200/70 mt-3 flex items-start gap-1.5">
                  <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                  先独立思考5分钟再看提示，学习效果会更好哦 💪
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowHintConfirm(null)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-colors"
                >
                  再想想
                </button>
                <button
                  onClick={executeUseHint}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  确认使用
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div className="flex items-center justify-between px-8 pb-8 shrink-0">
        <div>
          {prevLesson && (
            <Link
              to={`/course/${course.id}/lesson/${prevLesson.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] hover:text-white transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              上一课：{prevLesson.title}
            </Link>
          )}
        </div>
        <div>
          {nextLesson && (
            nextUnlocked ? (
              <Link
                to={`/course/${course.id}/lesson/${nextLesson.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                下一课：{nextLesson.title}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-slate-500 bg-white/[0.02] border border-white/5 cursor-not-allowed">
                <Lock className="w-3.5 h-3.5" />
                下一课需先完成本课所有阶段
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
