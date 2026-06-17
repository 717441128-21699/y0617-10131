import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, BookOpen, BarChart3, User, Trophy, 
  ChevronRight, Flame, Sparkles, LogOut, Wrench
} from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/', label: '学习仪表盘', icon: LayoutDashboard },
  { path: '/courses', label: '课程中心', icon: BookOpen },
  { path: '/analytics', label: '数据分析', icon: BarChart3 },
  { path: '/author', label: '作者工作台', icon: Wrench },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, progress } = useUserStore();

  const initials = user.name.substring(0, 1);

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-slate-200 relative overflow-hidden">
      {/* Decorative background */}
      <div className="fixed inset-0 pointer-events-none">
        <div 
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.08]"
          style={{ background: 'radial-gradient(circle, #667eea 0%, transparent 70%)' }}
        />
        <div 
          className="absolute top-1/2 -left-40 w-[400px] h-[400px] rounded-full opacity-[0.06]"
          style={{ background: 'radial-gradient(circle, #764ba2 0%, transparent 70%)' }}
        />
        <div 
          className="absolute bottom-0 right-1/3 w-[350px] h-[350px] rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
        />
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{ 
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}
        />
      </div>

      <div className="flex min-h-screen relative z-10">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 border-r border-white/5 backdrop-blur-sm bg-slate-900/40 flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-white/5">
            <Link to="/" className="flex items-center gap-3 group">
              <div 
                className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 
                  className="text-2xl font-bold tracking-tight"
                  style={{ 
                    fontFamily: '"DM Serif Display", Georgia, serif',
                    background: 'linear-gradient(135deg, #a5b4fc 0%, #c4b5fd 60%, #f0abfc 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  CodeLearn
                </h1>
                <p className="text-[11px] text-slate-500 -mt-0.5">引导式编程学习</p>
              </div>
            </Link>
          </div>

          {/* Nav */}
          <nav className="p-4 space-y-1 flex-1">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-3">导航</p>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path ||
                (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                    isActive
                      ? 'text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  )}
                  style={isActive ? {
                    background: 'linear-gradient(135deg, rgba(102,126,234,0.25) 0%, rgba(118,75,162,0.15) 100%)',
                    boxShadow: 'inset 0 0 0 1px rgba(165,180,252,0.2)'
                  } : {}}
                >
                  <Icon className={cn('w-4.5 h-4.5 transition-transform', isActive && 'scale-110')} />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 text-indigo-300" />}
                </Link>
              );
            })}

            {/* Streak card */}
            <div className="mt-6 p-4 rounded-xl border border-white/5" 
                 style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(239,68,68,0.08) 100%)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-amber-200/90">学习连续</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-amber-100">{progress.streakDays}</span>
                <span className="text-xs text-amber-300/70 mb-1">天 🔥</span>
              </div>
              <p className="text-[11px] text-amber-200/60 mt-2">加油！坚持就是胜利</p>
            </div>
          </nav>

          {/* User profile */}
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5 mb-2">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-md"
                style={{ background: user.avatarColor }}
              >
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Trophy className="w-3 h-3 text-amber-400" />
                  <p className="text-[11px] text-amber-300/80">{progress.totalPoints} 分</p>
                </div>
              </div>
            </div>
            <button 
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>模拟登录状态</span>
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Header */}
          <header className="h-16 border-b border-white/5 backdrop-blur-md bg-slate-900/20 flex items-center px-8 sticky top-0 z-20">
            <div className="flex-1">
              <p className="text-xs text-slate-500">
                {new Date().toLocaleDateString('zh-CN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  weekday: 'long'
                })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-emerald-300">在线学习中</span>
              </div>
              <div 
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shadow"
                style={{ background: user.avatarColor }}
              >
                <User className="w-4 h-4" />
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
