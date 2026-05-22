#!/usr/bin/env node

import { parseArgs } from 'node:util';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { MiMoReasoningEngine } from '../core/engine.js';
import { CodeAnalyzer } from '../modes/code-analyzer.js';
import { DataReasoner } from '../modes/data-reasoner.js';
import { MathSolver } from '../modes/math-solver.js';
import { ResearchSynthesizer } from '../modes/research.js';
import { Explainer } from '../modes/explain.js';
import { OutputFormatter } from '../utils/formatter.js';

const VERSION = '1.0.0';

const BANNER = `
╔══════════════════════════════════════════════════════╗
║         MiMo Reasoning Engine v${VERSION}                ║
║    Powered by Xiaomi MiMo V2.5-Pro                  ║
║    Multi-mode AI reasoning toolkit                   ║
╚══════════════════════════════════════════════════════╝
`;

const COMMANDS = {
  analyze: 'Analyze code files or directories',
  solve: 'Solve mathematical problems',
  research: 'Research and synthesize topics',
  explain: 'Explain concepts at any level',
  data: 'Analyze datasets and detect patterns',
  chain: 'Run multi-step reasoning chains',
  interactive: 'Interactive REPL mode',
  stats: 'Show engine statistics',
  version: 'Show version',
};

function usage() {
  console.log(BANNER);
  console.log('Usage: mimo <command> [options]\n');
  console.log('Commands:\n');
  for (const [cmd, desc] of Object.entries(COMMANDS)) {
    console.log(`  ${cmd.padEnd(15)} ${desc}`);
  }
  console.log('\nOptions:\n');
  console.log('  --input, -i     Input file or text');
  console.log('  --output, -o    Output format (structured|json|markdown|plain)');
  console.log('  --mode, -m      Reasoning mode (general|code|data|math|research|explain)');
  console.log('  --temperature   Temperature (0-1, default 0.3)');
  console.log('  --max-tokens    Max output tokens (default 8192)');
  console.log('  --context-id    Context ID for conversation tracking');
  console.log('  --no-cache      Disable response caching');
  console.log('  --stream        Enable streaming output');
  console.log('  --help, -h      Show this help');
  console.log('\nExamples:\n');
  console.log('  mimo analyze -i src/app.js');
  console.log('  mimo solve -i "integrate x^2 from 0 to 5"');
  console.log('  mimo research -i "quantum computing trends 2025"');
  console.log('  mimo explain -i "dependency injection" --level beginner');
  console.log('  mimo data -i dataset.csv --question "what are the outliers?"');
  console.log('  mimo chain -i "design a REST API" --steps code,research,explain');
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    usage();
    process.exit(0);
  }

  if (command === 'version') {
    console.log(`mimo-reasoning-engine v${VERSION}`);
    process.exit(0);
  }

  // Parse remaining args
  const flags = {};
  let i = 1;
  while (i < args.length) {
    const arg = args[i];
    if (arg.startsWith('--') || arg.startsWith('-')) {
      const key = arg.replace(/^-{1,2}/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const next = args[i + 1];
      if (!next || next.startsWith('-')) {
        flags[key] = true;
        i++;
      } else {
        flags[key] = next;
        i += 2;
      }
    } else {
      i++;
    }
  }

  // Resolve input
  let input = flags.input || flags.i;
  if (!input && args[1] && !args[1].startsWith('-')) {
    input = args.slice(1).join(' ');
  }
  if (input && existsSync(resolve(input))) {
    input = readFileSync(resolve(input), 'utf-8');
  }

  const outputFormat = flags.output || flags.o || 'structured';
  const noCache = flags.noCache || false;
  const stream = flags.stream || false;

  // Initialize engine
  const engine = new MiMoReasoningEngine({
    temperature: parseFloat(flags.temperature || '0.3'),
    maxTokens: parseInt(flags.maxTokens || '8192', 10),
  });

  const codeAnalyzer = new CodeAnalyzer(engine);
  const dataReasoner = new DataReasoner(engine);
  const mathSolver = new MathSolver(engine);
  const researcher = new ResearchSynthesizer(engine);
  const explainer = new Explainer(engine);

  try {
    let result;

    switch (command) {
      case 'analyze': {
        if (!input) { console.error('Error: --input required for analyze'); process.exit(1); }
        const isDir = existsSync(resolve(input)) && !input.includes('\n');
        if (isDir) {
          result = await codeAnalyzer.analyzeDirectory(resolve(input), {
            focus: flags.focus || 'all',
          });
        } else {
          result = await codeAnalyzer.analyze(input, {
            focus: flags.focus || 'all',
            depth: flags.depth || 'thorough',
            language: flags.language,
          });
        }
        break;
      }

      case 'solve': {
        if (!input) { console.error('Error: --input required for solve'); process.exit(1); }
        if (flags.equation) {
          result = await mathSolver.solveEquation(input, flags.variable || 'x');
        } else if (flags.stats) {
          result = await mathSolver.analyzeStats(input.split(',').map(Number));
        } else if (flags.prove) {
          result = await mathSolver.prove(input, flags.method || 'direct');
        } else if (flags.word) {
          result = await mathSolver.wordProblem(input);
        } else {
          result = await mathSolver.solve(input, {
            showSteps: !flags.noSteps,
            verify: !flags.noVerify,
          });
        }
        break;
      }

      case 'research': {
        if (!input) { console.error('Error: --input required for research'); process.exit(1); }
        if (flags.brainstorm) {
          result = await researcher.brainstorm(input, {
            count: parseInt(flags.count || '10', 10),
            creativity: flags.creativity || 'balanced',
          });
        } else if (flags.evaluate) {
          result = await researcher.evaluateClaim(input, flags.evidence);
        } else if (flags.compare) {
          const options = input.split('|').map(s => s.trim());
          result = await researcher.compareOptions(options, (flags.criteria || '').split(','));
        } else if (flags.report) {
          result = await researcher.generateReport(input);
        } else {
          result = await researcher.research(input, {
            depth: flags.depth || 'thorough',
            perspective: flags.perspective || 'balanced',
          });
        }
        break;
      }

      case 'explain': {
        if (!input) { console.error('Error: --input required for explain'); process.exit(1); }
        if (flags.compare) {
          const [a, b] = input.split('|').map(s => s.trim());
          result = await explainer.compare(a, b);
        } else if (flags.tutorial) {
          result = await explainer.createTutorial(input, {
            skillLevel: flags.level || 'beginner',
          });
        } else {
          result = await explainer.explain(input, {
            level: flags.level || 'intermediate',
            useAnalogies: !flags.noAnalogies,
          });
        }
        break;
      }

      case 'data': {
        if (!input) { console.error('Error: --input required for data'); process.exit(1); }
        if (flags.anomalies) {
          result = await dataReasoner.detectAnomalies(input);
        } else if (flags.csv) {
          result = await dataReasoner.parseCSV(input, { question: flags.question });
        } else if (flags.compare) {
          const [a, b] = input.split('|||').map(s => s.trim());
          result = await dataReasoner.compareDatasets(a, b);
        } else if (flags.insights) {
          result = await dataReasoner.generateInsights(input);
        } else {
          result = await dataReasoner.analyzeData(input, { question: flags.question });
        }
        break;
      }

      case 'chain': {
        if (!input) { console.error('Error: --input required for chain'); process.exit(1); }
        const stepNames = (flags.steps || 'code,research,explain').split(',');
        const steps = stepNames.map(s => ({
          mode: s.trim(),
          description: `Analyze with ${s.trim()} mode`,
        }));
        const chainResult = await engine.reasonChain(input, steps);
        console.log(OutputFormatter.formatChain(chainResult));
        process.exit(0);
      }

      case 'interactive': {
        await runInteractive(engine, { codeAnalyzer, dataReasoner, mathSolver, researcher, explainer });
        process.exit(0);
      }

      case 'stats': {
        console.log(JSON.stringify(engine.getStats(), null, 2));
        process.exit(0);
      }

      default:
        console.error(`Unknown command: ${command}`);
        usage();
        process.exit(1);
    }

    console.log(OutputFormatter.format(result, outputFormat));

  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    if (process.env.DEBUG) console.error(error.stack);
    process.exit(1);
  }
}

