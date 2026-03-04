import { useState, useEffect } from 'react';
import { Mic, Play, Pause, Download, Volume2, AlertCircle } from 'lucide-react';

export default function VoiceReport({ analysis }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audio] = useState(typeof Audio !== 'undefined' ? new Audio() : null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    return () => {
      if (audio) {
        audio.pause();
        audio.src = '';
      }
    };
  }, [audio]);

  const generateScript = () => {
    if (!analysis) return '';

    const context = analysis.businessContext?.name || 'Général';
    const fileName = analysis.fileName;
    const rowCount = analysis.rowCount;
    const insights = analysis.insights || [];

    let script = `Bonjour ! Voici votre rapport DataLens AI pour le fichier "${fileName}". `;
    script += `Ce fichier contient ${rowCount} lignes de données dans un contexte ${context}. `;

    if (insights.length > 0) {
      script += `Voici les points clés : `;
      insights.slice(0, 3).forEach((insight, i) => {
        script += `${insight.title} : ${insight.description}. `;
      });
    }

    // Ajouter des recommandations
    const actions = generateVoiceActions(analysis);
    if (actions.length > 0) {
      script += `Recommandations : ${actions.join('. ')}. `;
    }

    return script;
  };

  const generateVoiceActions = (analysis) => {
    const actions = [];
    const data = analysis.rawData || [];
    const columns = Object.keys(data[0] || {});

    if (analysis.businessContext?.type === 'pharmacie') {
      const stockCol = columns.find((c) =>
        c.toLowerCase().includes('stock_actuel')
      );
      if (stockCol) {
        const ruptures = data.filter(
          (row) => parseFloat(row[stockCol]) === 0
        ).length;
        if (ruptures > 0) {
          actions.push(
            `${ruptures} produits en rupture nécessitent une commande urgente`
          );
        }
      }
    }

    return actions;
  };

  const generateSpeech = async () => {
    setIsGenerating(true);
    const script = generateScript();

    try {
      // Utilisation de l'API Web Speech (gratuite, côté client)
      const utterance = new SpeechSynthesisUtterance(script);
      utterance.lang = 'fr-FR';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Sélectionner une voix française
      const voices = window.speechSynthesis.getVoices();
      const frenchVoice = voices.find((v) => v.lang.includes('fr'));
      if (frenchVoice) utterance.voice = frenchVoice;

      // Créer un blob audio (simulation - en vrai il faudrait un serveur)
      const audioBlob = new Blob([script], { type: 'text/plain' });
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);

      // Stocker l'utterance pour le contrôle
      window.speechSynthesis.cancel();

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    } catch (error) {
      console.error('Erreur synthèse vocale:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      generateSpeech();
    }
  };

  const downloadScript = () => {
    const script = generateScript();
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-${analysis.fileName}-${Date.now()}.txt`;
    a.click();
  };

  if (!analysis) return null;

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Mic className="w-5 h-5 text-purple-400" />
          <h3 className="text-primary font-semibold">Rapport vocal</h3>
          <span className="bg-purple-600/20 text-purple-300 text-xs px-2 py-1 rounded-full">
            BETA
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={togglePlay}
            disabled={isGenerating}
            className="p-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition disabled:opacity-50"
            title={isPlaying ? 'Pause' : 'Écouter'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={downloadScript}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-secondary hover:text-primary transition"
            title="Télécharger le script"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isPlaying && (
        <div className="flex items-center space-x-2 text-sm text-green-400 mb-3">
          <Volume2 className="w-4 h-4 animate-pulse" />
          <span>Lecture en cours...</span>
        </div>
      )}

      <div className="bg-white/5 rounded-lg p-4 text-sm text-secondary">
        <p className="mb-2">📋 Aperçu du rapport :</p>
        <p className="text-primary">{generateScript().substring(0, 200)}...</p>
      </div>

      <div className="mt-3 text-xs text-secondary flex items-center">
        <AlertCircle className="w-3 h-3 mr-1" />
        Synthèse vocale intégrée au navigateur (gratuite)
      </div>
    </div>
  );
}
