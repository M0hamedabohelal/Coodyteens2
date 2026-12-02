import { runJavaScriptInWorker } from '@/features/programming/lib/codeRunner';

const PYTHON_PRELUDE: string[] = [
  'const __output = [];',
  'const print = (...args) => {',
  '  __output.push(args.map(a => typeof a === "object" && a !== null ? JSON.stringify(a) : String(a)).join(" "));',
  '};',
  'const len = (obj) => (obj && obj.length !== undefined) ? obj.length : (typeof obj === "object" && obj !== null ? Object.keys(obj).length : 0);',
  'const sum = (arr) => Array.isArray(arr) ? arr.reduce((a, b) => a + Number(b), 0) : 0;',
  'const max = (...args) => { const a = Array.isArray(args[0]) ? args[0] : args; return Math.max(...a); };',
  'const min = (...args) => { const a = Array.isArray(args[0]) ? args[0] : args; return Math.min(...a); };',
  'const range = (start, stop, step = 1) => {',
  '  if (stop === undefined) { stop = start; start = 0; }',
  '  const res = [];',
  '  for (let i = start; step > 0 ? i < stop : i > stop; i += step) res.push(i);',
  '  return res;',
  '};',
  'const round = (val, decimals = 0) => Number(Math.round(val + "e" + decimals) + "e-" + decimals);',
  'const abs = Math.abs;',
  'const int = (v) => parseInt(v, 10);',
  'const float = (v) => parseFloat(v);',
  'const str = (v) => String(v);',
  'const bool = (v) => Boolean(v);',
  'const True = true, False = false, None = null;',
  'if (!Array.prototype.append) { Array.prototype.append = function(x) { this.push(x); return this; }; }',
  'if (!Array.prototype.insert) { Array.prototype.insert = function(idx, x) { this.splice(idx, 0, x); }; }',
  'if (!Array.prototype.count) { Array.prototype.count = function(x) { return this.filter(v => v === x).length; }; }',
  'if (!String.prototype.lower) { String.prototype.lower = function() { return this.toLowerCase(); }; }',
  'if (!String.prototype.upper) { String.prototype.upper = function() { return this.toUpperCase(); }; }',
  'if (!String.prototype.strip) { String.prototype.strip = function() { return this.trim(); }; }',
];

