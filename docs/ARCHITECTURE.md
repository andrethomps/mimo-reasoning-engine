# MiMo Reasoning Engine — Architecture

## Overview

```
┌─────────────────────────────────────────────────────────┐
│                    CLI Interface                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │              Command Parser                        │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │                               │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │          MiMo Reasoning Engine (Core)              │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │ Context   │ │ Stream   │ │ Cache            │  │  │
│  │  │ Manager   │ │ Handler  │ │ (LRU + TTL)      │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │                               │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │              Reasoning Modes                       │  │
│  │  ┌────────┐ ┌────────┐ ┌──────┐ ┌────────┐ ┌──┐  │  │
│  │  │ Code   │ │ Data   │ │ Math │ │Research│ │Ex│  │  │
│  │  │Analyzer│ │Reasoner│ │Solver│ │  Synth │ │  │  │  │
│  │  └────────┘ └────────┘ └──────┘ └────────┘ └──┘  │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │                               │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │              Plugin System                         │  │
│  │  ┌────────────┐ ┌────────────┐ ┌──────────────┐  │  │
│  │  │ Git        │ │ File       │ │ Custom       │  │  │
│  │  │ Analyzer   │ │ Reader     │ │ Plugins      │  │  │
│  │  └────────────┘ └────────────┘ └──────────────┘  │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │                               │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │              Xiaomi MiMo V2.5-Pro API              │  │
│  │         (OpenAI-compatible endpoint)               │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Components

### Core Engine
- **MiMoReasoningEngine** — Central orchestrator. Routes requests, manages API calls, handles errors.
- **ContextManager** — Multi-session conversation tracking with auto-trimming.
- **StreamHandler** — SSE stream parsing for real-time output.
- **ResponseCache** — LRU cache with TTL for deduplication.

### Reasoning Modes
Each mode provides specialized system prompts and post-processing:
- **CodeAnalyzer** — File/directory analysis, diff review, security scanning
- **DataReasoner** — CSV parsing, anomaly detection, dataset comparison
- **MathSolver** — Step-by-step solving, proofs, statistics
- **ResearchSynthesizer** — Multi-perspective synthesis, claims evaluation
- **Explainer** — Layered explanations, tutorials, concept comparison

### Plugin System
- Hook-based: `beforeReason`, `afterReason`, `onError`
- Auto-discovery from plugin directory
- Built-in plugins: `git-analyzer`, `file-reader`

### Chain Reasoning
Sequential multi-mode processing where each step's output feeds the next step's input, enabling complex multi-perspective analysis workflows.
