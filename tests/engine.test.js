import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { MiMoReasoningEngine } from '../src/core/engine.js';

describe('MiMoReasoningEngine', () => {
  it('should initialize with default config', () => {
    const engine = new MiMoReasoningEngine();
    assert.ok(engine);
    assert.equal(engine.requestCount, 0);
    assert.equal(engine.totalTokens, 0);
  });

  it('should track stats', () => {
    const engine = new MiMoReasoningEngine();
    const stats = engine.getStats();
    assert.equal(stats.requestCount, 0);
    assert.equal(stats.totalTokens, 0);
    assert.equal(stats.contextSize, 0);
  });

  it('should manage context', () => {
    const engine = new MiMoReasoningEngine();
    engine.clearContext();
    assert.equal(engine.context.size(), 0);
  });

  it('should accept custom options', () => {
    const engine = new MiMoReasoningEngine({ temperature: 0.5, maxTokens: 4096 });
    assert.equal(engine.config.temperature, 0.5);
    assert.equal(engine.config.maxTokens, 4096);
  });
});
