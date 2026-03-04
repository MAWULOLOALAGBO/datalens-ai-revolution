import { useState, useEffect } from 'react';
import { History, Clock, ArrowRight, RefreshCw } from 'lucide-react';

export default function MemoryContext({ currentAnalysis, onLoadHistory }) {
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Charger l'historique depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem('datalens-history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Erreur chargement historique', e);
      }
    }
  }, []);

  // Sauvegarder l'analyse courante dans l'historique
  useEffect(() => {
    if (currentAnalysis) {
      const newHistory = [
        {
          id: Date.now(),
          fileName: currentAnalysis.fileName,
          date: new Date().toLocaleString(),
          rowCount: currentAnalysis.rowCount,
          context: currentAnalysis.businessContext?.name || 'Général',
          insights: currentAnalysis.insights?.length || 0,
          data: currentAnalysis,
        },
        ...history,
      ].slice(0, 20);

      setHistory(newHistory);
      localStorage.setItem('datalens-history', JSON.stringify(newHistory));
    }
  }, [currentAnalysis]);

  const compareWithPrevious = () => {
    if (history.length < 2) return null;

    const current = history[0];
    const previous = history[1];

    if (current.fileName !== previous.fileName) return null;

    const rowDiff = current.rowCount - previous.rowCount;
    const insightDiff = current.insights - previous.insights;

    return (
      <div className="bg-blue-600/20 border border-blue-500/30 rounded-lg p-4 mb-4">
        <h4 className="text-white font-semibold flex items-center mb-2">
          <RefreshCw className="w-4 h-4 mr-2 text-blue-400" />
          Évolution par rapport à la dernière analyse
        </h4>
        <p className="text-sm text-gray-300">
          {rowDiff > 0 ? '📈 +' : '📉 '}
          {Math.abs(rowDiff)} lignes
        </p>
        <p className="text-sm text-gray-300">
          {insightDiff > 0 ? '💡 +' : '💡 '}
          {Math.abs(insightDiff)} insights
        </p>
      </div>
    );
  };

  return (
    <div className="glass-card overflow-hidden mb-6">
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5"
        onClick={() => setShowHistory(!showHistory)}
      >
        <div className="flex items-center space-x-2">
          <History className="w-5 h-5 text-purple-400" />
          <span className="text-primary font-medium">Mémoire contextuelle</span>
          <span className="bg-purple-600/20 text-purple-300 text-xs px-2 py-1 rounded-full">
            {history.length}
          </span>
        </div>
        <Clock className="w-4 h-4 text-secondary" />
      </div>

      {showHistory && (
        <div className="p-4 border-t border-white/10">
          {compareWithPrevious()}

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {history.map((item, idx) => (
              <div
                key={item.id}
                className={`p-3 rounded-lg cursor-pointer transition ${
                  idx === 0
                    ? 'bg-purple-600/20'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
                onClick={() => onLoadHistory(item)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary text-sm font-medium">
                      {item.fileName}
                    </p>
                    <p className="text-xs text-secondary">{item.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-purple-300">{item.context}</p>
                    <p className="text-xs text-secondary">
                      {item.rowCount} lignes
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
