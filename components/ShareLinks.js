import { useState } from 'react';
import {
  Share2,
  Link,
  Copy,
  Check,
  Lock,
  Clock,
  Users,
  Globe,
} from 'lucide-react';

export default function ShareLinks({ analysis }) {
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [expiry, setExpiry] = useState('24h');
  const [permission, setPermission] = useState('read');

  const generateLink = () => {
    // Simuler la génération d'un lien unique
    const id = Math.random().toString(36).substring(2, 15);
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/shared/${id}?expiry=${expiry}&perm=${permission}`;
    setShareLink(link);
    return link;
  };

  const copyToClipboard = async () => {
    const link = shareLink || generateLink();
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erreur copie:', err);
    }
  };

  const getPermissionIcon = () => {
    switch (permission) {
      case 'read':
        return <Globe className="w-4 h-4 text-green-400" />;
      case 'comment':
        return <Users className="w-4 h-4 text-blue-400" />;
      case 'edit':
        return <Lock className="w-4 h-4 text-amber-400" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  if (!analysis) return null;

  return (
    <div className="glass-card overflow-hidden">
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5"
        onClick={() => setShowShare(!showShare)}
      >
        <div className="flex items-center space-x-2">
          <Share2 className="w-5 h-5 text-blue-400" />
          <span className="text-primary font-medium">
            Partager cette analyse
          </span>
          <span className="bg-blue-600/20 text-blue-300 text-xs px-2 py-1 rounded-full">
            NOUVEAU
          </span>
        </div>
        <Link className="w-4 h-4 text-secondary" />
      </div>

      {showShare && (
        <div className="p-4 border-t border-white/10 space-y-4">
          {/* Niveaux de permission */}
          <div>
            <label className="text-sm text-secondary block mb-2">
              Qui peut voir ?
            </label>
            <div className="flex gap-2">
              {[
                {
                  value: 'read',
                  label: 'Lecture seule',
                  icon: <Globe className="w-4 h-4" />,
                },
                {
                  value: 'comment',
                  label: 'Commentaire',
                  icon: <Users className="w-4 h-4" />,
                },
                {
                  value: 'edit',
                  label: 'Édition',
                  icon: <Lock className="w-4 h-4" />,
                },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setPermission(option.value)}
                  className={`flex-1 flex items-center justify-center space-x-2 p-2 rounded-lg text-sm transition ${
                    permission === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-secondary hover:bg-white/20'
                  }`}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Durée de validité */}
          <div>
            <label className="text-sm text-secondary block mb-2">
              Lien valable
            </label>
            <div className="flex gap-2">
              {[
                { value: '1h', label: '1 heure' },
                { value: '24h', label: '24h' },
                { value: '7d', label: '7 jours' },
                { value: 'never', label: 'Jamais' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setExpiry(option.value)}
                  className={`flex-1 p-2 rounded-lg text-sm transition ${
                    expiry === option.value
                      ? 'bg-purple-600 text-white'
                      : 'bg-white/10 text-secondary hover:bg-white/20'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lien généré */}
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {getPermissionIcon()}
                <span className="text-xs text-secondary">
                  {permission === 'read'
                    ? 'Lecture seule'
                    : permission === 'comment'
                    ? 'Commentaires autorisés'
                    : 'Édition autorisée'}
                </span>
                <Clock className="w-3 h-3 text-secondary ml-2" />
                <span className="text-xs text-secondary">
                  {expiry === '1h'
                    ? 'Expire dans 1h'
                    : expiry === '24h'
                    ? 'Expire dans 24h'
                    : expiry === '7d'
                    ? 'Expire dans 7j'
                    : "N'expire jamais"}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={shareLink || 'Cliquez pour générer un lien'}
                readOnly
                className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-primary"
              />
              <button
                onClick={copyToClipboard}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                title="Copier le lien"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Stats de partage */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-white/5 p-2 rounded">
              <p className="text-secondary">Vues</p>
              <p className="text-primary font-semibold">0</p>
            </div>
            <div className="bg-white/5 p-2 rounded">
              <p className="text-secondary">Téléchargements</p>
              <p className="text-primary font-semibold">0</p>
            </div>
            <div className="bg-white/5 p-2 rounded">
              <p className="text-secondary">Commentaires</p>
              <p className="text-primary font-semibold">0</p>
            </div>
          </div>

          <p className="text-xs text-secondary flex items-center">
            <Lock className="w-3 h-3 mr-1" />
            Les liens expirés sont automatiquement révoqués
          </p>
        </div>
      )}
    </div>
  );
}
