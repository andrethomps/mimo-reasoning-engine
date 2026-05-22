export class ContextManager {
  constructor(maxTokens = 32000) {
    this.maxTokens = maxTokens;
    this.contexts = new Map();
  }

  build(input, systemPrompt, contextId = null) {
    const messages = [{ role: 'system', content: systemPrompt }];

    if (contextId && this.contexts.has(contextId)) {
      const history = this.contexts.get(contextId);
      for (const entry of history) {
        messages.push({ role: 'user', content: entry.input });
        messages.push({ role: 'assistant', content: entry.output });
      }
    }

    messages.push({ role: 'user', content: input });
    return this._trimToFit(messages);
  }

  add(input, output, contextId = null) {
    if (!contextId) return;
    if (!this.contexts.has(contextId)) {
      this.contexts.set(contextId, []);
    }
    const history = this.contexts.get(contextId);
    history.push({ input, output, timestamp: Date.now() });

    while (history.length > 20) history.shift();
  }

  clear(contextId = null) {
    if (contextId) {
      this.contexts.delete(contextId);
    } else {
      this.contexts.clear();
    }
  }

  size() {
    let total = 0;
    for (const history of this.contexts.values()) {
      total += history.length;
    }
    return total;
  }

  _trimToFit(messages) {
    let totalChars = 0;
    const charLimit = this.maxTokens * 3;

    for (let i = messages.length - 1; i >= 0; i--) {
      totalChars += messages[i].content.length;
      if (totalChars > charLimit && i > 1) {
        return [messages[0], ...messages.slice(i + 1)];
      }
    }
    return messages;
  }
}
