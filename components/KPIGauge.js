import {
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export default function KPIGauge({
  value,
  target,
  label,
  format = 'number',
  description,
  trend,
  status,
}) {
  const roundValue = (val) => {
    if (typeof val !== 'number') return val;
    return Math.round(val * 100) / 100;
  };

  const formatValue = (val) => {
    switch (format) {
      case 'currency':
        return `${roundValue(val).toLocaleString('fr-FR')} €`;
      case 'percent':
        return `${roundValue(val)}%`;
      case 'number':
        return roundValue(val).toLocaleString('fr-FR');
      default:
        return val;
    }
  };

  const getStatusColor = () => {
    if (status) {
      switch (status) {
        case 'success':
          return 'text-green-400';
        case 'warning':
          return 'text-amber-400';
        case 'danger':
          return 'text-red-400';
        default:
          return 'text-blue-400';
      }
    }

    const ratio = value / target;
    if (ratio >= 1) return 'text-green-400';
    if (ratio >= 0.8) return 'text-amber-400';
    return 'text-red-400';
  };

  const getTrendIcon = () => {
    if (!trend) return null;

    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-amber-400" />;
      default:
        return null;
    }
  };

  const percentage = target ? Math.min(100, (value / target) * 100) : 0;
  const gap = target ? (((value - target) / target) * 100).toFixed(1) : 0;

  return (
    <div className="bg-white/5 rounded-xl p-5 border border-white/10 hover:scale-[1.02] transition-all duration-300">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-secondary text-sm">{label}</span>
          {getTrendIcon()}
        </div>
        {description && (
          <span className="text-xs text-secondary bg-white/5 px-2 py-1 rounded-full">
            {description}
          </span>
        )}
      </div>

      {/* Valeur principale */}
      <div className="flex items-end justify-between mb-4">
        <span className={`text-3xl font-bold ${getStatusColor()}`}>
          {formatValue(value)}
        </span>
        <span className="text-secondary text-sm">/ {formatValue(target)}</span>
      </div>

      {/* Barre de progression */}
      <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full transition-all duration-500 ${
            percentage >= 100
              ? 'bg-green-600'
              : percentage >= 80
              ? 'bg-amber-500'
              : 'bg-red-600'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Écart et statut */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-secondary">Objectif:</span>
          <span className="text-primary font-medium">
            {formatValue(target)}
          </span>
        </div>
        <div
          className={`flex items-center space-x-1 ${
            gap >= 0 ? 'text-green-400' : 'text-red-400'
          }`}
        >
          <span>
            {gap >= 0 ? '+' : ''}
            {gap}%
          </span>
          {gap >= 0 ? '📈' : '📉'}
        </div>
      </div>

      {/* Mini tableau de comparaison */}
      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-center text-xs">
        <div>
          <div className="text-secondary">Actuel</div>
          <div className="text-primary font-semibold">{formatValue(value)}</div>
        </div>
        <div>
          <div className="text-secondary">Objectif</div>
          <div className="text-primary font-semibold">
            {formatValue(target)}
          </div>
        </div>
      </div>
    </div>
  );
}
