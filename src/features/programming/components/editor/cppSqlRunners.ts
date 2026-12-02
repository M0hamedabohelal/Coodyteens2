import { runJavaScriptInWorker } from '@/features/programming/lib/codeRunner';

/** High school C++ educational simulator executed inside the isolated JS worker. */
export async function executeCpp(
  code: string,
): Promise<{ lines: string[]; ok: boolean; ms: number }> {
  const start = performance.now();
  try {
    if (!code.includes('main')) {
      return {
        lines: ['خطأ في التجميع (Compilation Error): الدالة الرئيسية int main() غير موجودة.'],
        ok: false,
        ms: 1,
      };
    }

    const jsLines = [
      'const __output = [];',
      'let __buffer = "";',
      'const __endl = () => { __output.push(__buffer); __buffer = ""; };',
      'const __cout = (val) => { __buffer += String(val); };',
    ];

    for (const rawLine of code.split('\n')) {
      let t = rawLine.trim();
      if (!t || t.startsWith('#') || t.startsWith('//') || t.startsWith('using namespace'))
        continue;

      if (t.includes('int main')) {
        jsLines.push('function __main() {');
        continue;
      }

      if (t.includes('cout')) {
        const parts = t
          .replace(/^(std::)?cout\s*<</, '')
          .replace(/;$/, '')
          .split('<<');
        for (const p of parts) {
          const item = p.trim();
          jsLines.push(item === 'endl' || item === 'std::endl' ? '__endl();' : `__cout(${item});`);
        }
        continue;
      }

      t = t.replace(
        /\b(int|double|float|char|bool|string|auto|long)\s+(\w+)\s*\[\]\s*=\s*\{([^}]+)\}/g,
        'let $2 = [$3]',
      );
      t = t.replace(/\b(int|double|float|char|bool|string|auto|long)\s+/g, 'let ');
      t = t.replace(/\(double\)|\(float\)|\(int\)/g, '');
      jsLines.push(t);
    }

    jsLines.push(
      '__main();',
      'if (__buffer) __endl();',
      '__output.forEach(line => console.log(line));',
    );

    const res = await runJavaScriptInWorker(jsLines.join('\n'));
    if (!res.ok) {
      return {
        lines:
          res.lines.length > 0
            ? res.lines
            : ['خطأ في تشغيل C++: تأكد من صحة بناء جمل C++ والقوسين'],
        ok: false,
        ms: res.ms,
      };
    }

    return {
      lines:
        res.lines.length > 0
          ? res.lines
          : ['(تم تجميع وتشغيل برنامج C++ بنجاح - لا توجد مخرجات cout)'],
      ok: true,
      ms: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'تأكد من صحة بناء جمل C++ والقوسين';
    return {
      lines: [`خطأ في تشغيل C++: ${message}`],
      ok: false,
      ms: Math.round(performance.now() - start),
    };
  }
}

type SqlCell = string | number | null;

