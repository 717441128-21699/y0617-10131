import type { Course } from '../types';

export const courses: Course[] = [
  {
    id: 'js-basics',
    title: 'JavaScript 入门之旅',
    description: '从零开始学习 JavaScript，掌握变量、函数、数组等核心概念，通过渐进式练习建立编程思维。',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20javascript%20programming%20education%20illustration%20with%20code%20snippets%20floating%20abstract%20blue%20gradient&image_size=landscape_16_9',
    category: 'javascript',
    difficulty: 'beginner',
    estimatedHours: 8,
    enrolledCount: 12847,
    prerequisiteCourseIds: [],
    lessons: [
      {
        id: 'js-01',
        title: '你好，JavaScript：变量与输出',
        order: 1,
        prerequisiteLessonIds: [],
        points: 100,
        stages: [
          {
            type: 'knowledge',
            content: `# 第一章：变量与输出

## 什么是 JavaScript？

JavaScript 是一门**动态类型**的编程语言，最初用于让网页"动起来"，现在已经无处不在——从浏览器到服务器，从移动端到桌面应用。

## 第一个程序：Hello World

在编程世界里，输出 "Hello World" 是每个初学者的传统仪式。在 JavaScript 中，我们使用 **console.log()** 来输出内容：

\`\`\`javascript
console.log("Hello World!");
\`\`\`

> 💡 **小提示**：\`console.log()\` 就像一个打印机，把括号里的内容显示到控制台上。

## 变量：存储数据的盒子

想象变量是一个**带标签的盒子**，你可以把任何东西放进去：

\`\`\`javascript
// 用 let 声明一个可以改变的变量
let age = 25;
console.log(age); // 输出: 25

// 用 const 声明一个不能改变的常量
const name = "小明";
console.log(name); // 输出: 小明
\`\`\`

### 变量命名规则

1. ✅ 可以包含字母、数字、下划线、美元符号
2. ✅ 必须以字母、下划线或 \`$\` 开头
3. ❌ 不能是 JavaScript 关键字（如 let、if、for）
4. ⚠️ 区分大小写（\`age\` 和 \`Age\` 是两个不同变量）

## 数据类型初探

JavaScript 中常用的数据类型：

| 类型 | 示例 | 说明 |
|------|------|------|
| 字符串 | \`"你好"\` | 用引号包裹的文字 |
| 数字 | \`42\` \`3.14\` | 整数或小数都可以 |
| 布尔值 | \`true\` \`false\` | 是或否 |
| 未定义 | \`undefined\` | 还没赋值的变量 |

## 动手试试

阅读完以上内容后，点击上方的 **"代码填空"** 标签，开始你的第一次编程练习吧！`,
            starterCode: `// 知识讲解阶段不需要写代码\n// 请切换到"代码填空"标签开始练习`,
            solutionCode: `console.log("Hello World!");`,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 代码填空练习

请根据知识讲解中的内容，将代码补充完整。

## 任务要求

1. 使用 \`let\` 声明一个变量 \`city\`，值为你的城市名（例如：\`"北京"\`）
2. 使用 \`console.log\` 输出这个变量

## 提示

- 字符串需要用引号包裹（单引号、双引号均可）
- 变量名不要加引号
- 每条语句末尾可以加分号（推荐）`,
            starterCode: `// 填空：声明变量 city，值为你的城市名
__BLANK1__

// 填空：输出这个变量
__BLANK2__`,
            solutionCode: `let city = "北京";
console.log(city);`,
            blanks: [
              { startLine: 2, endLine: 2, placeholder: '__BLANK1__', answer: 'let city = "北京";' },
              { startLine: 5, endLine: 5, placeholder: '__BLANK2__', answer: 'console.log(city);' }
            ],
            hints: [
              { level: 1, cost: 5, content: '回想一下：声明可变变量用哪个关键字？输出内容用哪个函数？' },
              { level: 2, cost: 15, codeSnippet: `let 变量名 = "字符串值";\nconsole.log(变量名);`, content: '声明和输出的基本结构如下所示，替换成你需要的内容：' },
              { level: 3, cost: 30, content: '直接查看参考答案，建议下次先自己多试试哦～', codeSnippet: 'let city = "北京";\nconsole.log(city);' }
            ],
            testCases: [
              { input: '', expectedOutput: '北京', isHidden: false }
            ]
          },
          {
            type: 'implementation',
            content: `# 完整实现挑战

## 任务

编写一个自我介绍程序，输出以下三行内容：

1. 第一行输出：大家好，我叫 XXX（用变量 \`name\` 存储你的名字）
2. 第二行输出：我今年 XX 岁（用变量 \`age\` 存储年龄数字）
3. 第三行输出：我正在学习 JavaScript

## 要求

- 使用 \`const\` 声明 \`name\` 变量（名字通常不会变）
- 使用 \`let\` 声明 \`age\` 变量
- 三行输出要用三个 \`console.log\` 分别输出
- 正确使用字符串拼接或模板字符串

## 例子：期望的输出格式

\`\`\`
大家好，我叫 小红
我今年 20 岁
我正在学习 JavaScript
\`\`\``,
            starterCode: `// 在这里编写你的代码
// 1. 声明 name 和 age 两个变量
// 2. 按要求输出三行内容`,
            solutionCode: `const name = "小红";
let age = 20;

console.log("大家好，我叫 " + name);
console.log("我今年 " + age + " 岁");
console.log("我正在学习 JavaScript");`,
            hints: [
              { level: 1, cost: 5, content: '思考：字符串和变量怎么拼到一起输出？可以用 + 号连接，或者用反引号 ` 配合 ${变量名}' },
              { level: 2, cost: 15, content: '拼接字符串的两种方式：', codeSnippet: '// 方式1：用 + 连接\nconsole.log("文字" + 变量 + "文字");\n\n// 方式2：模板字符串（反引号）\nconsole.log(`文字${变量}文字`);' },
              { level: 3, cost: 30, content: '参考答案如下：', codeSnippet: 'const name = "小红";\nlet age = 20;\n\nconsole.log("大家好，我叫 " + name);\nconsole.log("我今年 " + age + " 岁");\nconsole.log("我正在学习 JavaScript");' }
            ],
            testCases: [
              { input: '', expectedOutput: '大家好，我叫 小红\n我今年 20 岁\n我正在学习 JavaScript', isHidden: false }
            ]
          }
        ]
      },
      {
        id: 'js-02',
        title: '数字运算：让程序帮你算数学',
        order: 2,
        prerequisiteLessonIds: ['js-01'],
        points: 100,
        stages: [
          {
            type: 'knowledge',
            content: `# 第二章：数字与运算

## JavaScript 的数字类型

在 JavaScript 中，**整数和小数**是同一种类型，叫做 Number。

\`\`\`javascript
let integer = 100;     // 整数
let decimal = 3.14;    // 小数
let negative = -50;    // 负数
let scientific = 2e5;  // 科学计数法 = 200000
\`\`\`

## 基本算术运算

| 运算符 | 名称 | 示例 | 结果 |
|--------|------|------|------|
| \`+\` | 加法 | \`3 + 5\` | \`8\` |
| \`-\` | 减法 | \`10 - 3\` | \`7\` |
| \`*\` | 乘法 | \`4 * 6\` | \`24\` |
| \`/\` | 除法 | \`15 / 3\` | \`5\` |
| \`%\` | 取模（求余） | \`17 % 5\` | \`2\` |
| \`**\` | 幂运算 | \`2 ** 3\` | \`8\` |

> 🧠 **取模运算很有用**：\`a % 2 === 0\` 可以判断 a 是偶数！

## 运算的优先级

跟数学一样，**先乘除后加减**，有括号先算括号里的：

\`\`\`javascript
let result = 2 + 3 * 4;       // 14，先算 3*4
let withParen = (2 + 3) * 4;  // 20，先算括号
\`\`\`

## 自增与自减

给变量加 1 或减 1 是非常常见的操作，有简写方式：

\`\`\`javascript
let count = 0;
count++;   // 等价于 count = count + 1
console.log(count);  // 1

count--;   // 等价于 count = count - 1
console.log(count);  // 0
\`\`\`

## Math 对象：强大的数学工具箱

\`\`\`javascript
Math.round(3.6);   // 四舍五入 -> 4
Math.ceil(3.1);    // 向上取整 -> 4
Math.floor(3.9);   // 向下取整 -> 3
Math.max(1, 5, 3); // 最大值 -> 5
Math.min(1, 5, 3); // 最小值 -> 1
Math.sqrt(16);     // 开平方 -> 4
Math.random();     // 0~1 之间的随机数
\`\`\`

准备好挑战运算题了吗？进入代码填空阶段吧！`,
            starterCode: `// 准备好了就切换到"代码填空"吧～`,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 运算练习

## 任务

计算圆的面积。已知半径 \`r = 7\`，请补全代码，计算并输出圆的面积。

**公式**：面积 = π × r × r，π 取 3.14159

- 填空 1：计算面积，将结果存入变量 \`area\`
- 填空 2：用 \`console.log\` 输出面积`,
            starterCode: `const PI = 3.14159;
let r = 7;

// 填空：计算圆的面积
let area = __BLANK1__;

// 填空：输出结果
__BLANK2__;`,
            solutionCode: `const PI = 3.14159;
let r = 7;

let area = PI * r * r;

console.log(area);`,
            blanks: [
              { startLine: 5, endLine: 5, placeholder: '__BLANK1__', answer: 'PI * r * r' },
              { startLine: 8, endLine: 8, placeholder: '__BLANK2__', answer: 'console.log(area)' }
            ],
            hints: [
              { level: 1, cost: 5, content: '面积公式是 π 乘以半径的平方，在代码里怎么写乘法呢？' },
              { level: 2, cost: 15, content: '变量直接写变量名即可，不需要引号。乘法用 * 号。输出用 console.log(变量名)。' },
              { level: 3, cost: 30, content: '直接看答案：', codeSnippet: 'let area = PI * r * r;\nconsole.log(area);' }
            ],
            testCases: [{ input: '', expectedOutput: '153.93791', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 综合挑战：温度转换器

## 任务背景

去国外旅游时，气温用的是华氏度 °F，而我们习惯摄氏度 °C。请编写一个温度转换器。

## 具体要求

1. 声明变量 \`fahrenheit\`，值为 68（华氏度）
2. 编写公式将华氏度转换为**摄氏度**，结果存入变量 \`celsius\`
3. 输出格式为：\`68°F = 20°C\`

### 换算公式

\`\`\`
摄氏度 = (华氏度 - 32) × 5 ÷ 9
\`\`\`

## 加分项

- 使用 \`Math.round()\` 对结果四舍五入到整数
- 再试试把摄氏度转回华氏度，输出第二行`,
            starterCode: `// 温度转换器
// 在这里编写你的代码`,
            solutionCode: `let fahrenheit = 68;
let celsius = (fahrenheit - 32) * 5 / 9;
celsius = Math.round(celsius);
console.log(fahrenheit + "°F = " + celsius + "°C");`,
            hints: [
              { level: 1, cost: 5, content: '注意运算顺序！减法要先算的话，需要用括号 () 括起来。除法用 / 符号。' },
              { level: 2, cost: 15, codeSnippet: '// 注意括号的使用\nlet celsius = (fahrenheit - 32) * 5 / 9;\n// 四舍五入\ncelsius = Math.round(celsius);', content: '关键代码结构：' },
              { level: 3, cost: 30, content: '完整参考答案：', codeSnippet: 'let fahrenheit = 68;\nlet celsius = (fahrenheit - 32) * 5 / 9;\ncelsius = Math.round(celsius);\nconsole.log(fahrenheit + "°F = " + celsius + "°C");' }
            ],
            testCases: [{ input: '', expectedOutput: '68°F = 20°C', isHidden: false }]
          }
        ]
      },
      {
        id: 'js-03',
        title: '条件判断：让程序会思考',
        order: 3,
        prerequisiteLessonIds: ['js-02'],
        points: 100,
        stages: [
          {
            type: 'knowledge',
            content: `# 第三章：条件判断

## 为什么需要条件判断？

程序不应该只是按顺序执行代码——它需要**根据情况做出选择**。例如：
- 年龄 >= 18 才能看某些电影
- 登录密码正确才能进入系统
- 考试分数 >= 60 才算及格

## if 语句

\`\`\`javascript
if (条件) {
  // 条件为 true 时执行这里
}
\`\`\`

## 比较运算符

| 运算符 | 含义 | 示例 |
|--------|------|------|
| \`==\` | 等于（不严格） | \`5 == "5"\` → true |
| \`===\` | 严格等于 | \`5 === "5"\` → false |
| \`!=\` | 不等于 | \`3 != 5\` → true |
| \`!==\` | 严格不等于 | \`3 !== "3"\` → true |
| \`>\` | 大于 | \`10 > 5\` → true |
| \`<\` | 小于 | \`3 < 1\` → false |
| \`>=\` | 大于等于 | \`5 >= 5\` → true |
| \`<=\` | 小于等于 | \`4 <= 3\` → false |

> 🌟 **最佳实践**：总是使用 \`===\` 和 \`!==\`，避免奇怪的类型转换！

## if-else：二选一

\`\`\`javascript
let score = 75;

if (score >= 60) {
  console.log("及格了！🎉");
} else {
  console.log("不及格，下次加油～📚");
}
\`\`\`

## else if：多选一

\`\`\`javascript
if (score >= 90) {
  console.log("优秀 A");
} else if (score >= 80) {
  console.log("良好 B");
} else if (score >= 60) {
  console.log("及格 C");
} else {
  console.log("不及格 D");
}
\`\`\`

## 逻辑运算符

| 运算符 | 含义 | 说明 |
|--------|------|------|
| \`&&\` | 与（并且） | 两个都为 true 才 true |
| \`\\\|\` | 或（或者） | 只要一个为 true 就 true |
| \`!\` | 非（取反） | true 变 false，反之 |

\`\`\`javascript
// 同时满足两个条件
if (age >= 18 && hasTicket) {
  console.log("可以入场");
}

// 满足任一条件
if (isVip || purchase > 100) {
  console.log("享受折扣");
}
\`\`\`

进入下一阶段实战练习吧！`,
            starterCode: `// 切换到代码填空开始练习～`,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 判断奇偶数

## 任务

给定数字 \`num = 15\`，判断它是奇数还是偶数：
- 如果是偶数，输出："15 是偶数"
- 如果是奇数，输出："15 是奇数"

## 小提示

一个数对 2 取模，如果结果是 0 就是偶数，否则是奇数。
即：\`num % 2 === 0\``,
            starterCode: `let num = 15;

if (__BLANK1__) {
  console.log(num + " 是偶数");
} __BLANK2__ {
  console.log(num + " 是奇数");
}`,
            solutionCode: `let num = 15;

if (num % 2 === 0) {
  console.log(num + " 是偶数");
} else {
  console.log(num + " 是奇数");
}`,
            blanks: [
              { startLine: 3, endLine: 3, placeholder: '__BLANK1__', answer: 'num % 2 === 0' },
              { startLine: 5, endLine: 5, placeholder: '__BLANK2__', answer: '} else' }
            ],
            hints: [
              { level: 1, cost: 5, content: '想想 if 的括号里放什么条件？else 的关键字是什么？' },
              { level: 2, cost: 15, content: '取模符号是 %，严格等于是 ===。if 后面的 else 关键字前面没有分号。' },
              { level: 3, cost: 30, content: '参考答案：', codeSnippet: 'if (num % 2 === 0) {\n  ...\n} else {\n  ...\n}' }
            ],
            testCases: [{ input: '', expectedOutput: '15 是奇数', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 完整实现：BMI 健康计算器

## 背景

BMI（身体质量指数）是衡量胖瘦的常用指标。

## 任务要求

1. 声明身高 \`height = 1.75\`（米）
2. 声明体重 \`weight = 70\`（公斤）
3. 计算 BMI = 体重 ÷ (身高 × 身高)
4. 根据 BMI 范围输出判断：

| BMI 范围 | 输出 |
|----------|------|
| < 18.5 | "偏瘦，多吃点！🍜" |
| 18.5 ~ 24（含） | "正常，继续保持～💪" |
| 24 ~ 28（含） | "超重，注意饮食🏃" |
| > 28 | "肥胖，建议就医👨‍⚕️" |

## 额外挑战

输出格式示例：
\`\`\`
你的 BMI 是：22.86
正常，继续保持～💪
\`\`\`

（BMI 四舍五入保留2位小数，可以用 Math.round(bmi*100)/100）`,
            starterCode: `// BMI 计算器
// 在这里编写你的代码`,
            solutionCode: `let height = 1.75;
let weight = 70;
let bmi = weight / (height * height);
bmi = Math.round(bmi * 100) / 100;

console.log("你的 BMI 是：" + bmi);

if (bmi < 18.5) {
  console.log("偏瘦，多吃点！🍜");
} else if (bmi <= 24) {
  console.log("正常，继续保持～💪");
} else if (bmi <= 28) {
  console.log("超重，注意饮食🏃");
} else {
  console.log("肥胖，建议就医👨‍⚕️");
}`,
            hints: [
              { level: 1, cost: 5, content: '注意判断顺序！从小到大判断时，可以用 <= 来避免重复判断下限。' },
              { level: 2, cost: 15, codeSnippet: '// 注意 if-else if 的顺序\nif (bmi < 18.5) {\n  // 偏瘦\n} else if (bmi <= 24) {\n  // 此时已经 bmi >= 18.5\n  // 正常\n}', content: '判断结构参考：' },
              { level: 3, cost: 30, content: '完整参考答案：', codeSnippet: 'let height = 1.75;\nlet weight = 70;\nlet bmi = weight / (height * height);\nbmi = Math.round(bmi * 100) / 100;\n\nconsole.log("你的 BMI 是：" + bmi);\n\nif (bmi < 18.5) {\n  console.log("偏瘦，多吃点！🍜");\n} else if (bmi <= 24) {\n  console.log("正常，继续保持～💪");\n} else if (bmi <= 28) {\n  console.log("超重，注意饮食🏃");\n} else {\n  console.log("肥胖，建议就医👨‍⚕️");\n}' }
            ],
            testCases: [{ input: '', expectedOutput: '你的 BMI 是：22.86\n正常，继续保持～💪', isHidden: false }]
          }
        ]
      },
      {
        id: 'js-04',
        title: '循环结构：重复的力量',
        order: 4,
        prerequisiteLessonIds: ['js-03'],
        points: 100,
        stages: [
          {
            type: 'knowledge',
            content: `# 第四章：循环

## 为什么需要循环？

如果让你输出 1~100，你会写 100 次 console.log 吗？当然不会！**循环**就是用来解决重复问题的。

## for 循环：已知次数时

\`\`\`javascript
// 输出 1 到 5
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
\`\`\`

for 循环三部分：
1. \`let i = 1\`：初始化计数器
2. \`i <= 5\`：继续循环的条件
3. \`i++\`：每次循环后做的事

## while 循环：条件满足时

\`\`\`javascript
// 累计求和到 100
let sum = 0;
let i = 1;
while (sum < 100) {
  sum += i;
  i++;
}
console.log(sum); // 105
\`\`\`

## 数组遍历（非常常用！）

\`\`\`javascript
let fruits = ["苹果", "香蕉", "橙子"];

// 方式1：for 循环
for (let i = 0; i < fruits.length; i++) {
  console.log(fruits[i]);
}

// 方式2：for...of（推荐！更简洁）
for (let fruit of fruits) {
  console.log(fruit);
}
\`\`\`

## break 和 continue

- \`break\`：**立即跳出**整个循环
- \`continue\`：**跳过**本次循环，继续下一次

\`\`\`javascript
// 找出第一个大于 50 的数
let nums = [12, 45, 67, 23, 89];
for (let n of nums) {
  if (n > 50) {
    console.log("找到了：" + n);
    break; // 找到就停止
  }
  console.log(n + " 太小了");
}
\`\`\`

循环 + 数组 = 强大的组合！快去实践吧！`,
            starterCode: `// 开始代码填空练习～`,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 计算 1 到 10 的累加

## 任务

使用 for 循环计算 1+2+3+...+10 的和，并输出结果。

正确结果应该是 55。`,
            starterCode: `let sum = 0;

for (let i = 1; __BLANK1__; i++) {
  __BLANK2__;
}

console.log("总和是：" + sum);`,
            solutionCode: `let sum = 0;

for (let i = 1; i <= 10; i++) {
  sum += i;
}

console.log("总和是：" + sum);`,
            blanks: [
              { startLine: 3, endLine: 3, placeholder: '__BLANK1__', answer: 'i <= 10' },
              { startLine: 4, endLine: 4, placeholder: '__BLANK2__', answer: 'sum += i' }
            ],
            hints: [
              { level: 1, cost: 5, content: '条件部分是 i 小于等于多少？累加用哪个运算符简写？' },
              { level: 2, cost: 15, content: '<= 表示小于等于。a += b 等价于 a = a + b' },
              { level: 3, cost: 30, content: '答案：条件是 i <= 10，循环体里是 sum += i;' }
            ],
            testCases: [{ input: '', expectedOutput: '总和是：55', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 完整实现：FizzBuzz 经典题

## 题目背景

FizzBuzz 是编程面试的经典入门题，考察你的循环和条件判断基本功。

## 任务要求

输出 1 到 20 的数字，但有以下规则：
- 如果数字是 **3 的倍数**，输出 "Fizz"
- 如果数字是 **5 的倍数**，输出 "Buzz"
- 如果数字**同时是 3 和 5 的倍数**，输出 "FizzBuzz"
- 其他情况，输出数字本身

## 期望输出格式

\`\`\`
1
2
Fizz
4
Buzz
Fizz
7
...（直到 20）
\`\`\`

## 关键提示

- 是 15 的倍数 = 同时是 3 和 5 的倍数（先判断这个！）
- 取模运算 \`num % n === 0\` 判断倍数关系`,
            starterCode: `// FizzBuzz 挑战
// 在这里编写你的代码`,
            solutionCode: `for (let i = 1; i <= 20; i++) {
  if (i % 15 === 0) {
    console.log("FizzBuzz");
  } else if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(i);
  }
}`,
            hints: [
              { level: 1, cost: 5, content: '注意判断顺序！同时满足的情况要放在最前面判断，否则会被单个条件先匹配到。' },
              { level: 2, cost: 15, codeSnippet: 'for (let i = 1; i <= 20; i++) {\n  if (i % 15 === 0) {\n    // 先判断同时满足的\n  } else if (i % 3 === 0) {\n    // 再判断 3 的倍数\n  } ...\n}', content: '代码结构参考：' },
              { level: 3, cost: 30, content: '完整参考答案：', codeSnippet: 'for (let i = 1; i <= 20; i++) {\n  if (i % 15 === 0) {\n    console.log("FizzBuzz");\n  } else if (i % 3 === 0) {\n    console.log("Fizz");\n  } else if (i % 5 === 0) {\n    console.log("Buzz");\n  } else {\n    console.log(i);\n  }\n}' }
            ],
            testCases: [{ input: '', expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz', isHidden: false }]
          }
        ]
      },
      {
        id: 'js-05',
        title: '函数：代码的魔法封装',
        order: 5,
        prerequisiteLessonIds: ['js-04'],
        points: 100,
        stages: [
          {
            type: 'knowledge',
            content: `# 第五章：函数

## 什么是函数？

函数是**一段可以重复使用的代码**。想象成一个"魔法盒子"——你放进去一些东西（输入），它给你一个结果（输出）。

## 函数的基本语法

\`\`\`javascript
// 定义函数
function 函数名(参数1, 参数2) {
  // 函数体：具体做什么
  return 返回值;
}

// 调用函数
let result = 函数名(值1, 值2);
\`\`\`

## 例子：加法函数

\`\`\`javascript
function add(a, b) {
  return a + b;
}

let sum = add(3, 5);
console.log(sum); // 8

console.log(add(10, 20)); // 30，也可以直接输出
\`\`\`

## 参数与返回值

- **参数**：函数的输入，可以有 0 个或多个
- **return**：函数的输出，执行 return 后函数立即结束
- 如果没有 return，默认返回 \`undefined\`

## 箭头函数：更简洁的写法

\`\`\`javascript
// 普通函数
function multiply(a, b) {
  return a * b;
}

// 箭头函数（等价）
const multiply = (a, b) => {
  return a * b;
};

// 一行时可以省略大括号和 return
const multiply = (a, b) => a * b;
\`\`\`

## 函数的妙用

\`\`\`javascript
// 判断一个数是否是偶数（返回 true/false）
function isEven(n) {
  return n % 2 === 0;
}

console.log(isEven(4));  // true
console.log(isEven(7));  // false

// 使用函数作为判断条件
if (isEven(10)) {
  console.log("这是偶数");
}
\`\`\`

函数是编程中最重要的概念之一！快去实践吧！`,
            starterCode: ``,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 编写求平方的函数

## 任务

补全代码，实现一个 \`square(n)\` 函数，返回 n 的平方（即 n × n）。

然后调用它计算 9 的平方并输出。`,
            starterCode: `__BLANK1__ square(n) {
  __BLANK2__ n * n;
}

let result = square(9);
console.log(result);`,
            solutionCode: `function square(n) {
  return n * n;
}

let result = square(9);
console.log(result);`,
            blanks: [
              { startLine: 1, endLine: 1, placeholder: '__BLANK1__', answer: 'function' },
              { startLine: 2, endLine: 2, placeholder: '__BLANK2__', answer: 'return' }
            ],
            hints: [
              { level: 1, cost: 5, content: '定义函数的关键字是？返回值的关键字是？' },
              { level: 2, cost: 15, content: 'function 用来定义函数，return 用来返回结果' },
              { level: 3, cost: 30, content: '答案：第一空 function，第二空 return' }
            ],
            testCases: [{ input: '', expectedOutput: '81', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 完整实现：字符串工具库

## 任务

编写两个实用的字符串函数，组成一个"迷你工具库"：

### 1. reverse(str)：反转字符串

输入：\`"hello"\` → 输出：\`"olleh"\`

**思路提示**：可以用 \`str.split('')\` 把字符串拆成数组，然后数组的 \`.reverse()\` 反转，再用 \`.join('')\` 拼回字符串。

### 2. isPalindrome(str)：判断是否是回文

回文就是正反读都一样的字符串，如 "level"、"racecar"、"上海自来水来自海上"。

输入：\`"level"\` → 输出：\`true\`
输入：\`"hello"\` → 输出：\`false\`

**思路**：判断字符串反转后是否和原字符串相等。

## 最后要求

在最后加上测试代码：

\`\`\`javascript
console.log(reverse("hello"));        // 应输出 olleh
console.log(isPalindrome("level"));   // 应输出 true
console.log(isPalindrome("world"));   // 应输出 false
\`\`\``,
            starterCode: `// 工具库：字符串处理函数
// 在这里编写你的代码`,
            solutionCode: `function reverse(str) {
  return str.split('').reverse().join('');
}

function isPalindrome(str) {
  return str === reverse(str);
}

console.log(reverse("hello"));
console.log(isPalindrome("level"));
console.log(isPalindrome("world"));`,
            hints: [
              { level: 1, cost: 5, content: 'split() 把字符串转数组，reverse() 反转数组，join() 把数组转字符串。isPalindrome 可以直接调用 reverse。' },
              { level: 2, cost: 15, codeSnippet: '// 三步法反转\nstr.split("").reverse().join("")\n\n// 回文判断\nstr === 反转后的字符串', content: '核心思路：' },
              { level: 3, cost: 30, content: '完整参考答案：', codeSnippet: 'function reverse(str) {\n  return str.split("").reverse().join("");\n}\n\nfunction isPalindrome(str) {\n  return str === reverse(str);\n}\n\nconsole.log(reverse("hello"));\nconsole.log(isPalindrome("level"));\nconsole.log(isPalindrome("world"));' }
            ],
            testCases: [{ input: '', expectedOutput: 'olleh\ntrue\nfalse', isHidden: false }]
          }
        ]
      }
    ]
  },
  {
    id: 'js-array-objects',
    title: 'JavaScript 进阶：数组与对象',
    description: '深入掌握数组方法、对象操作和 ES6+ 新特性，为真实项目开发打下坚实基础。',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=advanced%20javascript%20data%20structures%20arrays%20and%20objects%20visualization%20code%20blocks%20dark%20cyan%20gradient&image_size=landscape_16_9',
    category: 'javascript',
    difficulty: 'intermediate',
    estimatedHours: 12,
    enrolledCount: 8421,
    prerequisiteCourseIds: ['js-basics'],
    lessons: [
      {
        id: 'adv-01',
        title: '数组高阶方法：map/filter/reduce',
        order: 1,
        prerequisiteLessonIds: [],
        points: 120,
        stages: [
          {
            type: 'knowledge',
            content: `# 数组的三大神器

## 为什么要用高阶方法？

手动写循环处理数组是重复劳动。**高阶方法**让你用一行代码写出复杂的逻辑，既优雅又不容易出错！

## map：一一变换

对数组中**每个元素做变换**，返回一个新数组（长度不变）：

\`\`\`javascript
let nums = [1, 2, 3, 4];

// 每个元素变成它的平方
let squared = nums.map(n => n * n);
console.log(squared); // [1, 4, 9, 16]
\`\`\`

## filter：筛选符合条件的

返回一个**只包含符合条件元素**的新数组（长度可能变短）：

\`\`\`javascript
let nums = [1, 2, 3, 4, 5, 6];

// 只保留偶数
let evens = nums.filter(n => n % 2 === 0);
console.log(evens); // [2, 4, 6]
\`\`\`

## reduce：汇总成一个值

把所有元素**累积**成一个结果（比如求和、求最大值、拼接）：

\`\`\`javascript
let nums = [1, 2, 3, 4];

// 求和
let sum = nums.reduce((acc, n) => acc + n, 0);
console.log(sum); // 10

// acc 是累积器，0 是初始值
\`\`\`

## 链式调用：三者配合更强大

\`\`\`javascript
let employees = [
  { name: "小明", salary: 8000 },
  { name: "小红", salary: 15000 },
  { name: "小刚", salary: 20000 },
];

// 找出薪资大于 10000 的，取名字，拼成一句话
let result = employees
  .filter(e => e.salary > 10000)
  .map(e => e.name)
  .join(" 和 ");

console.log(result); // "小红 和 小刚"
\`\`\`

这三种方法是现代 JS 开发的基石，一定要熟练掌握！`,
            starterCode: ``,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 筛选并处理商品数据

## 任务

给定商品数组，先用 filter 筛选出**价格大于等于 100** 的商品，再用 map **提取出商品名称**，最后输出结果。`,
            starterCode: `let products = [
  { name: "笔记本", price: 50 },
  { name: "键盘", price: 299 },
  { name: "鼠标", price: 89 },
  { name: "显示器", price: 1599 }
];

let result = products
  .filter(p => __BLANK1__)
  .map(p => __BLANK2__);

console.log(result);`,
            solutionCode: `let products = [
  { name: "笔记本", price: 50 },
  { name: "键盘", price: 299 },
  { name: "鼠标", price: 89 },
  { name: "显示器", price: 1599 }
];

let result = products
  .filter(p => p.price >= 100)
  .map(p => p.name);

console.log(result);`,
            blanks: [
              { startLine: 9, endLine: 9, placeholder: '__BLANK1__', answer: 'p.price >= 100' },
              { startLine: 10, endLine: 10, placeholder: '__BLANK2__', answer: 'p.name' }
            ],
            hints: [
              { level: 1, cost: 5, content: '访问对象属性用 点号。filter 返回 true/false，map 返回提取的值。' },
              { level: 2, cost: 15, content: 'p.price 获取价格，和 100 比较。p.name 获取商品名称。' },
              { level: 3, cost: 30, content: 'filter 填 p.price >= 100，map 填 p.name' }
            ],
            testCases: [{ input: '', expectedOutput: '["键盘","显示器"]', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 完整实现：学生成绩统计系统

## 任务背景

给定学生数组，编写代码完成以下统计：

## 数据

\`\`\`javascript
let students = [
  { name: "张三", score: 92, grade: "高二" },
  { name: "李四", score: 85, grade: "高一" },
  { name: "王五", score: 58, grade: "高二" },
  { name: "赵六", score: 76, grade: "高一" },
  { name: "钱七", score: 98, grade: "高二" }
];
\`\`\`

## 要求

请依次输出以下内容（每个功能单独写一段代码并输出）：

1. **及格名单**：筛选出 score >= 60 的学生，只输出他们的名字数组
2. **平均分**：计算所有学生的平均分（保留一位小数）
3. **高二优秀生**：筛选出高二学生中 score >= 90 的人，按分数从高到低排序，输出名字和分数

## 期望输出格式

\`\`\`
及格名单： ["张三","李四","赵六","钱七"]
平均分： 81.8
高二优秀生： [{"name":"钱七","score":98},{"name":"张三","score":92}]
\`\`\`

## 提示

- 排序可用 \`sort()\`：\`arr.sort((a, b) => b.score - a.score)\` 是降序
- 平均分 = reduce 求和后除以长度
- 保留一位小数：\`Math.round(avg*10)/10\``,
            starterCode: `let students = [
  { name: "张三", score: 92, grade: "高二" },
  { name: "李四", score: 85, grade: "高一" },
  { name: "王五", score: 58, grade: "高二" },
  { name: "赵六", score: 76, grade: "高一" },
  { name: "钱七", score: 98, grade: "高二" }
];

// 1. 及格名单

// 2. 平均分

// 3. 高二优秀生（排序后）`,
            solutionCode: `let students = [
  { name: "张三", score: 92, grade: "高二" },
  { name: "李四", score: 85, grade: "高一" },
  { name: "王五", score: 58, grade: "高二" },
  { name: "赵六", score: 76, grade: "高一" },
  { name: "钱七", score: 98, grade: "高二" }
];

let passed = students.filter(s => s.score >= 60).map(s => s.name);
console.log("及格名单：", passed);

let total = students.reduce((sum, s) => sum + s.score, 0);
let avg = Math.round((total / students.length) * 10) / 10;
console.log("平均分：", avg);

let topStudents = students
  .filter(s => s.grade === "高二" && s.score >= 90)
  .sort((a, b) => b.score - a.score)
  .map(s => ({ name: s.name, score: s.score }));
console.log("高二优秀生：", topStudents);`,
            hints: [
              { level: 1, cost: 5, content: '及格名单用 filter + map。平均分为 reduce 求和除以 length。优秀生用 filter 多条件（&&）+ sort + map' },
              { level: 2, cost: 15, codeSnippet: '// 多条件筛选\n.filter(s => s.grade === "高二" && s.score >= 90)\n\n// 降序排序\n.sort((a, b) => b.score - a.score)', content: '关键代码片段：' },
              { level: 3, cost: 30, content: '完整参考答案已准备好', codeSnippet: 'let passed = students.filter(s => s.score >= 60).map(s => s.name);\nconsole.log("及格名单：", passed);\n\nlet total = students.reduce((sum, s) => sum + s.score, 0);\nlet avg = Math.round((total / students.length) * 10) / 10;\nconsole.log("平均分：", avg);\n\nlet topStudents = students\n  .filter(s => s.grade === "高二" && s.score >= 90)\n  .sort((a, b) => b.score - a.score)\n  .map(s => ({ name: s.name, score: s.score }));\nconsole.log("高二优秀生：", topStudents);' }
            ],
            testCases: [{ input: '', expectedOutput: '及格名单： ["张三","李四","赵六","钱七"]\n平均分： 81.8\n高二优秀生： [{"name":"钱七","score":98},{"name":"张三","score":92}]', isHidden: false }]
          }
        ]
      }
    ]
  },
  {
    id: 'algorithms-basics',
    title: '算法入门：排序与搜索',
    description: '学习基础算法思想，理解时间复杂度，用 JavaScript 实现冒泡排序、二分查找等经典算法。',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=algorithm%20sorting%20visualization%20computer%20science%20education%20geometric%20patterns%20purple%20orange%20gradient&image_size=landscape_16_9',
    category: 'algorithm',
    difficulty: 'intermediate',
    estimatedHours: 10,
    enrolledCount: 5629,
    prerequisiteCourseIds: ['js-basics'],
    lessons: [
      {
        id: 'algo-01',
        title: '冒泡排序：从简单开始',
        order: 1,
        prerequisiteLessonIds: [],
        points: 120,
        stages: [
          {
            type: 'knowledge',
            content: `# 冒泡排序算法

## 算法原理

冒泡排序的思想很简单：像水里的气泡一样，**大的元素逐渐"冒"到末尾**。

每一轮从头开始，两两比较相邻元素，如果前大后小就交换位置。

## 动画演示理解

假设数组：\`[5, 3, 8, 4, 2]\`

第一轮：
- 5 vs 3 → 交换 → \`[3, 5, 8, 4, 2]\`
- 5 vs 8 → 不交换
- 8 vs 4 → 交换 → \`[3, 5, 4, 8, 2]\`
- 8 vs 2 → 交换 → \`[3, 5, 4, 2, 8]\` ✅ 最大的 8 到了最后！

第二轮继续比较前 4 个元素……直到全部有序。

## 代码实现思路

\`\`\`javascript
function bubbleSort(arr) {
  // 外层：控制轮数，每轮确定1个最大值
  for (let i = 0; i < arr.length - 1; i++) {
    // 内层：两两比较，已经冒好的不用再比
    for (let j = 0; j < arr.length - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        // 交换
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}
\`\`\`

## 优化点

如果某一轮中**没有发生任何交换**，说明已经有序，可以提前结束！

## 时间复杂度

| 情况 | 复杂度 |
|------|--------|
| 最好（已有序） | O(n) |
| 最坏（逆序） | O(n²) |
| 平均 | O(n²) |

空间复杂度：O(1)，原地排序。

准备好自己实现了吗？`,
            starterCode: ``,
            solutionCode: ``,
            hints: [],
            testCases: []
          },
          {
            type: 'fill-blank',
            content: `# 冒泡排序填空

补全代码，实现带优化的冒泡排序。`,
            starterCode: `function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let swapped = false;
    for (let j = 0; __BLANK1__; j++) {
      if (arr[j] > arr[j + 1]) {
        __BLANK2__; // 交换 arr[j] 和 arr[j+1]
        swapped = true;
      }
    }
    if (!swapped) break; // 优化：没有交换就提前结束
  }
  return arr;
}

console.log(bubbleSort([64, 34, 25, 12, 22, 11, 90]));`,
            solutionCode: `function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < arr.length - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

console.log(bubbleSort([64, 34, 25, 12, 22, 11, 90]));`,
            blanks: [
              { startLine: 4, endLine: 4, placeholder: '__BLANK1__', answer: 'j < arr.length - 1 - i' },
              { startLine: 6, endLine: 6, placeholder: '__BLANK2__', answer: '[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]' }
            ],
            hints: [
              { level: 1, cost: 5, content: '内层循环的条件是 j 小于多少？交换两个变量的 ES6 写法是 [a, b] = [b, a]' },
              { level: 2, cost: 15, content: '每轮确定最后 i 个是有序的，所以范围是 length-1-i。解构赋值交换法：[a, b] = [b, a]' },
              { level: 3, cost: 30, content: '答案：条件为 j < arr.length - 1 - i，交换写 [arr[j], arr[j+1]] = [arr[j+1], arr[j]]' }
            ],
            testCases: [{ input: '', expectedOutput: '[11,12,22,25,34,64,90]', isHidden: false }]
          },
          {
            type: 'implementation',
            content: `# 完整实现：二分查找算法

## 背景

在**已排序**的数组中查找一个数，从头到尾遍历（顺序查找）太慢了！

**二分查找**（也叫折半查找）每次把搜索范围缩小一半，效率极高：
- 顺序查找：O(n)
- 二分查找：O(log n) （100万元素的数组只要比较20次！）

## 算法步骤

数组必须**已排序**（假设升序）：

1. 初始化 \`left = 0\`，\`right = 数组长度 - 1\`
2. 当 \`left <= right\` 时：
   - 计算中间位置 \`mid = Math.floor((left + right) / 2)\`
   - 如果 \`arr[mid] === target\`：找到了！返回 mid
   - 如果 \`arr[mid] < target\`：目标在右半边，\`left = mid + 1\`
   - 否则：目标在左半边，\`right = mid - 1\`
3. 循环结束还没返回：没找到，返回 -1

## 任务要求

1. 实现 \`binarySearch(arr, target)\` 函数，返回找到的索引或 -1
2. 用以下数据测试，并输出每次的结果：

\`\`\`javascript
let sortedArr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];

console.log(binarySearch(sortedArr, 23));  // 应输出 5
console.log(binarySearch(sortedArr, 5));   // 应输出 1
console.log(binarySearch(sortedArr, 99));  // 应输出 -1
\`\`\`

## 加分项

在循环中添加 console.log 打印每次的 left, mid, right，观察查找范围如何快速缩小！`,
            starterCode: `// 二分查找实现
// 在这里编写你的代码`,
            solutionCode: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    console.log("查找范围：left=" + left + ", mid=" + mid + ", right=" + right);
    
    if (arr[mid] === target) {
      return mid;
    } else if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  
  return -1;
}

let sortedArr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];

console.log("找到 23 索引：", binarySearch(sortedArr, 23));
console.log("找到 5 索引：", binarySearch(sortedArr, 5));
console.log("找到 99 索引：", binarySearch(sortedArr, 99));`,
            hints: [
              { level: 1, cost: 5, content: '核心是 while (left <= right) 循环，内部用 if-else 三条分支。注意 mid 要取整数（Math.floor）' },
              { level: 2, cost: 15, codeSnippet: 'let mid = Math.floor((left + right) / 2);\nif (arr[mid] === target) return mid;\nelse if (arr[mid] < target) left = mid + 1;\nelse right = mid - 1;', content: '核心逻辑：' },
              { level: 3, cost: 30, content: '完整参考答案已准备好', codeSnippet: 'function binarySearch(arr, target) {\n  let left = 0;\n  let right = arr.length - 1;\n  \n  while (left <= right) {\n    let mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    else if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}' }
            ],
            testCases: [{ input: '', expectedOutput: '5\n1\n-1', isHidden: false }]
          }
        ]
      }
    ]
  }
];
