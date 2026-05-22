# MiMo Reasoning Engine — API Reference

## Core Engine

### `new MiMoReasoningEngine(options?)`

Create a new reasoning engine instance.

**Options:**
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `key` | string | env | MiMo API key |
| `baseUrl` | string | env | API base URL |
| `model` | string | `v2.5-pro` | Model name |
| `maxTokens` | number | 8192 | Max output tokens |
| `temperature` | number | 0.3 | Sampling temperature |
| `timeout` | number | 120000 | Request timeout (ms) |

### `engine.reason(input, options?)`

Send a reasoning request.

**Options:**
- `mode` — `general`, `code`, `data`, `math`, `research`, `explain`
- `systemPrompt` — Custom system prompt
- `temperature` — Override temperature
- `maxTokens` — Override max tokens
- `stream` — Enable streaming
- `useCache` — Use response cache
- `contextId` — Track conversation context

**Returns:**
```js
{
  content: string,     // Response text
  mode: string,        // Mode used
  usage: object,       // Token usage
  elapsed: number,     // Time in ms
  cached: boolean,     // From cache?
  streamed: boolean,   // Was streamed?
}
```

### `engine.reasonChain(input, steps, options?)`

Multi-step reasoning chain.

```js
const result = await engine.reasonChain('Analyze this API', [
  { mode: 'code', description: 'Code review' },
  { mode: 'research', description: 'Best practices research' },
  { mode: 'explain', description: 'Documentation' },
]);
```

---

## Modes

### CodeAnalyzer

```js
const analyzer = new CodeAnalyzer(engine);
await analyzer.analyze('path/to/file.js');
await analyzer.analyzeDirectory('src/');
await analyzer.reviewDiff(diffString);
await analyzer.explainCode(codeString);
```

### DataReasoner

```js
const data = new DataReasoner(engine);
await data.analyzeData(dataset);
await data.parseCSV(csvString);
await data.detectAnomalies(dataset);
await data.compareDatasets(setA, setB);
await data.generateInsights(metrics);
```

### MathSolver

```js
const math = new MathSolver(engine);
await math.solve('integrate x^2 from 0 to 5');
await math.solveEquation('2x + 5 = 15');
await math.optimize('x^2 + y^2', ['x + y = 10']);
await math.analyzeStats([1, 2, 3, 4, 5]);
await math.prove('sqrt(2) is irrational');
await math.wordProblem('A train travels at...');
```

### ResearchSynthesizer

```js
const research = new ResearchSynthesizer(engine);
await research.research('topic');
await research.compareOptions(['A', 'B', 'C']);
await research.evaluateClaim('claim text');
await research.generateReport('topic');
await research.brainstorm('topic', { count: 10 });
```

### Explainer

```js
const explain = new Explainer(engine);
await explain.explain('quantum computing', { level: 'beginner' });
await explain.compare('REST', 'GraphQL');
await explain.createTutorial('Docker basics');
```

---

## Programmatic Usage

```js
import { MiMoReasoningEngine, CodeAnalyzer, OutputFormatter } from 'mimo-reasoning-engine';

const engine = new MiMoReasoningEngine();
const analyzer = new CodeAnalyzer(engine);

const result = await analyzer.analyze('src/app.js', {
  focus: 'security',
  depth: 'thorough',
});

console.log(OutputFormatter.format(result, 'json'));
```
