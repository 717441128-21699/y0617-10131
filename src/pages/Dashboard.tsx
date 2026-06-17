import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, CheckCircle2, Lock, Clock, Star, 
  TrendingUp, Target, Award, Zap, ChevronRight,
  PlayCircle, GraduationCap, Sparkles
} from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useCourseStore } from '../store/courseStore';
import { cn } from '../lib/utils';

const DIFFICULTY_LABEL: Record<string, { label: string; color: string }> = {
  beginner: { label: '入门', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20' },
  intermediate: { label: '进阶', color: 'bg-amber-500/15 text-amber-300 border-amber-400/20' },
  advanced: { label: '高级', color: 'bg-rose-500/15 text-rose-300 border-rose-400/20' }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { progress } = useUserStore();
  const { courses } = useCourseStore();

  const allLessons = courses.flatMap(c => c.lessons.map(l => ({
    id: l.id,
    prerequisiteLessonIds: l.prerequisiteLessonIds
  })));

  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const completedCount = progress.completedLessonIds.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const inProgressCount = progress.inProgressLessonId ? 1 : 0;
  const lockedCount = totalLessons - completedCount - inProgressCount - 
    allLessons.filter(l => 
      !progress.completedLessonIds.includes(l.id) &&
      l.id !== progress.inProgressLessonId &&
      (l.prerequisiteLessonIds.length === 0 || l.prerequisiteLessonIds.every(p => progress.completedLessonIds.includes(p)))
    ).length;

  // Build path data
  const firstCourse = courses[0];
  const firstCourseLessons = firstCourse.lessons.map(l => {
    let status: 'locked' | 'unlocked' | 'completed' | 'in-progress';
    if (progress.completedLessonIds.includes(l.id)) status = 'completed';
    else if (l.id === progress.inProgressLessonId) status = 'in-progress';
    else if (l.prerequisiteLessonIds.length === 0 || 
             l.prerequisiteLessonIds.every(p => progress.completedLessonIds.includes(p))) status = 'unlocked';
    else status = 'locked';
    return { ...l, status };
  });

  const recentLessons = progress.completedLessonIds.slice(-3).reverse().map(id => {
    for (const c of courses) {
      const l = c.lessons.find(x => x.id === id);
      if (l) return { ...l, courseId: c.id, courseTitle: c.title };
    }
    return null;
  }).filter(Boolean) as Array<{ id: string; title: string; courseId: string; courseTitle: string }>;

  const StatCard = ({ 
    icon: Icon, 
    label, 
    value, 
    sub, 
    gradientFrom, 
    gradientTo 
  }: { 
    icon: any; label: string; value: string | number; sub?: string;
    gradientFrom: string; gradientTo: string;
  }) => (
    <div className="p-5 rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.05] transition-all duration-300 group hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-4">
        <div 
          className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
          style={{ background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)` }}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
        {sub && (
          <div className="flex items-center gap-1 text-xs text-emerald-400">
            <TrendingUp className="w-3 h-3" />
            {sub}
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
      <p className="text-sm text-slate-400 mt-1">{label}</p>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 animate-fadeIn">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl p-8 lg:p-10 border border-white/5"
               style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.12) 0%, rgba(118,75,162,0.08) 40%, rgba(16,185,129,0.06) 100%)' }}>
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-20"
               style={{ background: '#667eea' }} />
          <div className="absolute bottom-0 left-1/3 w-60 h-60 rounded-full blur-3xl opacity-15"
               style={{ background: '#10b981' }} />
        </div>
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-xs font-medium text-slate-300">
                欢迎回来，继续你的编程之旅 ✨
              </span>
            </div>
            <h2 
              className="text-4xl lg:text-5xl font-bold tracking-tight mb-4"
              style={{ 
                fontFamily: '"DM Serif Display", Georgia, serif',
                background: 'linear-gradient(135deg, #ffffff 0%, #c7d2fe 50%, #a7f3d0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              {progress.completedLessonIds.length === 0 
                ? '开启你的编程旅程'
                : '坚持学习，你做得很棒！'
              }
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              学习编程就像学习一门新语言——关键在于持续练习和实际动手。 
              三阶段引导式教学帮你建立扎实的编程思维，每一步都有提示和解析。
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button 
                onClick={() => navigate('/courses')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                <BookOpen className="w-4 h-4" />
                浏览课程
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => navigate(`/course/${firstCourse.id}/lesson/${firstCourseLessons.find(l => l.status !== 'locked')?.id || firstCourseLessons[0].id}`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <PlayCircle className="w-4 h-4 text-emerald-400" />
                {progress.inProgressLessonId ? '继续学习' : '立即开始'}
              </button>
            </div>
          </div>

          {/* Progress ring */}
          <div className="relative shrink-0">
            <div className="w-44 h-44 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#667eea" />
                    <stop offset="50%" stopColor="#764ba2" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <circle
                  cx="60" cy="60" r="50"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="10"
                />
                <circle
                  cx="60" cy="60" r="50"
                  fill="none"
                  stroke="url(#progressGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={314}
                  strokeDashoffset={314 * (1 - progressPercent / 100)}
                  style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-white">{progressPercent}%</span>
                <span className="text-xs text-slate-400 mt-1">总体进度</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={GraduationCap} label="已完成课题" value={`${completedCount}/${totalLessons}`} sub="+2 本周" gradientFrom="#667eea" gradientTo="#764ba2" />
        <StatCard icon={Star} label="累计积分" value={progress.totalPoints} sub="学习奖励" gradientFrom="#f59e0b" gradientTo="#ef4444" />
        <StatCard icon={CheckCircle2} label="解锁课题" value={`${Math.max(0, totalLessons - Math.max(0, lockedCount))}`} gradientFrom="#10b981" gradientTo="#0ea5e9" />
        <StatCard icon={Award} label="获得成就" value={progress.achievements.length} gradientFrom="#ec4899" gradientTo="#8b5cf6" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Learning path */}
        <section className="lg:col-span-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                学习路径图
              </h3>
              <p className="text-xs text-slate-500 mt-1">按顺序完成课题，解锁新内容</p>
            </div>
            <button 
              onClick={() => navigate('/courses')}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              查看全部 <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {firstCourseLessons.map((lesson, idx) => {
              const statusConfig = {
                'completed': { 
                  border: 'border-emerald-400/30 bg-emerald-500/5', 
                  badge: 'bg-emerald-500 text-white',
                  icon: CheckCircle2,
                  iconColor: 'text-emerald-400',
                  dot: 'bg-emerald-400'
                },
                'in-progress': { 
                  border: 'border-indigo-400/40 bg-indigo-500/10', 
                  badge: '',
                  icon: PlayCircle,
                  iconColor: 'text-indigo-400',
                  dot: 'bg-indigo-400 animate-pulse'
                },
                'unlocked': { 
                  border: 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20', 
                  badge: '',
                  icon: Clock,
                  iconColor: 'text-slate-500',
                  dot: 'bg-slate-500'
                },
                'locked': { 
                  border: 'border-white/5 bg-white/[0.01] opacity-60', 
                  badge: '',
                  icon: Lock,
                  iconColor: 'text-slate-600',
                  dot: 'bg-slate-700'
                }
              }[lesson.status];
              const StatusIcon = statusConfig.icon;
              const score = progress.lessonScores[lesson.id];
              
              return (
                <div key={lesson.id} className="flex items-start gap-4">
                  {/* Dot with line */}
                  <div className="flex flex-col items-center shrink-0 pt-1.5">
                    <div className={cn('w-3.5 h-3.5 rounded-full shadow-sm', statusConfig.dot)} />
                    {idx < firstCourseLessons.length - 1 && (
                      <div className={cn(
                        'w-0.5 flex-1 min-h-[40px] mt-1',
                        lesson.status === 'completed' ? 'bg-emerald-500/40' : 'bg-white/5'
                      )} />
                    )}
                  </div>

                  {/* Card */}
                  <button
                    disabled={lesson.status === 'locked'}
                    onClick={() => navigate(`/course/${firstCourse.id}/lesson/${lesson.id}`)}
                    className={cn(
                      'flex-1 text-left p-4 rounded-xl border transition-all duration-200',
                      statusConfig.border,
                      lesson.status !== 'locked' && 'cursor-pointer hover:-translate-y-0.5'
                    )}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-white/5', statusConfig.iconColor)}>
                        <StatusIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-200">
                            {String(idx + 1).padStart(2, '0')}. {lesson.title}
                          </span>
                          {lesson.status === 'completed' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5" /> 已完成
                            </span>
                          )}
                          {lesson.status === 'in-progress' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-medium flex items-center gap-1">
                              <Zap className="w-2.5 h-2.5" /> 进行中
                            </span>
                          )}
                          {lesson.status === 'locked' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-500 font-medium">
                              🔒 需先完成前置
                            </span>
                          )}
                        </div>
                      </div>
                      {score && (
                        <div className="text-right shrink-0">
                          <p className={cn(
                            'text-sm font-bold',
                            score.score >= 85 ? 'text-emerald-400' : score.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                          )}>
                            {score.score}分
                          </p>
                          {score.hintsUsed.length > 0 && (
                            <p className="text-[10px] text-slate-500">
                              使用{score.hintsUsed.length}次提示
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right column */}
        <section className="space-y-6">
          {/* Achievements */}
          <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
              <Award className="w-5 h-5 text-amber-400" />
              成就徽章
            </h3>
            <div className="space-y-3">
              {progress.achievements.map(a => (
                <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-500/5 to-rose-500/5 border border-amber-400/10">
                  <span className="text-2xl">{a.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-amber-100">{a.name}</p>
                    <p className="text-[11px] text-amber-200/60 truncate">{a.description}</p>
                  </div>
                </div>
              ))}
              {progress.achievements.length < 4 && (
                <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-white/10 opacity-60">
                  <span className="text-2xl grayscale">🏆</span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500">更多成就待解锁</p>
                    <p className="text-[11px] text-slate-600">继续学习以获得更多徽章</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent */}
          <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
              <Clock className="w-5 h-5 text-cyan-400" />
              最近学习
            </h3>
            {recentLessons.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-sm text-slate-500">还没有学习记录</p>
                <p className="text-xs text-slate-600 mt-1">从第一个课题开始吧！</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentLessons.map(l => {
                  const s = progress.lessonScores[l.id];
                  return (
                    <button
                      key={l.id}
                      onClick={() => navigate(`/course/${l.courseId}/lesson/${l.id}`)}
                      className="w-full text-left p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white">{l.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">{l.courseTitle}</p>
                        </div>
                        {s && (
                          <span className={cn(
                            'text-sm font-bold shrink-0',
                            s.score >= 85 ? 'text-emerald-400' : s.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                          )}>
                            {s.score}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
