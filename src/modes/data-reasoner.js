export class DataReasoner {
  constructor(engine) {
    this.engine = engine;
  }

  async analyzeData(data, options = {}) {
    const { format = 'auto', question = null, depth = 'thorough' } = options;

    let dataStr;
    if (typeof data === 'string') {
      dataStr = data;
    } else if (Array.isArray(data)) {
      dataStr = this._formatArray(data);
    } else {
      dataStr = JSON.stringify(data, null, 2);
    }

    const prompt = question
      ? `Answer this question about the data:\n\nQuestion: ${question}\n\nData:\n${dataStr}`
      : `Analyze this dataset thoroughly:\n\n${dataStr}`;

    return this.engine.reason(
      `${prompt}\n\nProvide:\n1. Data structure overview\n2. Key statistics\n3. Patterns and trends\n4. Anomalies detected\n5. Actionable insights`,
      { mode: 'data' }
    );
  }

  async parseCSV(csvContent, options = {}) {
    const lines = csvContent.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const rowCount = lines.length - 1;
    const sampleRows = lines.slice(1, 6).join('\n');

    const prompt = `Analyze this CSV data:

Headers: ${headers.join(', ')}
Rows: ${rowCount}

Sample:
${sampleRows}

${options.question || 'Provide statistical analysis, data quality assessment, and key insights.'}`;

    return this.engine.reason(prompt, { mode: 'data' });
  }

  async detectAnomalies(data, options = {}) {
    const dataStr = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

    return this.engine.reason(
      `Detect anomalies in this dataset:\n\n${dataStr}\n\nFor each anomaly:\n1. What the anomaly is\n2. Why it's unusual\n3. Potential cause\n4. Recommended action\n5. Severity (critical/warning/info)`,
      { mode: 'data' }
    );
  }

  async compareDatasets(datasetA, datasetB, options = {}) {
    const strA = typeof datasetA === 'string' ? datasetA : JSON.stringify(datasetA, null, 2);
    const strB = typeof datasetB === 'string' ? datasetB : JSON.stringify(datasetB, null, 2);

    return this.engine.reason(
      `Compare these two datasets:

Dataset A:
${strA}

Dataset B:
${strB}

Provide:
1. Structural differences
2. Value differences
3. Trend changes
4. Which dataset is healthier/more reliable
5. Recommendations based on comparison`,
      { mode: 'data' }
    );
  }

  async generateInsights(metrics, options = {}) {
    const metricsStr = typeof metrics === 'string' ? metrics : JSON.stringify(metrics, null, 2);

    return this.engine.reason(
      `Generate actionable insights from these metrics:

${metricsStr}

Focus on:
1. What the numbers mean (not just what they are)
2. Trend direction and velocity
3. Correlations between metrics
4. Predictions based on current trajectory
5. Top 3 actions to take NOW`,
      { mode: 'data' }
    );
  }

  _formatArray(data) {
    if (data.length === 0) return '[empty array]';
    if (typeof data[0] === 'object') {
      return JSON.stringify(data.slice(0, 100), null, 2);
    }
    return data.slice(0, 200).join('\n');
  }
}

export default DataReasoner;
