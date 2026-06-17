import type { FriendlyError } from '../types';

interface ErrorPattern {
  pattern: RegExp;
  matcher: (match: RegExpMatchArray, original: string) => Omit<FriendlyError, 'originalError'>;
}

const errorPatterns: ErrorPattern[] = [
  {
    pattern: /ReferenceError: (\w+) is not defined/,
    matcher: (match) => ({
      zhTitle: '变量未定义',
      zhExplanation: `变量 \"${match[1]}\" 还没有被声明就使用了。JavaScript 需要先声明变量（用 let、const 或 var），然后才能读取它的值。`,
      fixSuggestions: [
        `在使用之前先声明变量，例如：let ${match[1]} = 初始值;`,
        `检查变量名是否拼写正确（区分大小写）`,
        `确认该变量是否应该从外部传入作为函数参数`
      ],
      relatedConcept: '变量声明与作用域'
    })
  },
  {
    pattern: /TypeError: (?:Cannot read properties of undefined \(reading '(\w+)'\)|(\w+) is not a function)/,
    matcher: (match) => {
      const prop = match[1] || match[2];
      if (match[2]) {
        return {
          zhTitle: '不是一个函数',
          zhExplanation: `你尝试调用 \"${prop}\" 作为函数，但它实际上不是函数类型。可能是未赋值、赋值错误或者名称拼错了。`,
          fixSuggestions: [
            `检查 ${prop} 是否被正确赋值为函数`,
            `确认函数名拼写正确，区分大小写`,
            `在调用前添加判断：if (typeof ${prop} === 'function')`
          ],
          relatedConcept: '函数与类型检查'
        };
      }
      return {
        zhTitle: '读取空对象属性',
        zhExplanation: `尝试读取 undefined 的属性 \"${prop}\"。通常是因为对象没有被初始化，或者数组索引越界。`,
        fixSuggestions: [
          `访问属性前先判断对象是否存在：obj?.${prop}`,
          `检查对象是否正确初始化：let obj = {} 或 let arr = []`,
          `如果是数组，确认索引在有效范围内：index < arr.length`
        ],
        relatedConcept: '空值安全与可选链'
      };
    }
  },
  {
    pattern: /SyntaxError: Unexpected token '?'/,
    matcher: () => ({
      zhTitle: '语法错误：意外的问号',
      zhExplanation: '这里使用了可选链操作符 ?. 或空值合并 ??，但语法位置不正确。或者你的环境可能不支持新语法。',
      fixSuggestions: [
        `检查 ?. 前面的表达式是否完整`,
        `如果是老版本环境，可以用 && 代替：obj && obj.prop`,
        `确认整个表达式的括号和标点是否正确`
      ],
      relatedConcept: 'ES2020 新语法'
    })
  },
  {
    pattern: /SyntaxError: (?:Unexpected|Expected) (?:token|identifier|string)/,
    matcher: (_, original) => {
      let extra = '';
      if (original.includes('missing )')) extra = '可能缺少右括号 )';
      else if (original.includes('missing }')) extra = '可能缺少右花括号 }';
      else if (original.includes('Unexpected end of input')) extra = '代码在结尾处不完整，通常是漏掉了括号或引号';
      return {
        zhTitle: '语法错误',
        zhExplanation: `JavaScript 解析器无法理解这段代码。${extra}。请仔细检查标点符号、括号和引号是否配对。`,
        fixSuggestions: [
          `检查是否有遗漏的分号 ;`,
          `确认所有的括号 () {} [] 都有正确的闭合`,
          `检查字符串引号是否成对（单引号或双引号）`,
          `向上查找最近几行，错误通常出现在报错位置的前面`
        ],
        relatedConcept: 'JavaScript 语法基础'
      };
    }
  },
  {
    pattern: /RangeError: Maximum call stack size exceeded/,
    matcher: () => ({
      zhTitle: '递归调用栈溢出',
      zhExplanation: '函数调用自己的次数太多了（递归没有正确终止），导致浏览器的调用栈被撑爆。这通常意味着你的递归函数缺少停止条件。',
      fixSuggestions: [
        `为递归函数添加基础情形（停止条件）`,
        `确认每次递归调用时，参数在向停止条件靠近`,
        `如果数据量很大，考虑改用循环迭代代替递归`
      ],
      relatedConcept: '递归与迭代'
    })
  },
  {
    pattern: /TypeError: Assignment to constant variable/,
    matcher: () => ({
      zhTitle: '修改常量变量',
      zhExplanation: '你试图给用 const 声明的变量重新赋值。const 声明的是常量，一旦赋值就不能再改变。',
      fixSuggestions: [
        `如果确实需要修改，将 const 改为 let`,
        `如果是对象或数组，可以修改其内部属性/元素（引用不变）`,
        `重新审视逻辑，是否应该用新变量来保存新值`
      ],
      relatedConcept: '变量声明：const vs let'
    })
  },
  {
    pattern: /TypeError: Cannot set (?:properties|property) (?:of|on) null \(setting '(\w+)'\)/,
    matcher: (match) => ({
      zhTitle: '向 null 设置属性',
      zhExplanation: `试图给 null 设置属性 \"${match[1]}\"。目标变量的值是 null，而不是一个对象。`,
      fixSuggestions: [
        `赋值前先检查变量是否为对象：if (obj !== null)`,
        `初始化时使用 {} 而不是 null，如果它应该是个对象`,
        `追踪变量的来源，看为什么会得到 null`
      ],
      relatedConcept: '空值安全'
    })
  },
  {
    pattern: /([A-Za-z_$][\w$]*)\s*is not defined at (?:Array\.)?([A-Za-z_$][\w$]*)|<anonymous>/,
    matcher: (match) => ({
      zhTitle: '名称未定义',
      zhExplanation: `在函数 \"${match[2] || '代码'}\" 中引用了 \"${match[1]}\"，但这个名称在当前作用域中不存在。`,
      fixSuggestions: [
        `检查 ${match[1]} 是否拼写正确`,
        `确认该变量是否应该作为参数传入`,
        `如果是数组方法回调，确认参数名是否正确（如 item, index 等）`
      ],
      relatedConcept: '作用域与闭包'
    })
  }
];

export function parseErrorToFriendly(rawError: string): FriendlyError {
  const trimmed = rawError.trim();
  
  for (const { pattern, matcher } of errorPatterns) {
    const match = trimmed.match(pattern);
    if (match) {
      return {
        originalError: trimmed,
        ...matcher(match, trimmed)
      };
    }
  }

  return {
    originalError: trimmed,
    zhTitle: '代码运行出错',
    zhExplanation: '代码执行时遇到了错误，请仔细检查逻辑。你可以查看下方原始错误信息获取更多细节。',
    fixSuggestions: [
      `检查所有变量是否都已正确声明和初始化`,
      `使用 console.log() 输出关键变量，调试查看值是否符合预期`,
      `逐行阅读代码，确认每一步的逻辑是否正确`
    ],
    relatedConcept: '调试技巧'
  };
}
