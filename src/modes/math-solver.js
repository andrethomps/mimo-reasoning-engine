export class MathSolver {
  constructor(engine) {
    this.engine = engine;
  }

  async solve(problem, options = {}) {
    const { showSteps = true, verify = true, format = 'detailed' } = options;

    const prompt = `Solve this mathematical problem:

${problem}

${showSteps ? 'Show every step of your work. For each step, state the rule or theorem applied.' : 'Provide the direct solution.'}
${verify ? 'Verify your answer by checking it satisfies the original problem.' : ''}
${format === 'detailed' ? 'Explain the intuition behind the approach.' : ''}

Format:
1. Problem understanding
2. Approach selection and justification
3. Step-by-step solution
4. Verification
5. Final answer (boxed)`;

    return this.engine.reason(prompt, { mode: 'math' });
  }

  async solveEquation(equation, variable = 'x') {
    return this.engine.reason(
      `Solve for ${variable}:

${equation}

Steps:
1. Isolate the variable
2. Simplify both sides
3. Check for extraneous solutions
4. Verify by substitution
5. State all solutions clearly`,
      { mode: 'math' }
    );
  }

  async optimize(expression, constraints = [], objective = 'minimize') {
    const constraintStr = constraints.length
      ? `\nSubject to constraints:\n${constraints.map((c, i) => `  ${i + 1}. ${c}`).join('\n')}`
      : '';

    return this.engine.reason(
      `${objective} this expression:\n${expression}${constraintStr}\n\nUse appropriate optimization technique. Show the method, iterations, and optimal point.`,
      { mode: 'math' }
    );
  }

  async analyzeStats(data) {
    const dataStr = Array.isArray(data) ? data.join(', ') : data;

    return this.engine.reason(
      `Perform statistical analysis on this data:\n\n${dataStr}\n\nCalculate and explain:\n1. Measures of central tendency (mean, median, mode)\n2. Measures of spread (variance, std dev, IQR)\n3. Distribution shape\n4. Outlier detection\n5. Confidence interval\n6. Practical interpretation`,
      { mode: 'math' }
    );
  }

  async prove(statement, method = 'direct') {
    return this.engine.reason(
      `Prove the following statement using ${method} proof:

"${statement}"

Structure:
1. State what is given
2. State what must be shown
3. Proof steps (each justified)
4. Conclusion (Q.E.D.)`,
      { mode: 'math' }
    );
  }

  async wordProblem(problem) {
    return this.engine.reason(
      `Solve this word problem:

${problem}

Steps:
1. Extract the mathematical relationships
2. Define variables
3. Set up equations
4. Solve
5. Interpret the answer in context
6. Check reasonableness`,
      { mode: 'math' }
    );
  }
}

export default MathSolver;
