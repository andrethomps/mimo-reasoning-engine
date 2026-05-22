import { execSync } from 'child_process';

export const gitAnalyzer = {
  description: 'Analyze git repositories for patterns, hotspots, and issues',

  init(engine) {
    engine.gitAnalyzer = this;
  },

  async analyzeRepo(repoPath, engine) {
    const log = this._exec('git log --oneline -50', repoPath);
    const stats = this._exec('git log --shortstat --format="" -20', repoPath);
    const authors = this._exec('git shortlog -sn --all -20', repoPath);
    const blameHotspots = this._findHotspots(repoPath);

    const prompt = `Analyze this git repository:

Recent commits:
${log}

Change stats:
${stats}

Top contributors:
${authors}

File hotspots (most changed):
${blameHotspots}

Provide:
1. Development velocity analysis
2. Code ownership patterns
3. Risk areas (frequently changed files)
4. Contributor patterns
5. Recommendations for the team`;

    return engine.reason(prompt, { mode: 'code' });
  },

  async analyzePR(diff, engine) {
    return engine.reason(
      `Review this pull request diff:\n\n${diff}\n\nProvide:\n1. Summary of changes\n2. Potential issues\n3. Test suggestions\n4. Verdict: approve/request changes`,
      { mode: 'code' }
    );
  },

  _findHotspots(repoPath) {
    try {
      const output = this._exec(
        'git log --pretty=format: --name-only | sort | uniq -c | sort -rn | head -20',
        repoPath
      );
      return output;
    } catch {
      return 'Could not analyze hotspots';
    }
  },

  _exec(cmd, cwd) {
    try {
      return execSync(cmd, { cwd, encoding: 'utf-8', timeout: 10000 }).trim();
    } catch (e) {
      return `Error: ${e.message}`;
    }
  },
};

export default gitAnalyzer;
