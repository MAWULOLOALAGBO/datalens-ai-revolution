import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  DollarSign,
  Package,
  Calendar,
  Users,
  ShoppingCart,
  Cpu,
  Activity,
} from 'lucide-react';

export default function InsightCard({ insight }) {
  const getIcon = () => {
    switch (insight.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-amber-400" />;
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'trend-up':
        return <TrendingUp className="w-5 h-5 text-blue-400" />;
      case 'trend-down':
        return <TrendingDown className="w-5 h-5 text-red-400" />;
      case 'monetary':
        return <DollarSign className="w-5 h-5 text-green-400" />;
      case 'stock':
        return <Package className="w-5 h-5 text-blue-400" />;
      case 'temporal':
        return <Calendar className="w-5 h-5 text-purple-400" />;
      case 'hr':
        return <Users className="w-5 h-5 text-amber-400" />;
      case 'sales':
        return <ShoppingCart className="w-5 h-5 text-green-400" />;
      case 'tech':
        return <Cpu className="w-5 h-5 text-cyan-400" />;
      case 'metric':
        return <Activity className="w-5 h-5 text-indigo-400" />;
      default:
        return <Info className="w-5 h-5 text-purple-400" />;
    }
  };

  const getBgColor = () => {
    switch (insight.priority) {
      case 'urgent':
        return 'bg-gradient-to-r from-red-600/20 to-red-600/5 border-red-500/30';
      case 'high':
        return 'bg-gradient-to-r from-amber-600/20 to-amber-600/5 border-amber-500/30';
      case 'medium':
        return 'bg-gradient-to-r from-blue-600/20 to-blue-600/5 border-blue-500/30';
      default:
        return 'bg-gradient-to-r from-purple-600/20 to-purple-600/5 border-purple-500/30';
    }
  };

  return (
    <div
      className={`${getBgColor()} border rounded-xl p-5 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className="p-3 bg-white/10 rounded-xl">{getIcon()}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-primary">{insight.title}</h4>
              {insight.priority === 'urgent' && (
                <span className="px-2 py-0.5 bg-red-600/30 text-red-300 text-xs rounded-full animate-pulse">
                  Urgent
                </span>
              )}
              {insight.priority === 'high' && (
                <span className="px-2 py-0.5 bg-amber-600/30 text-amber-300 text-xs rounded-full">
                  Important
                </span>
              )}
            </div>
            <p className="text-secondary text-sm mt-1">{insight.description}</p>
          </div>
        </div>
        {insight.value && (
          <div className="flex items-center space-x-2">
            <span className="px-4 py-2 bg-white/10 rounded-xl text-lg font-bold text-primary">
              {insight.value}
            </span>
          </div>
        )}
      </div>

      {insight.action && (
        <div className="mt-4 ml-14">
          <button className="group flex items-center space-x-2 text-sm text-purple-400 hover:text-purple-300 transition">
            <span>{insight.action}</span>
            <span className="group-hover:translate-x-1 transition">→</span>
          </button>
        </div>
      )}

      {insight.details && (
        <div className="mt-3 ml-14 text-xs text-secondary border-t border-white/10 pt-2">
          {insight.details}
        </div>
      )}
    </div>
  );
}
