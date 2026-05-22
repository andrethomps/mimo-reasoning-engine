import { readFileSync, existsSync } from 'fs';
import { resolve, extname } from 'path';
import { MiMoReasoningEngine } from '../core/engine.js';

const LANGUAGE_MAP = {
  '.js': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript',
  '.ts': 'TypeScript', '.jsx': 'React JSX', '.tsx': 'React TSX',
  '.py': 'Python', '.rb': 'Ruby', '.go': 'Go', '.rs': 'Rust',
  '.java': 'Java', '.c': 'C', '.cpp': 'C++', '.h': 'C/C++ Header',
  '.cs': 'C#', '.php': 'PHP', '.swift': 'Swift', '.kt': 'Kotlin',
  '.sh': 'Shell', '.bash': 'Bash', '.sql': 'SQL', '.r': 'R',
};

export class CodeAnalyzer {
  constructor(engine) {
    this.engine = engine;
  }

  async analyze(target, options = {}) {
    const {
      focus = 'all',
      depth = 'thorough',
      includeTests = false,
    } = options;

    let code, filename, language;

    if (existsSync(target)) {
      code = readFileSync(target, 'utf-8');
      filename = target;
      language = LANGUAGE_MAP[extname(target)] || 'Unknown';
    } else {
      code = target;
      filename = 'input';
      language = options.language || 'Unknown';
    }

    const prompt = this._buildPrompt(code, filename, language, focus, depth);

    return this.engine.reason(prompt, {
      mode: 'code',
      systemPrompt: this._getSystemPrompt(focus),
    });
  }

  async analyzeDirectory(dirPath, options = {}) {
    const { readdirSync, statSync } = await import('fs');
    const files = [];
    const maxFiles = options.maxFiles || 50;

    const walk = (dir, depth = 0) => {
      if (depth > 3 || files.length >= maxFiles) return;
      try {
        for (const entry of readdirSync(dir)) {
          const full = resolve(dir, entry);
          const stat = statSync(full);
          if (stat.isDirectory() && !entry.startsWith('.') && entry !== 'node_modules') {
            walk(full, depth + 1);
          } else if (stat.isFile() && LANGUAGE_MAP[extname(entry)]) {
            files.push({ path: full, name: entry, size: stat.size });
          }
        }
      } catch {}
    };

    walk(dirPath);
    files.sort((a, b) => b.size - a.size);

    const summary = files.slice(0, 20).map(f =>
      `// ${f.name} (${f.size} bytes)\n${readFileSync(f.path, 'utf-8').slice(0, 2000)}`
    ).join('\n\n---\n\n');

    const prompt = `Analyze this codebase at ${dirPath}. ${files.length} source files found.

Focus areas: ${options.focus || 'architecture, patterns, issues, improvements'}

Code samples:
${summary}

Provide:
1. Architecture overview
2. Code patterns identified
3. Key issues or risks
4. Improvement recommendations
5. Overall quality score (1-10)`;

    return this.engine.reason(prompt, { mode: 'code' });
  }

  async reviewDiff(diff, options = {}) {
    const prompt = `Review this code diff for issues, improvements, and best practices:

\`\`\`diff
${diff}
\`\`\`

Evaluate:
1. Correctness — any bugs introduced?
2. Security — any vulnerabilities?
3. Performance — any regressions?
4. Style — follows conventions?
5. Tests — adequate coverage?

Give a verdict: APPROVE, REQUEST_CHANGES, or COMMENT with specific line-by-line feedback.`;

    return this.engine.reason(prompt, { mode: 'code' });
  }

  async explainCode(code, options = {}) {
    const { level = 'intermediate' } = options;
    const prompt = `Explain this code at a ${level} level:

\`\`\`
${code}
\`\`\`

Cover:
1. What it does (high-level)
2. How it works (step by step)
3. Key design decisions
4. Potential pitfalls
5. Usage examples`;

    return this.engine.reason(prompt, { mode: 'explain' });
  }

  _buildPrompt(code, filename, language, focus, depth) {
    const focusInstructions = {
      all: 'Perform a comprehensive analysis covering correctness, performance, security, and style.',
      security: 'Focus exclusively on security vulnerabilities, injection risks, auth issues, and data exposure.',
      performance: 'Focus on performance bottlenecks, memory usage, algorithmic complexity, and optimization opportunities.',
      style: 'Focus on code style, naming conventions, documentation, and maintainability.',
      bugs: 'Focus exclusively on finding bugs, logic errors, edge cases, and potential runtime failures.',
    };

    return `${focusInstructions[focus] || focusInstructions.all}

Analyze this ${language} code from ${filename}:

\`\`\`${language.toLowerCase()}
${code}
\`\`\`

${depth === 'thorough' ? 'Be thorough. Examine every function, every branch, every edge case.' : 'Provide a quick scan focusing on critical issues only.'}

Structure your analysis as:
1. **Summary** — one-line assessment
2. **Issues Found** — numbered list with severity (critical/high/medium/low)
3. **Fixes** — specific code fixes for each issue
4. **Improvements** — optimization and enhancement suggestions
5. **Score** — rate 1-10 with justification`;
  }

  _getSystemPrompt(focus) {
    return `You are MiMo Code Analyzer, powered by Xiaomi MiMo V2.5-Pro — a world-class automated code review system. You combine deep language knowledge with security expertise and performance engineering. Your analysis is precise, actionable, and prioritized by impact. Every finding includes the exact code location and a concrete fix. You think through edge cases methodically, considering what happens at boundaries, with empty inputs, under concurrency, and with malformed data. Your reasoning is transparent — show your analysis path.`;
  }
}

export default CodeAnalyzer;
