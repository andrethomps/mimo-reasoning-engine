# 🧠 MiMo Reasoning Engine

> **Advanced multi-mode reasoning toolkit powered by Xiaomi MiMo V2.5-Pro**
> Code analysis • Data reasoning • Math solving • Research synthesis • Chain-of-thought architecture

[![Node.js](https://img.shields.io/badge/Node.js-≥18-green.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Why MiMo Reasoning Engine?

Most AI tools are thin wrappers that send a prompt and print the response. **MiMo Reasoning Engine is different** — it's a structured reasoning framework that leverages MiMo V2.5-Pro's exceptional chain-of-thought capabilities across multiple specialized domains.

**MiMo V2.5-Pro excels at reasoning.** This engine exploits that strength by:
- Providing domain-specific system prompts optimized for each reasoning mode
- Implementing multi-step chain reasoning where each stage informs the next
- Managing conversation context across complex analytical workflows
- Caching semantically similar queries to reduce redundant API calls

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/nasrulniroi/mimo-reasoning-engine.git
cd mimo-reasoning-engine

# Configure your API key
cp .env.example .env
# Edit .env and add your MIMO_API_KEY

# Run directly with Node.js
node src/cli/main.js analyze -i path/to/file.js

# Or install globally
npm link
mimo analyze -i src/app.js
```

---

## Features

### 🔍 Code Analyzer
Deep static analysis powered by MiMo's reasoning — not just pattern matching.

```bash
# Analyze a single file
mimo analyze -i src/app.js

# Focus on security
mimo analyze -i src/auth.js --focus security

# Analyze an entire codebase
mimo analyze -i ./src --focus performance

# Review a diff
mimo analyze -i changes.diff
```

**Capabilities:**
- Bug detection with severity classification
- Security vulnerability scanning (injection, auth, data exposure)
- Performance bottleneck identification
- Code style and maintainability assessment
- Automatic fix suggestions with explanations

---

### 📐 Math Solver
Step-by-step mathematical reasoning with verification.

```bash
# Solve an equation
mimo solve -i "integrate x^2 * ln(x) dx"

# Solve with equation mode
mimo solve -i "2x + 5 = 15" --equation

# Statistical analysis
mimo solve -i "14,18,22,25,30,31,35,42,48,55" --stats

# Mathematical proof
mimo solve -i "sqrt(2) is irrational" --prove

# Word problem
mimo solve -i "A train travels north at 60mph..." --word
```

**Capabilities:**
- Algebra, calculus, statistics, discrete math
- Step-by-step solutions with theorem citations
- Answer verification through substitution
- Optimization problems with constraints
- Formal mathematical proofs

---

### 📊 Data Reasoner
Intelligent data analysis that goes beyond statistics.

```bash
# Analyze a dataset
mimo data -i dataset.json

# Parse and analyze CSV
mimo data -i data.csv --csv --question "what are the outliers?"

# Detect anomalies
mimo data -i metrics.json --anomalies

# Compare two datasets
mimo data -i "dataset_A ||| dataset_B" --compare

# Generate actionable insights
mimo data -i dashboard_metrics.json --insights
```

**Capabilities:**
- Automatic data structure detection
- Statistical analysis with practical interpretation
- Anomaly detection with root cause analysis
- Dataset comparison and trend analysis
- Actionable insight generation

---

### 📚 Research Synthesizer
Multi-perspective research with evidence evaluation.

```bash
# Deep research on a topic
mimo research -i "WebAssembly adoption trends 2025"

# Compare options
mimo research -i "React|Vue|Svelte" --compare --criteria "performance,ecosystem,learning-curve"

# Evaluate a claim
mimo research -i "AI will replace programmers by 2030" --evaluate

# Generate a report
mimo research -i "State of Rust in production systems" --report

# Brainstorm ideas
mimo research -i "improving developer productivity" --brainstorm --count 15
```

**Capabilities:**
- Structured research with evidence assessment
- Multi-option comparison matrices
- Claim evaluation with verdict and confidence
- Report generation with professional formatting
- Creative brainstorming with feasibility scoring

---

### 💡 Explainer
Layered explanations adapted to any audience level.

```bash
# Explain at a specific level
mimo explain -i "dependency injection" --level beginner

# Compare two concepts
mimo explain -i "REST | GraphQL" --compare

# Generate a tutorial
mimo explain -i "Docker containerization" --tutorial --level intermediate
```

**Capabilities:**
- Progressive complexity (ELI5 → Expert)
- Real-world analogies and examples
- Common misconception identification
- Structured tutorial generation
- Concept comparison with use-case guidance

---

### 🔗 Chain Reasoning
Multi-step analysis where each mode builds on the previous.

```bash
# Analyze code, then research best practices, then explain improvements
mimo chain -i src/api/routes.js --steps code,research,explain

# Research a topic, analyze the data, generate insights
momo chain -i "crypto market trends" --steps research,data,explain
```

**Chain flow:**
```
Input → [Mode 1: Analyze] → Output 1
Output 1 → [Mode 2: Research] → Output 2
Output 2 → [Mode 3: Explain] → Final Output
```

---

### 🔄 Interactive REPL

```bash
mimo interactive
```

```
🤖 mimo> /analyze function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }
🤖 mimo> /solve prove that e is irrational
🤖 mimo> /research quantum error correction approaches
🤖 mimo> /mode code
🤖 mimo> review this function for memory leaks...
🤖 mimo> /stats
🤖 mimo> /quit
```

---

## Programmatic API

Use MiMo Reasoning Engine as a library in your Node.js projects:

```js
import {
  MiMoReasoningEngine,
  CodeAnalyzer,
  MathSolver,
  ResearchSynthesizer,
  OutputFormatter
} from './src/index.js';

// Initialize
const engine = new MiMoReasoningEngine({
  temperature: 0.3,
  maxTokens: 8192,
});

// Code analysis
const analyzer = new CodeAnalyzer(engine);
const codeResult = await analyzer.analyze('src/app.js', {
  focus: 'security',
  depth: 'thorough',
});
console.log(OutputFormatter.format(codeResult, 'json'));

// Chain reasoning
const chainResult = await engine.reasonChain('Design a rate limiter', [
  { mode: 'code', description: 'Implementation design' },
  { mode: 'research', description: 'Best practices review' },
  { mode: 'explain', description: 'Documentation generation' },
]);
console.log(OutputFormatter.formatChain(chainResult));

// Custom reasoning with MiMo
const result = await engine.reason(
  'Explain the CAP theorem with real-world trade-offs',
  { mode: 'research', contextId: 'my-session' }
);
```

---

## Architecture

```
src/
├── index.js                    # Public API exports
├── config.js                   # Configuration management
├── core/
│   ├── engine.js               # Central reasoning engine
│   ├── context.js              # Multi-session context manager
│   └── streaming.js            # SSE stream processing
├── modes/
│   ├── code-analyzer.js        # Code analysis mode
│   ├── data-reasoner.js        # Data analysis mode
│   ├── math-solver.js          # Math problem solving
│   ├── research.js             # Research synthesis
│   └── explain.js              # Concept explanation
├── plugins/
│   ├── plugin-loader.js        # Plugin system with hooks
│   ├── git-analyzer.js         # Git repository analysis
│   └── file-reader.js          # File reading and preprocessing
├── utils/
│   ├── logger.js               # Structured logging
│   ├── tokens.js               # Token estimation
│   ├── cache.js                # LRU response cache with TTL
│   └── formatter.js            # Output formatting (JSON/MD/structured)
└── cli/
    └── main.js                 # CLI entry point
```

---

## Configuration

All configuration via environment variables or `.env` file:

| Variable | Default | Description |
|----------|---------|-------------|
| `MIMO_API_KEY` | — | **Required.** Your MiMo API key |
| `MIMO_BASE_URL` | `https://token-plan-sgp.xiaomimimo.com/v1` | API endpoint |
| `MIMO_MODEL` | `v2.5-pro` | Model identifier |
| `MIMO_MAX_TOKENS` | `8192` | Max output tokens |
| `MIMO_TEMPERATURE` | `0.3` | Sampling temperature |
| `MIMO_TIMEOUT` | `120000` | Request timeout (ms) |
| `CACHE_ENABLED` | `true` | Enable response cache |
| `CACHE_TTL` | `3600` | Cache TTL in seconds |
| `ENABLE_STREAMING` | `true` | Enable streaming responses |
| `LOG_LEVEL` | `info` | Logging level |

---

## Plugin System

Extend the engine with custom plugins:

```js
// my-plugin.js
export default {
  description: 'My custom plugin',

  init(engine) {
    // Called when plugin is loaded
    engine.myCustomMethod = async (input) => {
      return engine.reason(input, { mode: 'general' });
    };
  },

  beforeReason(data) {
    // Transform input before reasoning
    return data;
  },

  afterReason(result) {
    // Transform output after reasoning
    return result;
  },

  onError(error) {
    // Handle errors
    console.error('Plugin error handler:', error);
  },
};
```

---

## Why MiMo V2.5-Pro?

This engine is built specifically to leverage MiMo V2.5-Pro's strengths:

1. **Superior chain-of-thought reasoning** — MiMo excels at multi-step logical reasoning, making it ideal for code analysis, mathematical proofs, and research synthesis.

2. **Structured output reliability** — MiMo V2.5-Pro consistently produces well-structured responses, critical for automated parsing and formatting.

3. **Cost-efficient reasoning** — Compared to other frontier models, MiMo delivers comparable reasoning quality at significantly lower cost, making iterative analysis workflows economically viable.

4. **Long-context coherence** — MiMo maintains reasoning coherence across long contexts, essential for analyzing large codebases and multi-step chains.

5. **OpenAI-compatible API** — Drop-in compatible with existing tooling and workflows.

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

**Built with MiMo V2.5-Pro** — Xiaomi's advanced reasoning model.
