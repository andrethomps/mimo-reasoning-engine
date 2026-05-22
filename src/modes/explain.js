export class Explainer {
  constructor(engine) {
    this.engine = engine;
  }

  async explain(topic, options = {}) {
    const { level = 'intermediate', format = 'layered', useAnalogies = true } = options;

    return this.engine.reason(
      `Explain: ${topic}

Audience level: ${level}
Format: ${format === 'layered' ? 'Start simple, progressively add depth' : format}
${useAnalogies ? 'Use analogies and real-world examples to clarify.' : 'Be direct and technical.'}

Structure:
1. One-sentence explanation (ELI5)
2. Core concept (2-3 paragraphs)
3. Technical details (for those who want depth)
4. Common misconceptions
5. Practical applications`,
      { mode: 'explain' }
    );
  }

  async compare(conceptA, conceptB) {
    return this.engine.reason(
      `Compare and contrast: "${conceptA}" vs "${conceptB}"

Cover:
1. Core definitions
2. Key similarities
3. Key differences
4. When to use which
5. Common confusion between them
6. Examples that highlight the difference`,
      { mode: 'explain' }
    );
  }

  async createTutorial(topic, options = {}) {
    const { skillLevel = 'beginner', includeExercises = true } = options;

    return this.engine.reason(
      `Create a tutorial on: ${topic}

Target: ${skillLevel} level

Structure:
1. Prerequisites
2. What you'll learn
3. Step-by-step instructions (numbered)
4. Code examples (if applicable)
5. Common mistakes to avoid
${includeExercises ? '6. Practice exercises with solutions' : ''}
7. Next steps / further reading`,
      { mode: 'explain' }
    );
  }
}

export default Explainer;