async function runInteractive(engine, modes) {
  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '\n🤖 mimo> ',
  });

  console.log(BANNER);
  console.log('Interactive mode — type your question or command:');
  console.log('  /analyze <code>  /solve <math>  /research <topic>  /explain <concept>');
  console.log('  /data <info>     /mode <name>   /stats             /clear             /quit\n');

  let currentMode = 'general';
  rl.prompt();

  rl.on('line', async (line) => {
    const input = line.trim();
    if (!input) { rl.prompt(); return; }

    if (input === '/quit' || input === '/exit') {
      console.log('Goodbye!');
      rl.close();
      return;
    }

    if (input === '/clear') {
      engine.clearContext();
      console.log('Context cleared.');
      rl.prompt();
      return;
    }

    if (input === '/stats') {
      console.log(JSON.stringify(engine.getStats(), null, 2));
      rl.prompt();
      return;
    }

    if (input.startsWith('/mode ')) {
      currentMode = input.slice(6).trim();
      console.log(`Mode set to: ${currentMode}`);
      rl.prompt();
      return;
    }

    try {
      let result;
      const text = input.startsWith('/') ? input.replace(/^\/\w+\s*/, '') : input;
      const command = input.startsWith('/') ? input.match(/^\/(\w+)/)?.[1] : null;

      switch (command) {
        case 'analyze': result = await modes.codeAnalyzer.analyze(text); break;
        case 'solve': result = await modes.mathSolver.solve(text); break;
        case 'research': result = await modes.researcher.research(text); break;
        case 'explain': result = await modes.explainer.explain(text); break;
        case 'data': result = await modes.dataReasoner.analyzeData(text); break;
        default: result = await engine.reason(text, { mode: currentMode, contextId: 'interactive' });
      }

      console.log(OutputFormatter.format(result, 'structured'));
    } catch (e) {
      console.error(`Error: ${e.message}`);
    }

    rl.prompt();
  });
}

main().catch(err => {
  console.error(`Fatal: ${err.message}`);
  process.exit(1);
});