/** Relational SQL engine with pre-seeded educational tables. */
export function executeSql(code: string): { lines: string[]; ok: boolean; ms: number } {
  const start = performance.now();
  const logs: string[] = [];

  const tables: Record<string, { columns: string[]; rows: SqlCell[][] }> = {
    students: {
      columns: ['id', 'name', 'score', 'city', 'grade'],
      rows: [
        [1, 'أحمد محمود', 95, 'القاهرة', 'تانية ثانوي'],
        [2, 'سارة خالد', 88, 'الجيزة', 'تانية ثانوي'],
        [3, 'يوسف إبراهيم', 92, 'الإسكندرية', 'أولى ثانوي'],
        [4, 'مريم علي', 78, 'المنصورة', 'تانية ثانوي'],
        [5, 'عمر حسن', 84, 'طنطا', 'أولى ثانوي'],
      ],
    },
    courses: {
      columns: ['id', 'title', 'hours', 'term'],
      rows: [
        [1, 'أساسيات Python', 30, 'الترم الأول'],
        [2, 'تصميم الويب HTML/CSS', 25, 'الترم الأول'],
        [3, 'قواعد البيانات SQL', 20, 'الترم الثاني'],
      ],
    },
  };

  try {
    const statements = code
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      const clean = stmt.replace(/\s+/g, ' ');

      const createMatch = clean.match(/CREATE\s+TABLE\s+(\w+)\s*\((.+)\)/i);
      if (createMatch) {
        const tableName = createMatch[1].toLowerCase();
        const colDefs = createMatch[2].split(',').map((c) => c.trim().split(' ')[0]);
        tables[tableName] = { columns: colDefs, rows: [] };
        logs.push(`✓ تم إنشاء الجدول [${tableName}] بنجاح (${colDefs.join(', ')}).`);
        continue;
      }

      const insertMatch = clean.match(/INSERT\s+INTO\s+(\w+)\s*VALUES\s*\((.+)\)/i);
      if (insertMatch) {
        const tableName = insertMatch[1].toLowerCase();
        if (!tables[tableName]) {
          logs.push(`خطأ: الجدول [${tableName}] غير موجود.`);
          continue;
        }
        const values = insertMatch[2].split(',').map((v) => {
          const val = v.trim();
          if (
            (val.startsWith("'") && val.endsWith("'")) ||
            (val.startsWith('"') && val.endsWith('"'))
          ) {
            return val.slice(1, -1);
          }
          return isNaN(Number(val)) ? val : Number(val);
        });
        tables[tableName].rows.push(values);
        logs.push(`✓ تمت إضافة صف جديد إلى [${tableName}].`);
        continue;
      }

      const selectMatch = clean.match(
        /SELECT\s+(.+)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?$/i,
      );
      if (selectMatch) {
        const colSelection = selectMatch[1].trim();
        const tableName = selectMatch[2].toLowerCase();
        const whereClause = selectMatch[3]?.trim();
        const orderClause = selectMatch[4]?.trim();

        const table = tables[tableName];
        if (!table) {
          logs.push(`خطأ: الجدول [${tableName}] غير موجود في قاعدة البيانات.`);
          continue;
        }

        let selectedIndices: number[] = [];
        let headerCols: string[] = [];

        if (colSelection === '*') {
          selectedIndices = table.columns.map((_, idx) => idx);
          headerCols = [...table.columns];
        } else {
          colSelection
            .split(',')
            .map((c) => c.trim().toLowerCase())
            .forEach((w) => {
              const idx = table.columns.findIndex((c) => c.toLowerCase() === w);
              if (idx !== -1) {
                selectedIndices.push(idx);
                headerCols.push(table.columns[idx]);
              }
            });
        }

        let filteredRows = [...table.rows];
        if (whereClause) {
          const whereMatch = whereClause.match(/(\w+)\s*(=|>=|<=|>|<|!=)\s*('?[^']*'?)/);
          if (whereMatch) {
            const colName = whereMatch[1].toLowerCase();
            const op = whereMatch[2];
            const rawTarget = whereMatch[3].trim().replace(/^['"]|['"]$/g, '');
            const targetVal: string | number = isNaN(Number(rawTarget))
              ? rawTarget
              : Number(rawTarget);
            const colIdx = table.columns.findIndex((c) => c.toLowerCase() === colName);
            if (colIdx !== -1) {
              filteredRows = filteredRows.filter((row) => {
                const rowVal = row[colIdx];
                if (rowVal === null) return false;
                if (op === '=') return rowVal == targetVal;
                if (op === '!=') return rowVal != targetVal;
                if (op === '>') return rowVal > targetVal;
                if (op === '>=') return rowVal >= targetVal;
                if (op === '<') return rowVal < targetVal;
                if (op === '<=') return rowVal <= targetVal;
                return true;
              });
            }
          }
        }

        if (orderClause) {
          const orderParts = orderClause.split(/\s+/);
          const orderCol = orderParts[0].toLowerCase();
          const desc = orderParts[1]?.toUpperCase() === 'DESC';
          const colIdx = table.columns.findIndex((c) => c.toLowerCase() === orderCol);
          if (colIdx !== -1) {
            filteredRows.sort((a, b) => {
              const va = a[colIdx] ?? '';
              const vb = b[colIdx] ?? '';
              if (va < vb) return desc ? 1 : -1;
              if (va > vb) return desc ? -1 : 1;
              return 0;
            });
          }
        }

        logs.push(`نتيجة الاستعلام من جدول [${tableName}] (${filteredRows.length} صفوف):`);
        logs.push(`| ${headerCols.join(' | ')} |`);
        logs.push(`|${headerCols.map(() => '------------').join('|')}|`);
        for (const r of filteredRows) {
          logs.push(`| ${selectedIndices.map((idx) => String(r[idx] ?? 'NULL')).join(' | ')} |`);
        }
      }
    }

    if (logs.length === 0) {
      logs.push('(تم تنفيذ استعلامات SQL بنجاح - لا توجد بيانات للعرض)');
    }

    return {
      lines: logs,
      ok: true,
      ms: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'تحقق من صحة صياغة الاستعلام وأسماء الحقول';
    return {
      lines: [`خطأ في استعلام SQL: ${message}`],
      ok: false,
      ms: Math.round(performance.now() - start),
    };
  }
}
