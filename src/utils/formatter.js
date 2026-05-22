export class OutputFormatter {
  static format(result, style = 'structured') {
    switch (style) {
      case 'json': return JSON.stringify(result, null, 2);
      case 'plain': return result.content;
      case 'markdown': return this._toMarkdown(result);
      case 'structured': return this._toStructured(result);
      default: return result.content;
    }
  }

  static _toMarkdown(result) {
    let output = '';
    if (result.mode) output += `## Mode: ${result.mode}\n\n`;
    output += result.content;
    if (result.usage) {
      output += `\n\n---\n*Tokens: ${result.usage.totalTokens} | Time: ${result.elapsed || '?'}ms*`;
    }
    return output;
  }

  static _toStructured(result) {
    let output = '';
    output += `┌─ MiMo Reasoning Engine ─────────────────────────\n`;
    if (result.mode) output += `│ Mode: ${result.mode}\n`;
    if (result.elapsed) output += `│ Time: ${result.elapsed}ms\n`;
    if (result.usage) output += `│ Tokens: ${result.usage.totalTokens}\n`;
    output += `├─────────────────────────────────────────────────\n`;
    output += result.content.split('\n').map(l => `│ ${l}`).join('\n') + '\n';
    output += `└─────────────────────────────────────────────────`;
    return output;
  }

  static formatChain(chainResult) {
    let output = `┌─ Chain Reasoning (${chainResult.totalSteps} steps) ──────────────\n\n`;

    for (const step of chainResult.chain) {
      output += `  ── Step ${step.step}: ${step.description} [${step.mode}] ──\n`;
      output += step.content.split('\n').map(l => `    ${l}`).join('\n') + '\n\n';
    }

    output += `├── Final Output ──────────────────────────────────\n`;
    output += chainResult.finalOutput.split('\n').map(l => `│ ${l}`).join('\n') + '\n';
    output += `└─ Total tokens: ${chainResult.totalTokens} ───────────────────`;
    return output;
  }
}

export default OutputFormatter;
