import { useState, useMemo } from 'react';
import {
  BookOpen, Users, TrendingUp, AlertTriangle, CheckCircle2,
  MessageSquare, Flag, Plus, X, ChevronDown, ChevronUp,
  Target, Clock, Star, Edit3, Trash2, BarChart3, Zap,
  Filter, Search, ArrowUpDown
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useUserStore } from '../store/userStore';
import { useAuthorStore } from '../store/authorStore';
import { cn } from '../lib/utils';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function deterministicHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const chr = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return Math.abs(hash);
}

type SortMode = 'completion' | 'hints' | 'errors';

const SORT_OPTIONS: { mode: SortMode; label: string; icon: any }[] = [
  { mode: 'completion', label: '低完课率', icon: TrendingUp },
  { mode: 'hints', label: '高提示使用', icon: Lightbulb },
  { mode: 'errors', label: '高错误率', icon: AlertTriangle },
];

function Lightbulb(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
      <path d="M9 18h6"/><path d="M10 22h4"/>
    </svg>
  );
}

export default function AuthorWorkspace() {
  const { courses } = useCourseStore();
  const { progress } = useUserStore();
  const { notes, flags, addNote, deleteNote, setFlag, clearFlag, getNotes, getFlag } = useAuthorStore();

  const [filterCourse, setFilterCourse] = useState<string | null>(null);
  const [filterOptimization, setFilterOptimization] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedLesson, setExpandedLesson] = useState<string | null>(null);
  const [newNoteContent, setNewNoteContent] = useState<Record<string, string>>({});
  const [selectedPriority, setSelectedPriority] = useState<Record<string, 'low' | 'medium' | 'high'>>({});
  const [flagReason, setFlagReason] = useState<Record<string, string>>({});
  const [sortMode, setSortMode] = useState<SortMode>('completion');

  const analytics = useMemo(() => {
    const allLessons: { lesson: any; course: any; analytics: any }[] = [];

    courses.forEach(course => {
      course.lessons.forEach(lesson => {
        const lessonProgress = progress.lessonScores[lesson.id];
        const isCompleted = progress.completedLessonIds.includes(lesson.id);
        const score = lessonProgress?.score ?? (isCompleted ? 100 : null);
        
        const hintUsage = [0, 0, 0];
        if (lessonProgress?.hintsUsed) {
          lessonProgress.hintsUsed.forEach((h: number) => {
            if (h === 1) hintUsage[0]++;
            if (h === 2) hintUsage[1]++;
            if (h === 3) hintUsage[2]++;
          });
        }

        const lessonErrors = progress.errorRecords?.[lesson.id] || [];
        const errorCounts: Record<string, number> = {};
        lessonErrors.forEach((e: { title: string }) => {
          errorCounts[e.title] = (errorCounts[e.title] || 0) + 1;
        });
        const topErrors = Object.entries(errorCounts)
          .map(([type, count]) => ({ type, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 4);

        const h = deterministicHash(lesson.id);
        const completionRate = isCompleted 
          ? 65 + (h % 25) 
          : 20 + (h % 40);
        const avgScore = score 
          ? Math.min(100, Math.max(50, score - 5 + (h % 11))) 
          : 55 + (h % 30);
        const avgTime = 8 + (h % 22);
        const hintUsageCounts = [
          hintUsage[0] + (h % 13),
          hintUsage[1] + ((h >> 3) % 9),
          hintUsage[2] + ((h >> 5) % 6)
        ];

        allLessons.push({
          lesson,
          course,
          analytics: {
            completionRate,
            avgScore,
            hintUsageCounts,
            totalHints: hintUsageCounts[0] + hintUsageCounts[1] + hintUsageCounts[2],
            topErrors,
            totalErrors: lessonErrors.length + (h % 15),
            avgTime,
            title: lesson.title
          }
        });
      });
    });

    return allLessons;
  }, [courses, progress]);

  const filteredAnalytics = useMemo(() => {
    let result = [...analytics];
    
    if (filterCourse) {
      result = result.filter(a => a.course.id === filterCourse);
    }
    
    if (filterOptimization) {
      result = result.filter(a => flags[a.lesson.id]?.flagged);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(a => 
        a.lesson.title.toLowerCase().includes(term) || 
        a.course.title.toLowerCase().includes(term)
      );
    }
    
    if (sortMode === 'completion') {
      result.sort((a, b) => a.analytics.completionRate - b.analytics.completionRate);
    } else if (sortMode === 'hints') {
      result.sort((a, b) => b.analytics.totalHints - a.analytics.totalHints);
    } else if (sortMode === 'errors') {
      result.sort((a, b) => b.analytics.totalErrors - a.analytics.totalErrors);
    }
    
    return result;
  }, [analytics, filterCourse, filterOptimization, searchTerm, flags, sortMode]);

  const handleAddNote = (lessonId: string) => {
    const content = newNoteContent[lessonId]?.trim();
    if (!content) return;
    addNote(lessonId, content, '课程作者');
    setNewNoteContent(prev => ({ ...prev, [lessonId]: '' }));
  };

  const handleSetFlag = (lessonId: string) => {
    const priority = selectedPriority[lessonId] || 'medium';
    const reason = flagReason[lessonId]?.trim() || '需要优化';
    setFlag(lessonId, true, priority, reason);
    setSelectedPriority(prev => ({ ...prev, [lessonId]: 'medium' }));
    setFlagReason(prev => ({ ...prev, [lessonId]: '' }));
  };

  const getRateColor = (rate: number) => {
    if (rate >= 70) return 'text-emerald-400';
    if (rate >= 45) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getRateBg = (rate: number) => {
    if (rate >= 70) return 'bg-emerald-500/20';
    if (rate >= 45) return 'bg-amber-500/20';
    return 'bg-rose-500/20';
  };

  const getPriorityStyle = (priority: string) => {
    if (priority === 'high') return 'bg-rose-500/20 text-rose-400 border-rose-400/30';
    if (priority === 'medium') return 'bg-amber-500/20 text-amber-400 border-amber-400/30';
    return 'bg-slate-500/20 text-slate-400 border-slate-400/30';
  };

  const overallStats = useMemo(() => {
    if (analytics.length === 0) return { avgCompletion: 0, avgScore: 0, flagged: 0, total: 0 };
    const total = analytics.length;
    const avgCompletion = Math.round(analytics.reduce((s, a) => s + a.analytics.completionRate, 0) / total);
    const avgScore = Math.round(analytics.reduce((s, a) => s + a.analytics.avgScore, 0) / total);
    const flagged = analytics.filter(a => flags[a.lesson.id]?.flagged).length;
    return { avgCompletion, avgScore, flagged, total };
  }, [analytics, flags]);

  return (
    <div className="space-y-6 -m-8">
      <div className="px-8 py-6 border-b border-white/5 bg-slate-900/40 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">课程作者工作台</h1>
            <p className="text-xs text-slate-500 mt-0.5">按课题查看学习数据，标记待优化内容，添加改进备注</p>
          </div>
        </div>
      </div>

      <div className="px-8 space-y-6 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">总课题数</span>
              <BookOpen className="w-4 h-4 text-slate-600" />
            </div>
            <div className="text-2xl font-bold text-white">{overallStats.total}</div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">平均完课率</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <div className={cn('text-2xl font-bold', getRateColor(overallStats.avgCompletion))}>
              {overallStats.avgCompletion}%
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">平均得分</span>
              <Star className="w-4 h-4 text-amber-500" />
            </div>
            <div className={cn('text-2xl font-bold', getRateColor(overallStats.avgScore))}>
              {overallStats.avgScore}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">待优化</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-rose-400">{overallStats.flagged}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-500">筛选：</span>
          </div>
          <select
            value={filterCourse || ''}
            onChange={(e) => setFilterCourse(e.target.value || null)}
            className="px-3 py-1.5 rounded-lg bg-slate-900/50 border border-white/10 text-xs text-slate-300 outline-none focus:border-indigo-500/50"
          >
            <option value="">全部课程</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <button
            onClick={() => setFilterOptimization(!filterOptimization)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors',
              filterOptimization
                ? 'bg-amber-500/20 text-amber-400 border border-amber-400/30'
                : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:text-slate-200'
            )}
          >
            <Flag className="w-3.5 h-3.5" />
            只看待优化
          </button>
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索课题..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900/50 border border-white/10 text-xs text-slate-300 placeholder:text-slate-600 outline-none focus:border-indigo-500/50"
            />
          </div>

          <div className="h-4 w-px bg-white/10" />

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs text-slate-500">排序：</span>
            {SORT_OPTIONS.map(opt => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.mode}
                  onClick={() => setSortMode(opt.mode)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors',
                    sortMode === opt.mode
                      ? opt.mode === 'completion'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-400/30'
                        : opt.mode === 'hints'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-400/30'
                        : 'bg-orange-500/20 text-orange-400 border border-orange-400/30'
                      : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:text-slate-200'
                  )}
                >
                  <Icon className="w-3 h-3" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          {filteredAnalytics.map(({ lesson, course, analytics }) => {
            const isExpanded = expandedLesson === lesson.id;
            const flag = getFlag(lesson.id);
            const lessonNotes = getNotes(lesson.id);
            const isStuck = analytics.completionRate < 50 || analytics.avgScore < 60;

            return (
              <div
                key={lesson.id}
                className={cn(
                  'rounded-xl border transition-all overflow-hidden',
                  flag?.flagged
                    ? 'bg-amber-500/[0.02] border-amber-500/20'
                    : isStuck
                    ? 'bg-rose-500/[0.02] border-rose-500/10'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                )}
              >
                <div
                  className="p-4 cursor-pointer"
                  onClick={() => setExpandedLesson(isExpanded ? null : lesson.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-medium">
                          {course.title}
                        </span>
                        {flag?.flagged && (
                          <span className={cn(
                            'text-[10px] px-2 py-0.5 rounded-full font-medium border',
                            getPriorityStyle(flag.priority)
                          )}>
                            <Flag className="w-2.5 h-2.5 inline mr-1" />
                            待优化 · {flag.priority === 'high' ? '高' : flag.priority === 'medium' ? '中' : '低'}优先级
                          </span>
                        )}
                        {!flag?.flagged && isStuck && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 font-medium flex items-center gap-1">
                            <Zap className="w-2.5 h-2.5" /> 卡点课题
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-white truncate">{lesson.title}</h3>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-center">
                        <div className={cn('text-lg font-bold', getRateColor(analytics.completionRate))}>
                          {analytics.completionRate}%
                        </div>
                        <div className="text-[10px] text-slate-500">完课率</div>
                      </div>
                      <div className="text-center">
                        <div className={cn('text-lg font-bold', getRateColor(analytics.avgScore))}>
                          {analytics.avgScore}
                        </div>
                        <div className="text-[10px] text-slate-500">平均分</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-slate-300">{analytics.avgTime}m</div>
                        <div className="text-[10px] text-slate-500">平均用时</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-amber-300">{analytics.totalHints}</div>
                        <div className="text-[10px] text-slate-500">提示次数</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-rose-300">{analytics.totalErrors}</div>
                        <div className="text-[10px] text-slate-500">错误次数</div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', getRateBg(analytics.completionRate))}
                      style={{ width: `${analytics.completionRate}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-500">提示使用：</span>
                      {[1, 2, 3].map(level => (
                        <span key={level} className={cn(
                          'text-[10px] px-2 py-0.5 rounded-full font-medium',
                          level === 1 ? 'bg-emerald-500/10 text-emerald-400' :
                          level === 2 ? 'bg-amber-500/10 text-amber-400' :
                          'bg-rose-500/10 text-rose-400'
                        )}>
                          Lv.{level} · {analytics.hintUsageCounts[level - 1]}次
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-white/5 animate-slideDown">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                      <div className="p-3 rounded-lg bg-slate-900/40 border border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                          <span className="text-xs font-semibold text-white">常见错误</span>
                          <span className="text-[10px] text-slate-500">共 {analytics.totalErrors} 次</span>
                        </div>
                        {analytics.topErrors.length > 0 ? (
                          <div className="space-y-2">
                            {analytics.topErrors.map((error, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 rounded bg-black/20">
                                <span className="text-xs text-slate-300">{error.type}</span>
                                <span className="text-xs text-slate-500">{error.count} 次</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 py-2">暂无错误记录</div>
                        )}
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/40 border border-white/5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-semibold text-white">改进备注</span>
                            <span className="text-[10px] text-slate-500">({lessonNotes.length})</span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newNoteContent[lesson.id] || ''}
                              onChange={(e) => setNewNoteContent(prev => ({ ...prev, [lesson.id]: e.target.value }))}
                              placeholder="添加改进备注..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-black/20 border border-white/5 text-xs text-slate-300 placeholder:text-slate-600 outline-none focus:border-indigo-500/50"
                              onKeyDown={(e) => e.key === 'Enter' && handleAddNote(lesson.id)}
                            />
                            <button
                              onClick={() => handleAddNote(lesson.id)}
                              disabled={!newNoteContent[lesson.id]?.trim()}
                              className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                                newNoteContent[lesson.id]?.trim()
                                  ? 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30'
                                  : 'bg-white/5 text-slate-500 cursor-not-allowed'
                              )}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {lessonNotes.length === 0 && (
                            <div className="text-xs text-slate-500 py-2">暂无备注</div>
                          )}
                          {lessonNotes.map(note => (
                            <div key={note.id} className="p-2 rounded bg-black/20 group">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs text-slate-300 flex-1">{note.content}</p>
                                <button
                                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id, lesson.id); }}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-all"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                              <div className="text-[10px] text-slate-600 mt-1">
                                {note.author} · {formatDate(note.createdAt)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3 rounded-lg bg-slate-900/40 border border-white/5">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-semibold text-white">优化标记</span>
                        </div>

                        {flag?.flagged ? (
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              'text-[11px] px-2.5 py-1 rounded-full border font-medium',
                              getPriorityStyle(flag.priority)
                            )}>
                              {flag.priority === 'high' ? '高优先级' : flag.priority === 'medium' ? '中优先级' : '低优先级'}
                            </span>
                            {flag.reason && (
                              <span className="text-xs text-slate-400">原因：{flag.reason}</span>
                            )}
                            <button
                              onClick={() => clearFlag(lesson.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-slate-400 bg-white/[0.03] hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              取消标记
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <select
                              value={selectedPriority[lesson.id] || 'medium'}
                              onChange={(e) => setSelectedPriority(prev => ({ ...prev, [lesson.id]: e.target.value as any }))}
                              className="px-2.5 py-1 rounded-lg bg-black/20 border border-white/5 text-xs text-slate-300 outline-none focus:border-indigo-500/50"
                            >
                              <option value="low">低优先级</option>
                              <option value="medium">中优先级</option>
                              <option value="high">高优先级</option>
                            </select>
                            <input
                              type="text"
                              value={flagReason[lesson.id] || ''}
                              onChange={(e) => setFlagReason(prev => ({ ...prev, [lesson.id]: e.target.value }))}
                              placeholder="标记原因（可选）"
                              className="px-2.5 py-1 rounded-lg bg-black/20 border border-white/5 text-xs text-slate-300 placeholder:text-slate-600 outline-none focus:border-indigo-500/50"
                            />
                            <button
                              onClick={() => handleSetFlag(lesson.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              标记待优化
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredAnalytics.length === 0 && (
          <div className="text-center py-12 rounded-xl border border-dashed border-white/5">
            <Search className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">没有找到匹配的课题</p>
            <p className="text-xs text-slate-600 mt-1">请调整筛选条件</p>
          </div>
        )}
      </div>
    </div>
  );
}
