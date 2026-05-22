import { createHash } from 'crypto';
import config from '../config.js';
import { ContextManager } from './context.js';
import { StreamHandler } from './streaming.js';
import { Logger } from '../utils/logger.js';
import { TokenCounter } from '../utils/tokens.js';
import { ResponseCache } from '../utils/cache.js';

const logger = new Logger('engine');
const cache = new ResponseCache();

export class MiMoReasoningEngine {
  constructor(options = {}) {
    this.config = { ...config.api, ...options };
    this.context = new ContextManager(options.maxContext || 32000);
    this.streamHandler = new StreamHandler();
    this.tokenCounter = new TokenCounter();
    this.requestCount = 0;
    this.totalTokens = 0;
  }

  async reason(input, options = {}) {
    const {
      mode = 'general',
      systemPrompt = null,
      temperature = this.config.temperature,
      maxTokens = this.config.maxTokens,
      stream = config.output.streaming,
      useCache = config.cache.enabled,
      contextId = null,
    } = options;

    const cacheKey = useCache ? this._cacheKey(input, mode, temperature) : null;
    if (cacheKey) {
      const cached = cache.get(cacheKey);
      if (cached) {
        logger.info('Cache hit', { key: cacheKey });
        return { ...cached, cached: true };
      }
    }

    const system = systemPrompt || this._getSystemPrompt(mode);
    const messages = this.context.build(input, system, contextId);

    const tokenEstimate = this.tokenCounter.estimate(messages);
    logger.info('Reasoning request', {
      mode,
      inputTokens: tokenEstimate.input,
      maxOutput: maxTokens,
      requestNum: ++this.requestCount,
    });

    const startTime = Date.now();

    try {
      const response = await this._callAPI(messages, {
        temperature,
        maxTokens,
        stream,
      });

      const elapsed = Date.now() - startTime;
      const result = this._parseResponse(response, mode, elapsed);

      if (cacheKey) cache.set(cacheKey, result);
      this.context.add(input, result.content, contextId);
      this.totalTokens += result.usage.totalTokens;

      return result;
    } catch (error) {
      logger.error('Reasoning failed', { error: error.message, mode });
      throw new MiMoEngineError(`Reasoning failed: ${error.message}`, error.code);
    }
  }

  async reasonChain(input, steps, options = {}) {
    const results = [];
    let currentInput = input;

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      logger.info(`Chain step ${i + 1}/${steps.length}`, { mode: step.mode });

      const result = await this.reason(currentInput, {
        ...options,
        ...step,
        contextId: options.contextId || 'chain',
      });

      results.push({
        step: i + 1,
        mode: step.mode,
        description: step.description || `Step ${i + 1}`,
        ...result,
      });

      currentInput = result.content;
    }

    return {
      chain: results,
      finalOutput: results[results.length - 1].content,
      totalSteps: steps.length,
      totalTokens: results.reduce((sum, r) => sum + (r.usage?.totalTokens || 0), 0),
    };
  }

  async _callAPI(messages, options) {
    const body = {
      model: this.config.model,
      messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens,
      stream: options.stream,
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.key}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'unknown');
        throw new Error(`API ${response.status}: ${errorBody}`);
      }

      if (options.stream) {
        return await this.streamHandler.process(response);
      }

      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  _parseResponse(response, mode, elapsed) {
    if (response.stream) {
      return {
        content: response.content,
        mode,
        usage: response.usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        elapsed,
        streamed: true,
      };
    }

    const choice = response.choices?.[0];
    if (!choice) throw new MiMoEngineError('Empty response from MiMo API');

    return {
      content: choice.message?.content || '',
      mode,
      usage: response.usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      finishReason: choice.finish_reason,
      elapsed,
      streamed: false,
    };
  }

  _getSystemPrompt(mode) {
    const prompts = {
      general: `You are MiMo Reasoning Engine, a highly capable analytical AI built on Xiaomi MiMo V2.5-Pro. Think step by step. Provide precise, actionable analysis.`,
      code: `You are MiMo Code Analyzer, powered by Xiaomi MiMo V2.5-Pro — a world-class code reasoning system. Analyze code for correctness, performance, security, and style. Provide specific fixes with explanations. Think through edge cases systematically.`,
      data: `You are MiMo Data Reasoner, powered by Xiaomi MiMo V2.5-Pro — an advanced data analysis engine. Parse datasets, identify patterns, detect anomalies, and provide statistical insights. Structure your reasoning clearly.`,
      math: `You are MiMo Math Solver, powered by Xiaomi MiMo V2.5-Pro — a mathematical reasoning engine. Show your work step by step. Verify each step before proceeding. Handle algebra, calculus, statistics, and discrete math.`,
      research: `You are MiMo Research Synthesizer, powered by Xiaomi MiMo V2.5-Pro. Synthesize information from multiple perspectives. Evaluate evidence quality. Identify gaps and contradictions. Cite reasoning.`,
      explain: `You are MiMo Explainer, powered by Xiaomi MiMo V2.5-Pro. Break down complex concepts into clear, layered explanations. Start simple, add depth. Use analogies and examples.`,
    };
    return prompts[mode] || prompts.general;
  }

  _cacheKey(input, mode, temperature) {
    const hash = createHash('sha256')
      .update(`${mode}:${temperature}:${input}`)
      .digest('hex')
      .slice(0, 16);
    return `mimo:${hash}`;
  }

  getStats() {
    return {
      requestCount: this.requestCount,
      totalTokens: this.totalTokens,
      contextSize: this.context.size(),
      cacheStats: cache.stats(),
    };
  }

  clearContext(contextId) {
    this.context.clear(contextId);
  }
}

export class MiMoEngineError extends Error {
  constructor(message, code = 'ENGINE_ERROR') {
    super(message);
    this.name = 'MiMoEngineError';
    this.code = code;
  }
}

export default MiMoReasoningEngine;
