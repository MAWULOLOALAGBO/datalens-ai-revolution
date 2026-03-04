import {
  AlertCircle,
  TrendingUp,
  ShoppingCart,
  Download,
  Share2,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Package,
  DollarSign,
  Users,
  FileText,
  Link,
} from 'lucide-react';

export default function ActionCard({
  title,
  description,
  actions,
  type = 'info',
  priority = 'normal',
  icon: CustomIcon,
  expiresIn,
  stats,
}) {
  const getIcon = () => {
    if (CustomIcon) return <CustomIcon className="w-6 h-6" />;

    switch (type) {
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-amber-400" />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-400" />;
      case 'danger':
        return <AlertCircle className="w-6 h-6 text-red-400" />;
      case 'shopping':
        return <ShoppingCart className="w-6 h-6 text-blue-400" />;
      case 'download':
        return <Download className="w-6 h-6 text-purple-400" />;
      case 'share':
        return <Share2 className="w-6 h-6 text-cyan-400" />;
      case 'view':
        return <Eye className="w-6 h-6 text-indigo-400" />;
      case 'edit':
        return <Edit className="w-6 h-6 text-amber-400" />;
      case 'delete':
        return <Trash2 className="w-6 h-6 text-red-400" />;
      case 'stock':
        return <Package className="w-6 h-6 text-blue-400" />;
      case 'price':
        return <DollarSign className="w-6 h-6 text-green-400" />;
      case 'hr':
        return <Users className="w-6 h-6 text-amber-400" />;
      case 'report':
        return <FileText className="w-6 h-6 text-purple-400" />;
      case 'link':
        return <Link className="w-6 h-6 text-cyan-400" />;
      default:
        return <TrendingUp className="w-6 h-6 text-purple-400" />;
    }
  };

  const getBgColor = () => {
    switch (priority) {
      case 'urgent':
        return 'bg-gradient-to-br from-red-600/20 to-red-600/5 border-red-500/30';
      case 'high':
        return 'bg-gradient-to-br from-amber-600/20 to-amber-600/5 border-amber-500/30';
      case 'normal':
        return 'bg-gradient-to-br from-purple-600/20 to-blue-600/5 border-purple-500/30';
      default:
        return 'bg-gradient-to-br from-gray-600/20 to-gray-600/5 border-gray-500/30';
    }
  };

  return (
    <div
      className={`${getBgColor()} border rounded-xl p-5 backdrop-blur-sm hover:scale-[1.01] transition-all duration-300`}
    >
      <div className="flex items-start space-x-4">
        {/* Icône */}
        <div
          className={`p-3 rounded-xl ${
            priority === 'urgent'
              ? 'bg-red-600/20'
              : priority === 'high'
              ? 'bg-amber-600/20'
              : 'bg-purple-600/20'
          }`}
        >
          {getIcon()}
        </div>

        {/* Contenu */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-primary">{title}</h4>
                {priority === 'urgent' && (
                  <span className="px-2 py-0.5 bg-red-600/30 text-red-300 text-xs rounded-full animate-pulse">
                    Urgent
                  </span>
                )}
                {priority === 'high' && (
                  <span className="px-2 py-0.5 bg-amber-600/30 text-amber-300 text-xs rounded-full">
                    Prioritaire
                  </span>
                )}
                {expiresIn && (
                  <span className="flex items-center space-x-1 px-2 py-0.5 bg-gray-600/30 text-gray-300 text-xs rounded-full">
                    <Clock className="w-3 h-3" />
                    <span>Expire dans {expiresIn}</span>
                  </span>
                )}
              </div>
              <p className="text-secondary text-sm mt-1">{description}</p>
            </div>

            {/* Stats si présentes */}
            {stats && (
              <div className="flex items-center space-x-3">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-right">
                    <div className="text-xs text-secondary">{stat.label}</div>
                    <div className="text-sm font-semibold text-primary">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Boutons d'action */}
          {actions && actions.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {actions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={action.onClick}
                  className={`group flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition transform hover:scale-105 ${
                    action.primary
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-lg'
                      : 'bg-white/10 text-secondary hover:bg-white/20 hover:text-primary'
                  }`}
                >
                  {action.icon && <action.icon className="w-4 h-4" />}
                  <span>{action.label}</span>
                  {action.primary && (
                    <span className="group-hover:translate-x-1 transition">
                      →
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Participants si présents */}
          {actions && actions.length > 0 && actions[0].participants && (
            <div className="flex items-center space-x-2 mt-3">
              <div className="flex -space-x-2">
                {actions[0].participants.map((p, idx) => (
                  <div
                    key={idx}
                    className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 border-2 border-gray-900 flex items-center justify-center text-xs text-white"
                    title={p.name}
                  >
                    {p.initials}
                  </div>
                ))}
              </div>
              <span className="text-xs text-secondary">
                {actions[0].participants.length} participant(s)
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
