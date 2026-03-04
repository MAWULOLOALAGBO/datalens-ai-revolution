// Système de mémoire qui apprend des interactions
class LearningMemory {
  constructor() {
    this.memory = {
      predictions: [],
      userFeedback: [],
      errors: [],
      patterns: {},
      improvements: [],
    };

    // Ne charger que côté client
    if (typeof window !== 'undefined') {
      this.load();
    }
  }

  load() {
    // Vérifier qu'on est côté client
    if (typeof window === 'undefined') return;

    try {
      const saved = localStorage.getItem('datalens-learning');
      if (saved) {
        this.memory = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Erreur chargement mémoire', e);
    }
  }

  save() {
    // Vérifier qu'on est côté client
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem('datalens-learning', JSON.stringify(this.memory));
    } catch (e) {
      console.error('Erreur sauvegarde mémoire', e);
    }
  }

  recordPrediction(column, predictedValue, actualValue, context) {
    const accuracy = Math.abs(
      1 - Math.abs(predictedValue - actualValue) / actualValue
    );

    this.memory.predictions.push({
      column,
      predictedValue,
      actualValue,
      accuracy,
      context,
      timestamp: Date.now(),
      error: predictedValue - actualValue,
    });

    if (accuracy < 0.8) {
      this.memory.errors.push({
        type: 'prediction',
        column,
      });
    }

    this.save();
  }

  recordFeedback(question, response, rating, comment) {
    this.memory.userFeedback.push({
      question,
      response,
      rating,
      comment,
      timestamp: Date.now(),
    });

    if (rating < 3) {
      this.detectPatterns(question);
    }

    this.save();
  }

  detectPatterns(input) {
    const words = input.toLowerCase().split(' ');
    words.forEach((word) => {
      if (word.length > 3) {
        this.memory.patterns[word] = (this.memory.patterns[word] || 0) + 1;
      }
    });
  }

  getRecommendations() {
    const recommendations = [];

    const errorColumns = {};
    this.memory.errors.forEach((err) => {
      if (err.type === 'prediction') {
        errorColumns[err.column] = (errorColumns[err.column] || 0) + 1;
      }
    });

    Object.entries(errorColumns).forEach(([col, count]) => {
      if (count > 5) {
        recommendations.push({
          type: 'model',
          message: `Les prédictions sur "${col}" sont souvent inexactes. Voulez-vous affiner le modèle ?`,
          action: 'refine',
        });
      }
    });

    const topPatterns = Object.entries(this.memory.patterns)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    if (topPatterns.length > 0) {
      recommendations.push({
        type: 'pattern',
        message: `Sujets fréquents détectés : ${topPatterns
          .map((p) => p[0])
          .join(', ')}`,
        action: 'focus',
      });
    }

    return recommendations;
  }

  improvePrediction(column, baseValue) {
    const pastErrors = this.memory.predictions
      .filter((p) => p.column === column)
      .slice(-10);

    if (pastErrors.length < 3) return baseValue;

    const avgError =
      pastErrors.reduce((acc, p) => acc + p.error, 0) / pastErrors.length;

    return baseValue - avgError * 0.5;
  }
}

// Singleton exporté
export const learningMemory = new LearningMemory();
