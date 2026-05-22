import { readFileSync, existsSync, statSync } from 'fs';
import { extname, resolve } from 'path';

export const fileReader = {
  description: 'Read and preprocess files for analysis',

  init(engine) {
    engine.fileReader = this;
  },

  readFile(path, options = {}) {
    const { maxLines = 500, maxChars = 50000 } = options;

    if (!existsSync(path)) throw new Error(`File not found: ${path}`);

    const stat = statSync(path);
    if (stat.size > 1024 * 1024) {
      throw new Error(`File too large: ${(stat.size / 1024 / 1024).toFixed(1)}MB (max 1MB)`);
    }

    let content = readFileSync(path, 'utf-8');
    const lines = content.split('\n');

    if (lines.length > maxLines) {
      content = lines.slice(0, maxLines).join('\n') + `\n\n... (${lines.length - maxLines} more lines truncated)`;
    }

    if (content.length > maxChars) {
      content = content.slice(0, maxChars) + `\n\n... (truncated at ${maxChars} chars)`;
    }

    return {
      content,
      path,
      ext: extname(path),
      lines: lines.length,
      size: stat.size,
    };
  },

  readMultiple(paths, options = {}) {
    return paths.map(p => {
      try {
        return this.readFile(p, options);
      } catch (e) {
        return { path: p, error: e.message };
      }
    });
  },

  createContextBundle(paths, options = {}) {
    const files = this.readMultiple(paths, options);
    const bundle = files
      .filter(f => !f.error)
      .map(f => `// === ${f.path} (${f.lines} lines) ===\n${f.content}`)
      .join('\n\n');

    return { bundle, files };
  },
};

export default fileReader;
