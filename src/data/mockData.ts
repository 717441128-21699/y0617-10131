import type { User, UserProgress, Discussion } from '../types';

export const defaultUser: User = {
  id: 'u-001',
  name: '编程小新',
  email: 'learner@codelearn.dev',
  avatarColor: '#667eea'
};

export const defaultProgress: UserProgress = {
  userId: 'u-001',
  completedLessonIds: [],
  inProgressLessonId: null,
  lessonScores: {},
  totalPoints: 0,
  streakDays: 3,
  achievements: [
    {
      id: 'first-lesson',
      name: '初出茅庐',
      description: '完成了第一个编程课题',
      icon: '🌱',
      unlockedAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: 'streak-3',
      name: '连续学习者',
      description: '连续学习3天',
      icon: '🔥',
      unlockedAt: new Date().toISOString()
    }
  ],
  unlockedAt: {},
  errorRecords: {}
};

export const initialDiscussions: Discussion[] = [
  {
    id: 'd-001',
    lessonId: 'js-01',
    userId: 'u-102',
    userName: '代码诗人',
    avatarColor: '#f59e0b',
    content: '大家好～我是把name用了let声明的，后来想改成const时发现不能赋值了，正好验证了const确实不能修改！这个设计真的很严谨👍',
    codeSnippet: 'const name = "测试";\n// name = "新名字"; // 会报错：Assignment to constant variable\nconsole.log(name);',
    likes: 24,
    likedBy: ['u-101', 'u-103'],
    isHotSolution: true,
    replies: [
      {
        id: 'r-001',
        userId: 'u-001',
        userName: '编程小新',
        avatarColor: '#667eea',
        content: '感谢分享！我之前就犯了const然后想修改的错误😂',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'd-002',
    lessonId: 'js-01',
    userId: 'u-103',
    userName: '算法小白',
    avatarColor: '#10b981',
    content: '分享一个小技巧：字符串拼接除了用+号，还可以用反引号（模板字符串），写起来更方便！',
    codeSnippet: 'const name = "小红";\nconst age = 20;\n\n// 方式一：+ 拼接（容易漏空格）\nconsole.log("我叫" + name + "，今年" + age + "岁");\n\n// 方式二：模板字符串（推荐！变量直接写在 ${} 里）\nconsole.log(`我叫${name}，今年${age}岁`);',
    likes: 47,
    likedBy: ['u-101', 'u-102', 'u-104', 'u-105'],
    isHotSolution: true,
    replies: [],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'd-003',
    lessonId: 'js-02',
    userId: 'u-104',
    userName: '数字魔法师',
    avatarColor: '#ef4444',
    content: '关于温度转换，我发现如果先算 5/9 = 0.555... 再乘 (F-32)，和原来的公式结果是一样的，但写起来更直观～大家可以试试不同的写法！',
    likes: 18,
    likedBy: ['u-101'],
    isHotSolution: false,
    replies: [],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'd-004',
    lessonId: 'js-03',
    userId: 'u-105',
    userName: '逻辑侦探',
    avatarColor: '#8b5cf6',
    content: 'BMI 那题我一开始犯了一个低级错误：把顺序写反了，先判断 <=28 再判断 <=24，结果所有 <=28 的都被第一个条件匹配了。大家写 else if 一定要注意**范围小的在前，范围大的在后**！',
    likes: 62,
    likedBy: ['u-101', 'u-102', 'u-103'],
    isHotSolution: true,
    replies: [
      {
        id: 'r-002',
        userId: 'u-102',
        userName: '代码诗人',
        avatarColor: '#f59e0b',
        content: '这个坑我也踩过！总结就是：要么从大到小判断，要么每个条件写完整（18.5<=bmi && bmi<=24）。',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'd-005',
    lessonId: 'js-04',
    userId: 'u-106',
    userName: '循环大师',
    avatarColor: '#0ea5e9',
    content: 'FizzBuzz 除了用 if-else 外，还有一种更优雅的字符串拼接写法，分享给大家参考：',
    codeSnippet: 'for (let i = 1; i <= 20; i++) {\n  let s = "";\n  if (i % 3 === 0) s += "Fizz";\n  if (i % 5 === 0) s += "Buzz";\n  console.log(s || i); // 如果s是空就输出i\n}',
    likes: 89,
    likedBy: ['u-101', 'u-102', 'u-103', 'u-104', 'u-105'],
    isHotSolution: true,
    replies: [
      {
        id: 'r-003',
        userId: 'u-104',
        userName: '数字魔法师',
        avatarColor: '#ef4444',
        content: '这个写法太妙了！用空字符串的falsey特性，避免了判断15的倍数。学到了！',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
      },
      {
        id: 'r-004',
        userId: 'u-107',
        userName: '初学者小Z',
        avatarColor: '#ec4899',
        content: '请问 s || i 是什么意思呀？',
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
      },
      {
        id: 'r-005',
        userId: 'u-106',
        userName: '循环大师',
        avatarColor: '#0ea5e9',
        content: '回复初学者小Z：这是逻辑或运算符。如果 s 不为空（是"真的"），就输出 s；如果 s 为空字符串（是"假的"），就输出 i。这是 JS 中很常用的技巧～',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'd-006',
    lessonId: 'js-05',
    userId: 'u-107',
    userName: '初学者小Z',
    avatarColor: '#ec4899',
    content: '终于学到函数啦！有个小疑问：函数定义和调用顺序有没有要求？比如我先调用再定义会怎么样？',
    likes: 12,
    likedBy: [],
    isHotSolution: false,
    replies: [
      {
        id: 'r-006',
        userId: 'u-102',
        userName: '代码诗人',
        avatarColor: '#f59e0b',
        content: '好问题！用 function 关键字声明的函数有"变量提升"，可以先调用再定义。但箭头函数不行，必须先定义再调用～',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'd-007',
    lessonId: 'adv-01',
    userId: 'u-108',
    userName: '函数式粉丝',
    avatarColor: '#14b8a6',
    content: 'map/filter/reduce 三件套真的太好用了！之前用 for 循环写了十几行，换成链式调用后只要两三行，而且可读性更高。分享一个我写的统计例子：',
    codeSnippet: '// 统计所有订单总金额（状态为已完成的）\nconst orders = [\n  { id: 1, status: "done", amount: 120 },\n  { id: 2, status: "pending", amount: 200 },\n  { id: 3, status: "done", amount: 350 },\n];\n\nconst total = orders\n  .filter(o => o.status === "done")\n  .reduce((sum, o) => sum + o.amount, 0);\n\nconsole.log(total); // 470',
    likes: 76,
    likedBy: ['u-101', 'u-102'],
    isHotSolution: true,
    replies: [],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  }
];
