import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Filter, Lock, Clock, Users, ChevronDown,
  Star, CheckCircle2, BookOpen, Zap, ArrowRight,
  GraduationCap, AlertCircle, X
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useUserStore } from '../store/userStore';
import { cn } from '../lib/utils';
import type { Category, Difficulty, LessonStatus } from '../types';

const DIFFICULTY_LABEL: Record<Difficulty, { label: string; color: string; dot: string }> = {
  beginner: { label: '入门', color: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20', dot: 'bg-emerald-400' },
  intermediate: { label: '进阶', color: 'text-amber-300 bg-amber-500/10 border-amber-400/20', dot: 'bg-amber-400' },
  advanced: { label: '高级', color: 'text-rose-300 bg-rose-500/10 border-rose-400/20', dot: 'bg-rose-400' }
};

const CATEGORY_LABEL: Record<Category, { label: string; icon: string }> = {
  javascript: { label: 'JavaScript', icon: '📜' },
  python: { label: 'Python', icon: '🐍' },
  algorithm: { label: '算法', icon: '🧮' },
  'html-css': { label: 'HTML/CSS', icon: '🎨' }
};

export default function CourseList() {
  const navigate = useNavigate();
  const { courses } = useCourseStore();
  const { progress, isLessonUnlocked, isCourseUnlocked } = useUserStore();
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [unlockMessage, setUnlockMessage] = useState<string | null>(null);

  // 从重定向中读取解锁提示
  useEffect(() => {
    const msg = sessionStorage.getItem('unlock_message');
    if (msg) {
      setUnlockMessage(msg);
      sessionStorage.removeItem('unlock_message');
      // 4秒后自动消失
      const t = setTimeout(() => setUnlockMessage(null), 4000);
      return () => clearTimeout(t);
    }
  }, []);

  const allLessons = courses.flatMap(c => c.lessons.map(l => ({
    id: l.id,
    prerequisiteLessonIds: l.prerequisiteLessonIds
  })));

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
      if (searchTerm) {
        const s = searchTerm.toLowerCase();
        if (!c.title.toLowerCase().includes(s) && !c.description.toLowerCase().includes(s)) return false;
      }
      return true;
    });
  }, [courses, categoryFilter, difficultyFilter, searchTerm]);

  const getLessonStatus = (courseId: string, lessonId: string, prereqs: string[]): LessonStatus => {
    if (progress.completedLessonIds.includes(lessonId)) return 'completed';
    if (progress.inProgressLessonId === lessonId) return 'in-progress';
    const allList = allLessons;
    if (isLessonUnlocked(lessonId, allList)) return 'unlocked';
    return 'locked';
  };

  const getCourseProgress = (course: any) => {
    const total = course.lessons.length;
    const done = course.lessons.filter((l: any) => progress.completedLessonIds.includes(l.id)).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-fadeIn">
      {/* 解锁提示 banner */}
      {unlockMessage && (
        <div className="relative p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3 animate-slideDown">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-amber-300">🔒 该内容尚未解锁</div>
            <div className="text-xs text-amber-400/80 mt-1">{unlockMessage}</div>
            <div className="text-xs text-slate-500 mt-2">请先完成下方标记为「可学习」的内容</div>
          </div>
          <button 
            onClick={() => setUnlockMessage(null)}
            className="text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 
            className="text-3xl font-bold text-white tracking-tight"
            style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
          >
            课程中心
          </h1>
          <p className="text-slate-400 text-sm mt-1.5">
            共 {courses.length} 门课程 · {courses.reduce((s, c) => s + c.lessons.length, 0)} 个课题
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="搜索课程名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/40 focus:bg-white/[0.05] transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-400">共 {filteredCourses.length} 门</span>
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div className="space-y-3 p-5 rounded-2xl border border-white/5 bg-white/[0.02]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">分类:</span>
          <div className="flex flex-wrap gap-2">
            {(['all', 'javascript', 'python', 'algorithm', 'html-css'] as const).map(cat => {
              const active = categoryFilter === cat;
              const label = cat === 'all' ? '全部' : CATEGORY_LABEL[cat].label;
              const icon = cat === 'all' ? '✨' : CATEGORY_LABEL[cat].icon;
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all',
                    active
                      ? 'text-white shadow-md'
                      : 'text-slate-400 bg-white/[0.03] border border-white/5 hover:text-slate-200 hover:bg-white/[0.06]'
                  )}
                  style={active ? { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } : {}}
                >
                  <span>{icon}</span>
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-14">难度:</span>
          <div className="flex flex-wrap gap-2">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(diff => {
              const active = difficultyFilter === diff;
              const label = diff === 'all' ? '不限' : DIFFICULTY_LABEL[diff].label;
              return (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={cn(
                    'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all',
                    active
                      ? diff === 'all'
                        ? 'text-white shadow-md border-transparent'
                        : `${DIFFICULTY_LABEL[diff].color} shadow-sm`
                      : 'text-slate-400 bg-white/[0.03] border-white/5 hover:text-slate-200 hover:bg-white/[0.06]'
                  )}
                  style={active && diff === 'all' ? { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } : {}}
                >
                  {diff !== 'all' && <span className={cn('w-1.5 h-1.5 rounded-full', DIFFICULTY_LABEL[diff].dot)} />}
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Course grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {filteredCourses.map(course => {
          const prog = getCourseProgress(course);
          const categoryInfo = CATEGORY_LABEL[course.category];
          const diffInfo = DIFFICULTY_LABEL[course.difficulty];
          const firstUnlocked = course.lessons.find(l => 
            getLessonStatus(course.id, l.id, l.prerequisiteLessonIds) !== 'locked'
          );
          const isExpanded = expandedCourseId === course.id;
          const prerequisiteCoursesMet = course.prerequisiteCourseIds.length === 0 ||
            course.prerequisiteCourseIds.every(pid => {
              const pc = courses.find(c => c.id === pid);
              return pc && pc.lessons.every(l => progress.completedLessonIds.includes(l.id));
            });

          return (
            <div
              key={course.id}
              className={cn(
                'group relative overflow-hidden rounded-2xl border bg-white/[0.02] backdrop-blur-sm transition-all duration-300',
                prerequisiteCoursesMet
                  ? 'border-white/5 hover:border-white/10 hover:bg-white/[0.04]'
                  : 'border-white/5 opacity-70'
              )}
            >
              {/* Cover */}
              <div className="h-44 relative overflow-hidden">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0" style={{ 
                  background: 'linear-gradient(to bottom, rgba(10,15,30,0.3) 0%, rgba(10,15,30,0.85) 100%)' 
                }} />
                <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/40 backdrop-blur text-slate-200 border border-white/10">
                      <span>{categoryInfo.icon}</span>
                      {categoryInfo.label}
                    </span>
                    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border', diffInfo.color)}>
                      <span className={cn('w-1.5 h-1.5 rounded-full', diffInfo.dot)} />
                      {diffInfo.label}
                    </span>
                  </div>
                  {!prerequisiteCoursesMet && (
                    <div className="shrink-0 px-2.5 py-1 rounded-full bg-rose-500/20 backdrop-blur border border-rose-400/30 flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-rose-300" />
                      <span className="text-[11px] font-medium text-rose-200">需先修课程</span>
                    </div>
                  )}
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 
                    className="text-xl font-bold text-white tracking-tight mb-1"
                    style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                  >
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-300/80 line-clamp-2">{course.description}</p>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">
                {/* Meta */}
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    {course.lessons.length} 个课题
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    约 {course.estimatedHours} 小时
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    {course.enrolledCount.toLocaleString()} 人学习
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                      学习进度
                    </span>
                    <span className="font-semibold text-slate-300">{prog.done}/{prog.total} ({prog.percent}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ 
                        width: `${prog.percent}%`,
                        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #10b981 100%)'
                      }}
                    />
                  </div>
                </div>

                {/* Lessons expandable */}
                <div className="border-t border-white/5 pt-4">
                  <button
                    onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                    className="w-full flex items-center justify-between text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-indigo-400" />
                      查看课程大纲 ({course.lessons.length} 个课题)
                    </span>
                    <ChevronDown className={cn('w-4 h-4 transition-transform', isExpanded && 'rotate-180')} />
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-2 animate-slideDown">
                      {course.lessons.map((lesson, idx) => {
                        const status = getLessonStatus(course.id, lesson.id, lesson.prerequisiteLessonIds);
                        const statusConfig = {
                          'completed': { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                          'in-progress': { icon: Zap, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                          'unlocked': { icon: Star, color: 'text-slate-500', bg: 'bg-white/[0.03]' },
                          'locked': { icon: Lock, color: 'text-slate-600', bg: 'bg-white/[0.02]' }
                        }[status];
                        const Icon = statusConfig.icon;
                        const score = progress.lessonScores[lesson.id];
                        
                        return (
                          <button
                            key={lesson.id}
                            disabled={status === 'locked' || !prerequisiteCoursesMet}
                            onClick={() => navigate(`/course/${course.id}/lesson/${lesson.id}`)}
                            className={cn(
                              'w-full text-left p-3 rounded-xl flex items-center gap-3 transition-all',
                              status === 'locked' || !prerequisiteCoursesMet
                                ? 'opacity-60 cursor-not-allowed bg-white/[0.01]'
                                : statusConfig.bg + ' hover:-translate-y-0.5 cursor-pointer border border-transparent hover:border-white/10'
                            )}
                          >
                            <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/[0.03]', statusConfig.color)}>
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-200 truncate">
                                {String(idx + 1).padStart(2, '0')}. {lesson.title}
                              </p>
                              {status === 'locked' && (
                                <p className="text-[10px] text-slate-600 mt-0.5">
                                  需先完成前置课题
                                </p>
                              )}
                            </div>
                            {score && (
                              <div className="text-right shrink-0">
                                <p className={cn(
                                  'text-xs font-bold',
                                  score.score >= 85 ? 'text-emerald-400' : score.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                                )}>
                                  {score.score}分
                                </p>
                              </div>
                            )}
                            {status !== 'locked' && prerequisiteCoursesMet && !score && (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* CTA */}
                <button
                  disabled={!prerequisiteCoursesMet || !firstUnlocked}
                  onClick={() => firstUnlocked && navigate(`/course/${course.id}/lesson/${firstUnlocked.id}`)}
                  className={cn(
                    'w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2',
                    prerequisiteCoursesMet && firstUnlocked
                      ? 'text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                      : 'bg-white/[0.03] text-slate-500 cursor-not-allowed border border-white/5'
                  )}
                  style={prerequisiteCoursesMet && firstUnlocked ? { 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  } : {}}
                >
                  {prog.done > 0 ? '继续学习' : '开始学习'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredCourses.length === 0 && (
          <div className="col-span-full text-center py-20">
            <Search className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">没有找到匹配的课程</p>
            <p className="text-sm text-slate-600 mt-1">尝试修改筛选条件或搜索关键词</p>
          </div>
        )}
      </div>
    </div>
  );
}
