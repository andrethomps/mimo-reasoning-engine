import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CodeAnalyzer } from '../src/modes/code-analyzer.js';
import { DataReasoner } from '../src/modes/data-reasoner.js';
import { MathSolver } from '../src/modes/math-solver.js';
import { ResearchSynthesizer } from '../src/modes/research.js';
import { Explainer } from '../src/modes/explain.js';
import { MiMoReasoningEngine } from '../src/core/engine.js';

describe('Modes', () => {
  const engine = new MiMoReasoningEngine();

  it('CodeAnalyzer should initialize', () => {
    const analyzer = new CodeAnalyzer(engine);
    assert.ok(analyzer);
    assert.equal(typeof analyzer.analyze, 'function');
    assert.equal(typeof analyzer.analyzeDirectory, 'function');
    assert.equal(typeof analyzer.reviewDiff, 'function');
  });

  it('DataReasoner should initialize', () => {
    const reasoner = new DataReasoner(engine);
    assert.ok(reasoner);
    assert.equal(typeof reasoner.analyzeData, 'function');
    assert.equal(typeof reasoner.parseCSV, 'function');
    assert.equal(typeof reasoner.detectAnomalies, 'function');
  });

  it('MathSolver should initialize', () => {
    const solver = new MathSolver(engine);
    assert.ok(solver);
    assert.equal(typeof solver.solve, 'function');
    assert.equal(typeof solver.solveEquation, 'function');
    assert.equal(typeof solver.prove, 'function');
  });

  it('ResearchSynthesizer should initialize', () => {
    const researcher = new ResearchSynthesizer(engine);
    assert.ok(researcher);
    assert.equal(typeof researcher.research, 'function');
    assert.equal(typeof researcher.evaluateClaim, 'function');
    assert.equal(typeof researcher.brainstorm, 'function');
  });

  it('Explainer should initialize', () => {
    const explainer = new Explainer(engine);
    assert.ok(explainer);
    assert.equal(typeof explainer.explain, 'function');
    assert.equal(typeof explainer.compare, 'function');
    assert.equal(typeof explainer.createTutorial, 'function');
  });
});
