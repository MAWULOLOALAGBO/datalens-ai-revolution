import { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  AlertCircle,
  DollarSign,
  Package,
  Users,
  ShoppingCart,
} from 'lucide-react';
import { learningMemory } from '../lib/ai/learningMemory';
import FeedbackButton from './FeedbackButton';

export default function PredictionsCard({ data, column, context }) {
  const [showDetails, setShowDetails] = useState(false);
  const [predictionValues, setPredictionValues] = useState([]);

  if (!data || data.length < 5) return null;

  // Calculs sécurisés
  const values = data
    .map((row) => parseFloat(row[column]))
    .filter((v) => !isNaN(v) && v !== null);

  if (values.length < 5) return null;

  // Régression linéaire robuste
  const indices = values.map((_, i) => i);
  const n = values.length;

  const sumX = indices.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = indices.reduce((acc, _, i) => acc + i * values[i], 0);
  const sumXX = indices.reduce((acc, _, i) => acc + i * i, 0);

  const denom = n * sumXX - sumX * sumX;
  const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
  const intercept = (sumY - slope * sumX) / n;

  // Prédictions
  const predictions = [];
  for (let i = 1; i <= 5; i++) {
    const basePred = slope * (n - 1 + i) + intercept;
    const improvedPred = learningMemory?.improvePrediction
      ? learningMemory.improvePrediction(column, basePred)
      : basePred;
    predictions.push({
      period: `P${i}`,
      value: Math.max(0, Math.round(improvedPred * 10) / 10),
    });
  }

  // Tendances
  const lastValue = values[values.length - 1] || 0;
  const firstValue = values[0] || 0;
  const trendPercent =
    firstValue !== 0
      ? (((lastValue - firstValue) / Math.abs(firstValue)) * 100).toFixed(1)
      : '0';
  const realTrend =
    slope > 0.05 ? 'haussière' : slope < -0.05 ? 'baissière' : 'stable';
  const trendIcon = slope > 0.05 ? '📈' : slope < -0.05 ? '📉' : '➡️';

  return (
    <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-xl p-5 border border-purple-500/30">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-purple-400" />
          <h4 className="text-primary font-semibold">{column}</h4>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs ${
            realTrend === 'haussière'
              ? 'bg-green-600/20 text-green-300'
              : realTrend === 'baissière'
              ? 'bg-red-600/20 text-red-300'
              : 'bg-gray-600/20 text-gray-300'
          }`}
        >
          {trendIcon} {realTrend}
        </span>
      </div>

      {/* Prédictions */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {predictions.map((pred, idx) => (
          <div key={idx} className="text-center">
            <div className="text-xs text-secondary mb-1">{pred.period}</div>
            <div
              className={`text-lg font-bold ${
                pred.value < 10 ? 'text-red-400' : 'text-blue-400'
              }`}
            >
              {pred.value}
            </div>
          </div>
        ))}
      </div>

      {/* Feedback */}
      <div className="flex items-center justify-between text-xs">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-purple-400 hover:text-purple-300 transition flex items-center"
        >
          {showDetails ? '▼' : '▶'} Détails
        </button>
        <FeedbackButton
          question={`Prédiction ${column}`}
          response={JSON.stringify(predictions)}
        />
      </div>

      {/* Détails */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-white/10 text-sm text-secondary space-y-1">
          <p>
            • Tendance : {realTrend} (pente: {slope.toFixed(2)})
          </p>
          <p>
            • Évolution : {lastValue > firstValue ? '+' : '-'}
            {Math.abs(parseFloat(trendPercent))}%
          </p>
          <p>• Dernière valeur : {lastValue}</p>
          <p>
            • Moyenne : {(values.reduce((a, b) => a + b, 0) / n).toFixed(1)}
          </p>
        </div>
      )}
    </div>
  );
}
