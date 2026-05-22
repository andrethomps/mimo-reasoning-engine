export class StreamHandler {
  async process(response) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let content = '';
    let usage = null;
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;
          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta;
            if (delta?.content) content += delta.content;
            if (parsed.usage) usage = parsed.usage;
          } catch {}
        }
      }
    } finally {
      reader.releaseLock();
    }

    return {
      stream: true,
      content,
      usage: usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    };
  }
}