/** Offline educational Python-to-JS transpiler executed inside the isolated JS worker. */
export async function executePythonFallback(
  code: string,
): Promise<{ lines: string[]; ok: boolean; ms: number }> {
  const start = performance.now();
  const declaredVars = new Set<string>();
  const lines = code.split('\n');
  const jsLines: string[] = [...PYTHON_PRELUDE];
  const indentStack: number[] = [0];
  let inDocString = false;

  try {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const rawTrim = line.trim();

      if (rawTrim.startsWith('"""') || rawTrim.startsWith("'''")) {
        if (rawTrim.length > 3 && (rawTrim.endsWith('"""') || rawTrim.endsWith("'''"))) continue;
        inDocString = !inDocString;
        continue;
      }
      if (inDocString) {
        if (rawTrim.endsWith('"""') || rawTrim.endsWith("'''")) inDocString = false;
        continue;
      }
      if (!rawTrim || rawTrim.startsWith('#')) continue;

      const indent = line.search(/\S/);
      while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
        indentStack.pop();
        jsLines.push(' '.repeat(indentStack[indentStack.length - 1]) + '}');
      }

      let statement = rawTrim.replace(
        /f(["'])(.*?)\1/g,
        (_match: string, _quote: string, content: string) => {
          const converted = content.replace(/\{([^}]+)\}/g, (_m: string, expr: string) => {
            const parts = expr.split(':');
            const e = parts[0].trim();
            if (parts[1]) {
              const fmt = parts[1].trim();
              if (fmt.endsWith('f')) {
                const digits = parseInt(fmt.slice(0, -1).replace('.', ''), 10) || 2;
                return '${Number(' + e + ').toFixed(' + digits + ')}';
              }
            }
            return '${' + e + '}';
          });
          return '`' + converted + '`';
        },
      );

      statement = statement
        .replace(/\band\b/g, '&&')
        .replace(/\bor\b/g, '||')
        .replace(/\bnot\b/g, '!')
        .replace(/\bTrue\b/g, 'true')
        .replace(/\bFalse\b/g, 'false')
        .replace(/\bNone\b/g, 'null');

      const pad = ' '.repeat(indent);
      if (statement.startsWith('def ')) {
        const match = statement.match(/^def\s+([a-zA-Z0-9_]+)\s*\((.*?)\)\s*:/);
        if (match) {
          jsLines.push(`${pad}function ${match[1]}(${match[2]}) {`);
          indentStack.push(indent + 4);
          continue;
        }
      } else if (statement.startsWith('if ')) {
        jsLines.push(`${pad}if (${statement.replace(/^if\s+/, '').replace(/:\s*$/, '')}) {`);
        indentStack.push(indent + 4);
        continue;
      } else if (statement.startsWith('elif ')) {
        jsLines.push(`${pad}else if (${statement.replace(/^elif\s+/, '').replace(/:\s*$/, '')}) {`);
        indentStack.push(indent + 4);
        continue;
      } else if (statement.startsWith('else:')) {
        jsLines.push(`${pad}else {`);
        indentStack.push(indent + 4);
        continue;
      } else if (statement.startsWith('for ')) {
        const forMatch = statement.match(/^for\s+([a-zA-Z0-9_]+)\s+in\s+(.+?)\s*:/);
        if (forMatch) {
          jsLines.push(`${pad}for (let ${forMatch[1]} of ${forMatch[2]}) {`);
          indentStack.push(indent + 4);
          continue;
        }
      } else if (statement.startsWith('while ')) {
        jsLines.push(`${pad}while (${statement.replace(/^while\s+/, '').replace(/:\s*$/, '')}) {`);
        indentStack.push(indent + 4);
        continue;
      } else if (statement.startsWith('return ')) {
        const retVal = statement.replace(/^return\s+/, '');
        jsLines.push(
          retVal.includes(',') ? `${pad}return [${retVal}];` : `${pad}return ${retVal};`,
        );
        continue;
      } else {
        const multiMatch = statement.match(/^([a-zA-Z0-9_]+(?:\s*,\s*[a-zA-Z0-9_]+)+)\s*=\s*(.+)$/);
        if (multiMatch) {
          const vars = multiMatch[1].split(',').map((v) => v.trim());
          const unassigned = vars.filter((v) => !declaredVars.has(v));
          if (unassigned.length > 0) {
            vars.forEach((v) => declaredVars.add(v));
            jsLines.push(`${pad}let [${vars.join(', ')}] = ${multiMatch[2]};`);
          } else {
            jsLines.push(`${pad}[${vars.join(', ')}] = ${multiMatch[2]};`);
          }
          continue;
        }

        const singleMatch = statement.match(/^([a-zA-Z0-9_]+)\s*(=|\+=|-=|\*=|\/=)\s*(.+)$/);
        if (singleMatch && singleMatch[2] === '=') {
          const varName = singleMatch[1];
          if (!declaredVars.has(varName)) {
            declaredVars.add(varName);
            jsLines.push(`${pad}let ${varName} = ${singleMatch[3]};`);
          } else {
            jsLines.push(`${pad}${varName} = ${singleMatch[3]};`);
          }
          continue;
        }

        jsLines.push(`${pad}${statement};`);
      }
    }

    while (indentStack.length > 1) {
      indentStack.pop();
      jsLines.push(' '.repeat(indentStack[indentStack.length - 1]) + '}');
    }

    jsLines.push('__output.forEach(line => console.log(line));');
    const res = await runJavaScriptInWorker(jsLines.join('\n'));
    if (!res.ok) {
      return {
        lines:
          res.lines.length > 0
            ? res.lines
            : ['خطأ في تنفيذ كود Python: تأكد من صحة الصياغة وتناسق المسافات البادئة'],
        ok: false,
        ms: res.ms,
      };
    }

    return {
      lines:
        res.lines.length > 0 ? res.lines : ['(تم تنفيذ كود Python بنجاح - لا توجد مخرجات print)'],
      ok: true,
      ms: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'تأكد من صحة الصياغة وتناسق المسافات البادئة';
    return {
      lines: [`خطأ في تنفيذ كود Python: ${message}`],
      ok: false,
      ms: Math.round(performance.now() - start),
    };
  }
}
