import { MiMoReasoningEngine } from '../src/core/engine.js';
import { CodeAnalyzer } from '../src/modes/code-analyzer.js';
import { MathSolver } from '../src/modes/math-solver.js';
import { ResearchSynthesizer } from '../src/modes/research.js';
import { OutputFormatter } from '../src/utils/formatter.js';

async function demo() {
  console.log('=== MiMo Reasoning Engine Demo ===\n');

  const engine = new MiMoReasoningEngine();

  // Demo 1: Math solving
  console.log('📐 Math Solver Demo\n');
  const math = new MathSolver(engine);
  try {
    const result = await math.solve('Find the derivative of f(x) = x^3 * ln(x)');
    console.log(OutputFormatter.format(result, 'structured'));
  } catch (e) {
    console.log(`(API key not configured — this is expected in demo mode)\n`);
  }

  // Demo 2: Code analysis
  console.log('\n🔍 Code Analyzer Demo\n');
  const codeAnalyzer = new CodeAnalyzer(engine);
  const sampleCode = `
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
`;
  try {
    const result = await codeAnalyzer.analyze(sampleCode, { language: 'JavaScript' });
    console.log(OutputFormatter.format(result, 'structured'));
  } catch (e) {
    console.log(`(API key not configured — this is expected in demo mode)\n`);
  }

  // Demo 3: Research
  console.log('\n📚 Research Demo\n');
  const researcher = new ResearchSynthesizer(engine);
  try {
    const result = await researcher.research('State of WebAssembly in 2025');
    console.log(OutputFormatter.format(result, 'structured'));
  } catch (e) {
    console.log(`(API key not configured — this is expected in demo mode)\n`);
  }

  // Show stats
  console.log('\n📊 Engine Stats:', JSON.stringify(engine.getStats(), null, 2));
}

demo().catch(console.error);
