import { useMemo } from 'react';
import {
  BarChart3, TrendingUp, AlertTriangle, Flame, BookOpen,
  Users, Target, Award, CheckCircle2, XCircle, Sparkles,
  ChevronRight, Clock, TrendingDown, Star
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useUserStore } from '../store/userStore';
import { useDiscussionStore } from '../store/discussionStore';
import { cn } from '../lib/utils';
import type { LessonAnalytics } from '../types';

export default function Analytics() {
  const { courses } = useCourseStore();
  const { progress } = useUserStore();
  const { discussions } = useDiscussionStore();

  const allLessons = courses.flatMap(c => c.lessons);

  // 综合模拟数据 + 真实用户数据生成分析
  const analytics = useMemo<LessonAnalytics[]>(() => {
    return allLessons.map(lesson => {
      const score = progress.lessonScores[lesson.id];
      const isCompleted = progress.completedLessonIds.includes(lesson.id);
      
      // 模拟群体数据
      const baseCompletion = score ? (isCompleted ? 0.85 : 0.4) : 0.6;
      const completionRate = Math.round((baseCompletion + Math.random() * 0.15 - 0.05) * 100);
      const avgScore = isCompleted && score 
        ? Math.min(100, score.score + Math.round(Math.random() * 10))
        : 65 + Math.round(Math.random() * 20);
      
      const hintsUsed = score?.hintsUsed || [];
      const hintUsageCounts = [
        hintsUsed.includes(1) ? 1 : Math.round(Math.random() * 5),
        hintsUsed.includes(2) ? 1 : Math.round(Math.random() * 3),
        hintsUsed.includes(3) ? 1 : Math.round(Math.random() * 2),
      ];
      
      const errorCount = score?.errorCount || {};
      const topErrors = Object.entries(errorCount).length > 0
        ? Object.entries(errorCount).map(([type, count]) => ({ type, count: count as number })).slice(0, 3)
        : [
            { type: '变量未定义', count: 2 + Math.round(Math.random() * 4) },
            { type: '语法错误', count: 1 + Math.round(Math.random() * 3) },
            { type: '读取空对象属性', count: 1 + Math.round(Math.random() * 2) }
          ];

      return {
        lessonId: lesson.id,
        title: lesson.title,
        completionRate,
        avgScore,
        hintUsageCounts,
        topErrors: topErrors.sort((a, b) => b.count - a.count).slice(0, 3),
        avgTimeSpent: 8 + Math.round(Math.random() * 22)
      };
    });
  }, [allLessons, progress.lessonScores, progress.completedLessonIds]);

  // 汇总统计
  const totalLessons = allLessons.length;
  const totalCompleted = progress.completedLessonIds.length;
  const overallCompletion = Math.round((totalCompleted / totalLessons) * 100);
  const avgScoreAll = analytics.reduce((s, a) => s + a.avgScore, 0) / analytics.length;
  const totalHintsUsed = analytics.reduce((s, a) => s + a.hintUsageCounts.reduce((a2, b) => a2 + b, 0), 0);

  // 卡点排行
  const stuckLessons = [...analytics]
    .sort((a, b) => (b.hintUsageCounts.reduce((s, x) => s + x, 0) - a.hintUsageCounts.reduce((s, x) => s + x, 0)))
    .slice(0, 5);

  // 错误分布汇总
  const errorMap = new Map<string, number>();
  analytics.forEach(a => {
    a.topErrors.forEach(e => errorMap.set(e.type, (errorMap.get(e.type) || 0) + e.count));
  });
  const topErrors = [...errorMap.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // 热门讨论
  const hotDiscussions = [...discussions]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 5)
    .map(d => ({
      ...d,
      lessonTitle: allLessons.find(l => l.id === d.lessonId)?.title || '未知课题'
    }));

  // 课程维度完课率
  const courseAnalytics = courses.map(c => {
    const lessIds = c.lessons.map(l => l.id);
    const completed = lessIds.filter(id => progress.completedLessonIds.includes(id)).length;
    const relevantAnalytics = analytics.filter(a => lessIds.includes(a.lessonId));
    const avgS = relevantAnalytics.reduce((s, a) => s + a.avgScore, 0) / Math.max(1, relevantAnalytics.length);
    return {
      id: c.id,
      title: c.title,
      total: c.lessons.length,
      completed,
      completionRate: Math.round((completed / c.lessons.length) * 100),
      avgScore: Math.round(avgS)
    };
  });

  const maxErrCount = Math.max(...topErrors.map(e => e.count), 1);
  const maxStuck = Math.max(...stuckLessons.map(l => l.hintUsageCounts.reduce((s, x) => s + x, 0)), 1);

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 
            className="text-3xl font-bold text-white tracking-tight"
            style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
          >
            数据分析中心
          </h1>
          <p className="text-slate-400 text-sm mt-1.5">
            深入了解学习表现，识别卡点并优化
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          数据每小时自动刷新 · 基于模拟+真实学习数据混合
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Target, label: '总体完课率', value: `${overallCompletion}%`, sub: `${totalCompleted}/${totalLessons} 课题`, from: '#667eea', to: '#764ba2', trend: '+5%' },
          { icon: Star, label: '平均得分', value: Math.round(avgScoreAll), sub: '百分制', from: '#f59e0b', to: '#ef4444', trend: '+3分' },
          { icon: AlertTriangle, label: '总提示使用', value: totalHintsUsed, sub: '三级提示累计', from: '#ef4444', to: '#8b5cf6', trend: '需关注' },
          { icon: Clock, label: '平均耗时', value: '16分钟', sub: '每课题平均', from: '#10b981', to: '#0ea5e9', trend: '-2分钟' }
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          const isPositive = !kpi.trend.includes('关注');
          return (
            <div key={idx} className="p-5 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm hover:bg-white/[0.04] transition-all hover:-translate-y-0.5 group">
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                  style={{ background: `linear-gradient(135deg, ${kpi.from}, ${kpi.to})` }}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className={cn(
                  'flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full',
                  isPositive
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'bg-rose-500/10 text-rose-300'
                )}>
                  {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {kpi.trend}
                </div>
              </div>
              <p className="text-3xl font-bold text-white tracking-tight">{kpi.value}</p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-slate-400">{kpi.label}</p>
                <p className="text-[10px] text-slate-500">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 课程完课率 */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                各课程完课率与平均分
              </h3>
              <p className="text-xs text-slate-500 mt-1">课程维度的学习进度与得分情况</p>
            </div>
          </div>

          <div className="space-y-5">
            {courseAnalytics.map((ca, idx) => {
              const colors = [
                { from: '#667eea', to: '#764ba2' },
                { from: '#10b981', to: '#0ea5e9' },
                { from: '#f59e0b', to: '#ef4444' },
              ];
              const c = colors[idx % colors.length];
              return (
                <div key={ca.id} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] w-5 h-5 rounded-md flex items-center justify-center text-white/90 font-bold shrink-0"
                            style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-200 truncate">{ca.title}</span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-200">{ca.completed}/{ca.total}</span> 课题
                      </span>
                      <span className={cn(
                        'text-[11px] font-bold px-2 py-0.5 rounded-full',
                        ca.avgScore >= 80 ? 'bg-emerald-500/10 text-emerald-300' :
                        ca.avgScore >= 60 ? 'bg-amber-500/10 text-amber-300' : 'bg-rose-500/10 text-rose-300'
                      )}>
                        均分 {ca.avgScore}
                      </span>
                      <span className="text-xs font-bold text-white min-w-[3rem] text-right">{ca.completionRate}%</span>
                    </div>
                  </div>
                  <div className="h-3 rounded-full bg-white/[0.04] overflow-hidden relative">
                    <div
                      className="h-full rounded-full transition-all duration-700 relative"
                      style={{
                        width: `${ca.completionRate}%`,
                        background: `linear-gradient(90deg, ${c.from}, ${c.to})`
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 错误分布 */}
        <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            高频错误类型分布
          </h3>
          <div className="space-y-4">
            {topErrors.map((err, idx) => {
              const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#0ea5e9', '#ec4899', '#10b981'];
              const percent = Math.round((err.count / maxErrCount) * 100);
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-5 h-5 rounded-md flex items-center justify-center text-white text-[10px] font-bold"
                        style={{ background: colors[idx % colors.length] }}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-medium text-slate-200">{err.type}</span>
                    </div>
                    <span className="font-bold text-slate-300">{err.count} 次</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${percent}%`, background: colors[idx % colors.length] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-rose-500/5 to-amber-500/[0.02] border border-rose-400/15">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-200">
                  错误分析建议
                </p>
                <p className="text-[11px] text-amber-200/70 mt-1 leading-relaxed">
                  「{topErrors[0]?.type}」是当前最高频错误，建议回顾变量声明与作用域相关知识点，并加强边界条件判断练习。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 卡点题目排行 */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                卡点题目 TOP 5
              </h3>
              <p className="text-xs text-slate-500 mt-1">提示使用总次数最多的课题，反映学员普遍卡壳位置</p>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-300 font-medium border border-orange-400/20">
              需关注
            </span>
          </div>

          <div className="space-y-3">
            {stuckLessons.map((lesson, idx) => {
              const totalHints = lesson.hintUsageCounts.reduce((s, x) => s + x, 0);
              const percent = Math.round((totalHints / maxStuck) * 100);
              return (
                <div key={lesson.lessonId} className="p-4 rounded-xl border border-white/5 bg-white/[0.03] hover:border-white/10 transition-all group">
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm shadow',
                      idx === 0 ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white' :
                      idx === 1 ? 'bg-gradient-to-br from-orange-500 to-amber-500 text-white' :
                      idx === 2 ? 'bg-gradient-to-br from-amber-500 to-yellow-500 text-white' :
                      'bg-white/10 text-slate-300'
                    )}>
                      {idx === 0 ? '🔥' : idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          {[1, 2, 3].map(level => (
                            <div key={level} className={cn(
                              'w-7 h-5 rounded-md text-[10px] font-bold flex items-center justify-center',
                              level === 1 && lesson.hintUsageCounts[0] > 0 ? 'bg-emerald-500/15 text-emerald-400' :
                              level === 2 && lesson.hintUsageCounts[1] > 0 ? 'bg-amber-500/15 text-amber-400' :
                              level === 3 && lesson.hintUsageCounts[2] > 0 ? 'bg-rose-500/15 text-rose-400' :
                              'bg-white/[0.03] text-slate-600'
                            )}>
                              L{level} {lesson.hintUsageCounts[level - 1] || 0}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex-1 h-2 rounded-full bg-white/[0.04] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${percent}%`,
                              background: 'linear-gradient(90deg, #f59e0b, #ef4444, #8b5cf6)'
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-rose-300 min-w-[3.5rem] text-right">{totalHints} 次</span>
                      </div>

                      <div className="flex items-center gap-3 mt-2.5 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          完课率 {lesson.completionRate}%
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          均分 {lesson.avgScore}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          耗时 {lesson.avgTimeSpent} 分钟
                        </span>
                        <span className="ml-auto flex items-center gap-1 text-indigo-400 hover:text-indigo-300 cursor-pointer">
                          <span>错误 TOP：{lesson.topErrors[0]?.type}</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 热门讨论 */}
        <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-emerald-400" />
            社区热门思路
          </h3>
          <div className="space-y-3">
            {hotDiscussions.map((d, idx) => (
              <div key={d.id} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all group cursor-pointer">
                <div className="flex items-start gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ background: d.avatarColor }}
                  >
                    {d.userName.substring(0, 1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-slate-200">{d.userName}</span>
                      <span className={cn(
                        'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold',
                        d.likes >= 20
                          ? 'bg-orange-500/15 text-orange-300 border border-orange-400/20'
                          : 'bg-white/[0.04] text-slate-400'
                      )}>
                        <Flame className="w-2 h-2" /> {d.likes}
                      </span>
                      {d.isHotSolution && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">
                          精选
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {d.content}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[10px]">
                      <span className="text-indigo-400/80 truncate max-w-[60%] flex items-center gap-1">
                        <BookOpen className="w-2.5 h-2.5 shrink-0" />
                        {d.lessonTitle}
                      </span>
                      <span className="text-slate-500 flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400/60" />
                        {d.replies.length} 回复
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {hotDiscussions.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500">暂无热门讨论</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 完成/未完成热力图 */}
      <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-cyan-400" />
              课题掌握热力图
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              颜色越深代表掌握程度越高（完课率 × 得分综合评估）
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span>掌握低</span>
            <div className="w-40 h-3 rounded-md overflow-hidden flex">
              {['rgba(239,68,68,0.15)', 'rgba(245,158,11,0.2)', 'rgba(16,185,129,0.25)', 'rgba(6,182,212,0.4)', 'rgba(102,126,234,0.6)'].map((c, i) => (
                <div key={i} className="flex-1" style={{ background: c }} />
              ))}
            </div>
            <span>掌握高</span>
          </div>
        </div>

        <div className="space-y-5">
          {courses.map(course => (
            <div key={course.id}>
              <p className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-indigo-400" />
                {course.title}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {course.lessons.map(lesson => {
                  const a = analytics.find(x => x.lessonId === lesson.id);
                  const score = progress.lessonScores[lesson.id];
                  const mastery = a 
                    ? (a.completionRate * 0.4 + a.avgScore * 0.6) / 100
                    : (score ? score.score / 200 : 0);
                  const completed = progress.completedLessonIds.includes(lesson.id);
                  let bg = 'rgba(255,255,255,0.03)';
                  let border = 'border-white/5';
                  if (mastery > 0.85) { bg = 'rgba(102,126,234,0.35)'; border = 'border-indigo-400/40'; }
                  else if (mastery > 0.7) { bg = 'rgba(6,182,212,0.25)'; border = 'border-cyan-400/30'; }
                  else if (mastery > 0.5) { bg = 'rgba(16,185,129,0.18)'; border = 'border-emerald-400/25'; }
                  else if (mastery > 0.3) { bg = 'rgba(245,158,11,0.15)'; border = 'border-amber-400/20'; }
                  else if (mastery > 0) { bg = 'rgba(239,68,68,0.12)'; border = 'border-rose-400/20'; }
                  
                  return (
                    <div
                      key={lesson.id}
                      className={cn(
                        'relative px-3 py-2 rounded-lg border cursor-default transition-all hover:-translate-y-0.5 hover:shadow-md group',
                        border
                      )}
                      style={{ background: bg }}
                    >
                      <p className="text-[11px] font-semibold text-white/85 whitespace-nowrap">
                        {String(lesson.order).padStart(2, '0')}. {lesson.title}
                      </p>
                      <p className="text-[9px] text-white/50 mt-0.5 flex items-center gap-1.5">
                        {completed ? <CheckCircle2 className="w-2 h-2 text-emerald-300" /> : <XCircle className="w-2 h-2 text-rose-300/60" />}
                        {completed ? '已完成' : '未完成'}
                        {a && <span className="ml-1">· {a.avgScore}分</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
