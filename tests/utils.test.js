import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TokenCounter } from '../src/utils/tokens.js';
import { ResponseCache } from '../src/utils/cache.js';
import { OutputFormatter } from '../src/utils/formatter.js';

describe('TokenCounter', () => {
  it('should estimate tokens', () => {
    const counter = new TokenCounter();
    const result = counter.estimate([
      { role: 'user', content: 'Hello world' },
      { role: 'assistant', content: 'Hi there' },
    ]);
    assert.ok(result.input > 0);
    assert.ok(result.estimatedOutput > 0);
  });
});

describe('ResponseCache', () => {
  it('should store and retrieve', () => {
    const cache = new ResponseCache();
    cache.set('test-key', { content: 'test' });
    const result = cache.get('test-key');
    assert.deepEqual(result, { content: 'test' });
  });

  it('should track stats', () => {
    const cache = new ResponseCache();
    cache.get('missing');
    cache.set('k', { v: 1 });
    cache.get('k');
    const stats = cache.stats();
    assert.equal(stats.misses, 1);
    assert.equal(stats.hits, 1);
  });
});

describe('OutputFormatter', () => {
  const mockResult = {
    content: 'Test output',
    mode: 'code',
    usage: { totalTokens: 100 },
    elapsed: 500,
  };

  it('should format as JSON', () => {
    const output = OutputFormatter.format(mockResult, 'json');
    assert.ok(output.includes('"content": "Test output"'));
  });

  it('should format as plain', () => {
    const output = OutputFormatter.format(mockResult, 'plain');
    assert.equal(output, 'Test output');
  });

  it('should format as structured', () => {
    const output = OutputFormatter.format(mockResult, 'structured');
    assert.ok(output.includes('MiMo Reasoning Engine'));
  });

  it('should format chain results', () => {
    const chain = {
      chain: [{ step: 1, mode: 'code', description: 'Test', content: 'Step 1' }],
      finalOutput: 'Final',
      totalSteps: 1,
      totalTokens: 50,
    };
    const output = OutputFormatter.formatChain(chain);
    assert.ok(output.includes('Chain Reasoning'));
  });
});
