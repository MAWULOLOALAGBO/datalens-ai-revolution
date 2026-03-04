import {
  AlertCircle,
  TrendingDown,
  TrendingUp,
  CheckCircle,
  Clock,
  DollarSign,
  Package,
  Users,
  Calendar,
  Activity,
  Thermometer,
  Scale,
  Gauge,
  Heart,
  Zap,
  Droplet,
} from 'lucide-react';

export default function MetricGauge({
  current,
  min,
  max,
  target,
  label,
  unit = '',
  metricType = 'generic',
  showDetails = true,
  warningThreshold = 20,
  criticalThreshold = 10,
}) {
  // Arrondi sécurisé
  const roundToOneDecimal = (value) => Math.round(value * 10) / 10;

  const safeCurrent = current || 0;
  const safeMin = min || 0;
  const safeMax = max || safeCurrent * 2 || 100;
  const safeTarget = target || safeMin + (safeMax - safeMin) * 0.7;

  const percentage = Math.min(
    100,
    ((safeCurrent - safeMin) / (safeMax - safeMin)) * 100
  );
  const targetPercentage = ((safeTarget - safeMin) / (safeMax - safeMin)) * 100;

  const getStatus = () => {
    if (['stock', 'sales', 'revenue', 'quantity'].includes(metricType)) {
      if (safeCurrent === 0) return 'critical';
      if (safeCurrent < safeTarget * (criticalThreshold / 100))
        return 'critical';
      if (safeCurrent < safeTarget * (warningThreshold / 100)) return 'warning';
      if (safeCurrent > safeTarget * 1.5) return 'excess';
      return 'normal';
    }

    if (['delay', 'defect', 'consumption', 'waste'].includes(metricType)) {
      if (safeCurrent > safeTarget * 1.5) return 'critical';
      if (safeCurrent > safeTarget) return 'warning';
      if (safeCurrent < safeTarget * 0.5) return 'excellent';
      return 'normal';
    }

    if (
      ['temperature', 'pressure', 'rate', 'percentage'].includes(metricType)
    ) {
      const lowerBound = safeTarget * 0.9;
      const upperBound = safeTarget * 1.1;
      if (safeCurrent < lowerBound || safeCurrent > upperBound)
        return 'warning';
      if (safeCurrent < lowerBound * 0.8 || safeCurrent > upperBound * 1.2)
        return 'critical';
      return 'normal';
    }

    if (safeCurrent === 0) return 'critical';
    if (safeCurrent < safeTarget * 0.3) return 'critical';
    if (safeCurrent < safeTarget * 0.6) return 'warning';
    if (safeCurrent > safeTarget * 1.3) return 'excess';
    return 'normal';
  };

  const status = getStatus();

  const getMetricIcon = () => {
    const icons = {
      stock: Package,
      price: DollarSign,
      temperature: Thermometer,
      pressure: Gauge,
      weight: Scale,
      hr: Users,
      sales: TrendingUp,
      activity: Activity,
      health: Heart,
      energy: Zap,
      water: Droplet,
    };
    const IconComponent = icons[metricType] || Activity;
    return <IconComponent className="w-5 h-5" />;
  };

  const getUnitSymbol = () => {
    const symbols = {
      stock: '📦',
      price: '💰',
      temperature: '°C',
      pressure: 'bar',
      weight: 'kg',
      hr: '👥',
      sales: '€',
      percentage: '%',
      currency: '€',
    };
    return symbols[metricType] || unit;
  };

  const config = {
    critical: {
      bg: 'bg-red-600',
      text: 'text-red-400',
      border: 'border-red-500/30',
      icon: <AlertCircle className="w-5 h-5 text-red-400" />,
      message: '🔴 CRITIQUE',
      advice: 'Action immédiate requise',
    },
    warning: {
      bg: 'bg-amber-500',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
      icon: <TrendingDown className="w-5 h-5 text-amber-400" />,
      message: '🟠 ATTENTION',
      advice: 'Surveillance recommandée',
    },
    normal: {
      bg: 'bg-green-600',
      text: 'text-green-400',
      border: 'border-green-500/30',
      icon: <TrendingUp className="w-5 h-5 text-green-400" />,
      message: '✅ NORMAL',
      advice: 'Dans les objectifs',
    },
    excess: {
      bg: 'bg-blue-600',
      text: 'text-blue-400',
      border: 'border-blue-500/30',
      icon: <TrendingUp className="w-5 h-5 text-blue-400" />,
      message: '📈 EXCÉDENT',
      advice: 'Au-dessus des prévisions',
    },
    excellent: {
      bg: 'bg-purple-600',
      text: 'text-purple-400',
      border: 'border-purple-500/30',
      icon: <CheckCircle className="w-5 h-5 text-purple-400" />,
      message: '⭐ EXCELLENT',
      advice: 'Performance optimale',
    },
  };

  const statusConfig = config[status] || config.normal;
  const gapPercentage =
    safeTarget !== 0
      ? roundToOneDecimal(((safeCurrent - safeTarget) / safeTarget) * 100)
      : 0;

  return (
    <div
      className={`bg-gradient-to-br ${statusConfig.border} bg-white/5 rounded-xl p-5 border hover:scale-[1.02] transition-all duration-300`}
    >
      {/* En-tête */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${statusConfig.bg}/20`}>
            {getMetricIcon()}
          </div>
          <span className="text-primary font-medium">{label}</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className={`text-lg font-bold ${statusConfig.text}`}>
            {roundToOneDecimal(safeCurrent)} {getUnitSymbol()}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs ${statusConfig.bg}/20 ${statusConfig.text} font-medium`}
          >
            {statusConfig.message}
          </span>
        </div>
      </div>

      {/* Barre de progression */}
      <div className="relative h-4 bg-gray-700 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${statusConfig.bg} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
        {targetPercentage > 0 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/80 shadow-lg"
            style={{ left: `${targetPercentage}%` }}
          />
        )}
      </div>

      {/* Légende */}
      <div className="flex items-center justify-between text-xs mt-2">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-0.5 bg-white/80" />
            <span className="text-secondary">
              Min: {roundToOneDecimal(safeMin)}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-0.5 bg-purple-400" />
            <span className="text-secondary">
              Cible: {roundToOneDecimal(safeTarget)}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-0.5 bg-white/80" />
            <span className="text-secondary">
              Max: {roundToOneDecimal(safeMax)}
            </span>
          </div>
        </div>
        <span className={`font-medium ${statusConfig.text}`}>
          {statusConfig.advice}
        </span>
      </div>

      {/* Détails */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div>
              <div className="text-secondary">Actuel</div>
              <div className="text-primary font-semibold">
                {roundToOneDecimal(safeCurrent)}
              </div>
            </div>
            <div>
              <div className="text-secondary">Minimum</div>
              <div className="text-primary font-semibold">
                {roundToOneDecimal(safeMin)}
              </div>
            </div>
            <div>
              <div className="text-secondary">Objectif</div>
              <div className="text-primary font-semibold">
                {roundToOneDecimal(safeTarget)}
              </div>
            </div>
            <div>
              <div className="text-secondary">Maximum</div>
              <div className="text-primary font-semibold">
                {roundToOneDecimal(safeMax)}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-secondary">
              Écart par rapport à l'objectif:
            </span>
            <span
              className={gapPercentage >= 0 ? 'text-green-400' : 'text-red-400'}
            >
              {gapPercentage >= 0 ? '+' : ''}
              {gapPercentage}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
