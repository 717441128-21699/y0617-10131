import type { ExecutionResult } from '../types';
import { parseErrorToFriendly } from '../data/errorMap';

export function createCodeRunner() {
  let worker: Worker | null = null;
  let currentTimeout: ReturnType<typeof setTimeout> | null = null;

  const cleanup = () => {
    if (currentTimeout) {
      clearTimeout(currentTimeout);
      currentTimeout = null;
    }
    if (worker) {
      worker.terminate();
      worker = null;
    }
  };

  const runCode = (code: string, testCases: { input: string; expectedOutput: string }[] = [], timeoutMs = 5000): Promise<ExecutionResult> => {
    cleanup();

    return new Promise((resolve) => {
      const startTime = performance.now();
      const outputs: string[] = [];

      const workerCode = `
        const originalConsole = { log: console.log, error: console.error, warn: console.warn, info: console.info };
        
        const formatOutput = (args) => {
          return args.map(arg => {
            if (typeof arg === 'object') {
              try {
                return JSON.stringify(arg);
              } catch {
                return String(arg);
              }
            }
            return String(arg);
          }).join(' ');
        };
        
        console.log = (...args) => self.postMessage({ type: 'output', content: formatOutput(args) });
        console.error = (...args) => self.postMessage({ type: 'output', content: formatOutput(args), isError: true });
        console.warn = (...args) => self.postMessage({ type: 'output', content: formatOutput(args) });
        console.info = (...args) => self.postMessage({ type: 'output', content: formatOutput(args) });

        self.onmessage = async (e) => {
          const { code, testCases } = e.data;
          try {
            const result = new Function(code + '\\n')();
            self.postMessage({ type: 'done', result: typeof result !== 'undefined' ? String(result) : '' });
          } catch (err) {
            self.postMessage({ type: 'error', error: err.stack || err.message || String(err) });
          }
        };
      `;

      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      worker = new Worker(workerUrl);

      let hasResolved = false;
      const finalize = (result: Partial<ExecutionResult>) => {
        if (hasResolved) return;
        hasResolved = true;
        const execTime = Math.round((performance.now() - startTime) * 100) / 100;
        
        const testResults = testCases.length > 0 ? testCases.map(tc => {
          const actual = outputs.join('\n').trim();
          const expected = tc.expectedOutput.trim();
          const passed = actual === expected || actual.includes(expected);
          return {
            passed,
            message: passed ? '✅ 测试通过' : `❌ 期望输出与实际不符\n期望: ${tc.expectedOutput}\n实际: ${outputs.join('\n')}`
          };
        }) : undefined;

        resolve({
          success: result.success ?? true,
          output: outputs,
          errors: result.errors ?? [],
          executionTime: execTime,
          testResults
        });
        cleanup();
        URL.revokeObjectURL(workerUrl);
      };

      worker.onmessage = (e) => {
        const msg = e.data;
        if (msg.type === 'output') {
          outputs.push(msg.content);
        } else if (msg.type === 'done') {
          finalize({ success: true, errors: [] });
        } else if (msg.type === 'error') {
          const friendly = parseErrorToFriendly(msg.error);
          if (msg.error && !outputs.some(o => o.includes(msg.error.substring(0, 50)))) {
            outputs.push('⚠️ 原始错误信息：\n' + msg.error);
          }
          finalize({ success: false, errors: [friendly] });
        }
      };

      worker.onerror = (e) => {
        const friendly = parseErrorToFriendly(e.message || 'Unknown error');
        outputs.push('⚠️ 原始错误：' + (e.message || e.error?.message || '未知错误'));
        finalize({ success: false, errors: [friendly] });
      };

      currentTimeout = setTimeout(() => {
        outputs.unshift('⏱️ 执行超时（已超过 ' + (timeoutMs / 1000) + ' 秒）');
        finalize({
          success: false,
          errors: [{
            originalError: 'Timeout',
            zhTitle: '代码执行超时',
            zhExplanation: '代码运行时间超过了 5 秒限制。可能存在死循环，或者计算量过大。',
            fixSuggestions: [
              '检查是否有缺少终止条件的 while/for 循环',
              '检查递归函数是否缺少停止条件导致无限递归',
              '如果处理大量数据，考虑优化算法或分批处理'
            ],
            relatedConcept: '循环与递归的终止条件'
          }]
        });
      }, timeoutMs);

      try {
        worker.postMessage({ code, testCases });
      } catch (e) {
        const friendly = parseErrorToFriendly(String(e));
        outputs.push('⚠️ Worker启动错误：' + String(e));
        finalize({ success: false, errors: [friendly] });
      }
    });
  };

  return { runCode, cleanup };
}
