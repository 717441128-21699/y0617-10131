import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-8 animate-fadeIn">
      <div className="relative mb-10">
        <h1 
          className="text-[9rem] leading-none font-black tracking-tighter select-none"
          style={{ 
            fontFamily: '"DM Serif Display", Georgia, serif',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
        >
          404
        </h1>
        <div className="absolute -top-3 -right-8 w-12 h-12 rounded-2xl rotate-12 flex items-center justify-center shadow-xl"
             style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
          <Sparkles className="w-6 h-6 text-white animate-pulse" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
        这条路走不通啦
      </h2>
      <p className="text-slate-400 mb-8 max-w-md">
        你要访问的页面不存在，或者课程还没有解锁。
        先回到首页看看有什么好玩的课题吧！
      </p>
      
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
        >
          <Home className="w-4 h-4" />
          返回首页
        </Link>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          浏览课程
        </Link>
      </div>

      {/* 装饰元素 */}
      <div className="relative mt-16 w-full max-w-md">
        <div 
          className="absolute -left-10 top-0 w-24 h-24 rounded-full blur-3xl opacity-30"
          style={{ background: '#667eea' }}
        />
        <div 
          className="absolute -right-10 -bottom-5 w-20 h-20 rounded-full blur-3xl opacity-30"
          style={{ background: '#ec4899' }}
        />
      </div>
    </div>
  );
}
