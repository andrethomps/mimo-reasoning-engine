export class ResearchSynthesizer {
  constructor(engine) {
    this.engine = engine;
  }

  async research(topic, options = {}) {
    const { depth = 'thorough', perspective = 'balanced', sources = 'general' } = options;

    return this.engine.reason(
      `Research and synthesize information about: ${topic}

Depth: ${depth}
Perspective: ${perspective}

Provide:
1. Executive Summary (3-5 sentences)
2. Background and Context
3. Key Findings (with evidence)
4. Multiple Perspectives / Debates
5. Gaps in Current Knowledge
6. Practical Implications
7. Future Directions
8. Confidence Assessment (high/medium/low for each finding)`,
      { mode: 'research' }
    );
  }

  async compareOptions(options_list, criteria = []) {
    const optionsStr = options_list.map((o, i) => `${i + 1}. ${o}`).join('\n');
    const criteriaStr = criteria.length
      ? `\nEvaluation criteria: ${criteria.join(', ')}`
      : '';

    return this.engine.reason(
      `Compare these options:\n${optionsStr}${criteriaStr}\n\nProvide:
1. Comparison matrix
2. Pros and cons for each
3. Trade-off analysis
4. Recommendation with justification
5. Conditions where each option is best`,
      { mode: 'research' }
    );
  }

  async evaluateClaim(claim, evidence = '') {
    return this.engine.reason(
      `Evaluate this claim: "${claim}"

${evidence ? `Available evidence:\n${evidence}` : 'No specific evidence provided — use your knowledge.'}

Assessment:
1. Claim decomposition (sub-claims)
2. Evidence for each sub-claim
3. Evidence against
4. Logical validity check
5. Overall verdict: SUPPORTED / PARTIALLY_SUPPORTED / UNSUPPORTED / INCONCLUSIVE
6. Confidence level and reasoning`,
      { mode: 'research' }
    );
  }

  async generateReport(topic, sections = []) {
    const defaultSections = [
      'Introduction', 'Methodology', 'Findings',
      'Analysis', 'Recommendations', 'Conclusion'
    ];
    const reportSections = sections.length ? sections : defaultSections;

    return this.engine.reason(
      `Generate a comprehensive report on: ${topic}

Structure it with these sections: ${reportSections.join(', ')}

Requirements:
- Professional tone
- Evidence-based claims
- Clear section headers
- Actionable recommendations
- Executive summary at the top`,
      { mode: 'research' }
    );
  }

  async brainstorm(topic, options = {}) {
    const { count = 10, creativity = 'balanced', constraints = [] } = options;
    const constraintStr = constraints.length
      ? `\nConstraints:\n${constraints.map(c => `- ${c}`).join('\n')}`
      : '';

    return this.engine.reason(
      `Brainstorm ${count} ideas about: ${topic}

Creativity level: ${creativity}${constraintStr}

For each idea:
1. The idea (1-2 sentences)
2. Why it could work
3. Key risk
4. Rough effort estimate (low/medium/high)
5. Novelty score (1-5)

Sort by impact potential.`,
      { mode: 'research' }
    );
  }
}

export default ResearchSynthesizer;
