export class TokenCounter {
  estimate(messages) {
    let chars = 0;
    for (const msg of messages) {
      chars += (msg.content || '').length + 4;
    }
    return {
      input: Math.ceil(chars / 3.5),
      estimatedOutput: Math.ceil(chars / 7),
    };
  }
}

export default TokenCounter;
