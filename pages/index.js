import { useState } from 'react';
import FileUpload from '../components/FileUpload';
import InsightCard from '../components/InsightCard';
import ChartGenerator from '../components/ChartGenerator';
import ChatInterface from '../components/ChatInterface';
import DataFilters from '../components/DataFilters';
import ActionCard from '../components/ActionCard';
import MetricGauge from '../components/MetricGauge';
import KPIGauge from '../components/KPIGauge';
import PredictionsCard from '../components/PredictionsCard';
import ThemeToggle from '../components/ThemeToggle';
import MemoryContext from '../components/MemoryContext';
import ShareLinks from '../components/ShareLinks';
import VoiceReport from '../components/VoiceReport';
import PresentationMode from '../components/PresentationMode';

export default function Home() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});

  const exportAnalysis = () => {
    const dataStr = JSON.stringify(analysis, null, 2);
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const fileName = `analyse-${analysis.fileName}-${Date.now()}.json`;

    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', fileName);
    link.click();
  };

  const filterData = (data, filters) => {
    if (Object.keys(filters).length === 0) return data;

    return data.filter((row) => {
      return Object.entries(filters).every(([col, val]) => {
        if (col.endsWith('_min')) {
          const originalCol = col.replace('_min', '');
          return parseFloat(row[originalCol]) >= parseFloat(val);
        }
        if (col.endsWith('_max')) {
          const originalCol = col.replace('_max', '');
          return parseFloat(row[originalCol]) <= parseFloat(val);
        }
        return String(row[col]) === String(val);
      });
    });
  };

  const generateActions = (data, context) => {
    const actions = [];

    if (!data || data.length === 0) return actions;

    const columns = Object.keys(data[0] || {});

    if (context?.type === 'pharmacie') {
      const stockCol = columns.find((c) =>
        c.toLowerCase().includes('stock_actuel')
      );
      const minCol = columns.find((c) => c.toLowerCase().includes('stock_min'));
      const nameCol = columns.find(
        (c) =>
          c.toLowerCase().includes('designation') ||
          c.toLowerCase().includes('nom')
      );

      if (stockCol && minCol) {
        const lowStock = data.filter(
          (row) => parseFloat(row[stockCol]) < parseFloat(row[minCol])
        );

        if (lowStock.length > 0) {
          actions.push({
            title: `📦 ${lowStock.length} produits à réapprovisionner`,
            description: `Ces produits sont en dessous du seuil minimum.`,
            type: 'warning',
            priority: 'high',
            actions: [
              {
                label: 'Voir la liste',
                onClick: () =>
                  alert(
                    JSON.stringify(
                      lowStock.map((p) => p[nameCol] || 'Produit'),
                      null,
                      2
                    )
                  ),
              },
              {
                label: 'Générer commande',
                primary: true,
                onClick: () =>
                  window.open(
                    'https://www.google.com/search?q=commande+pharmacie',
                    '_blank'
                  ),
              },
            ],
          });
        }

        const ruptures = data.filter((row) => parseFloat(row[stockCol]) === 0);
        if (ruptures.length > 0) {
          actions.push({
            title: `⚠️ ${ruptures.length} produits en rupture`,
            description: `Stock à zéro - action urgente requise.`,
            type: 'danger',
            priority: 'urgent',
            actions: [
              {
                label: 'Voir les produits',
                onClick: () => alert('Liste des ruptures'),
              },
              {
                label: 'Commander urgemment',
                primary: true,
                onClick: () => window.open('https://www.google.com', '_blank'),
              },
            ],
          });
        }
      }
    }

    actions.push({
      title: `📊 Exporter l'analyse complète`,
      description: `Rapport complet avec tous les graphiques et insights.`,
      type: 'download',
      priority: 'normal',
      actions: [
        { label: 'Exporter JSON', primary: true, onClick: exportAnalysis },
        {
          label: 'Exporter PDF',
          onClick: () => alert('Export PDF bientôt disponible'),
        },
      ],
    });

    return actions;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-4 transition-colors">
      <ThemeToggle />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-4">
            DataLens AI
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Analyse automatique et intelligente de tous vos fichiers
          </p>
        </div>

        {/* Mémoire contextuelle */}
        <MemoryContext
          currentAnalysis={analysis}
          onLoadHistory={(oldAnalysis) => setAnalysis(oldAnalysis.data)}
        />

        {/* Upload */}
        <div className="mb-8">
          <FileUpload onUploadComplete={setAnalysis} setLoading={setLoading} />
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block p-4 bg-white/5 rounded-xl">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400 mx-auto mb-4"></div>
              <p className="text-gray-300">Analyse en cours...</p>
              <p className="text-sm text-gray-500 mt-2">
                Détection du contexte et génération des insights
              </p>
            </div>
          </div>
        )}

        {/* Résultats */}
        {analysis && (
          <div className="space-y-8">
            {/* En-tête des résultats */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-2">
                    {analysis.fileName}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm">
                      {analysis.rowCount} lignes
                    </span>
                    <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm">
                      {analysis.businessContext?.name || 'Général'} (
                      {Math.round(
                        (analysis.businessContext?.confidence || 0) * 100
                      )}
                      %)
                    </span>
                    <span className="px-3 py-1 bg-green-600/20 text-green-300 rounded-full text-sm">
                      {Object.keys(analysis.rawData?.[0] || {}).length} colonnes
                    </span>
                  </div>
                </div>
                <button
                  onClick={exportAnalysis}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition transform hover:scale-105"
                >
                  📥 Exporter JSON
                </button>
              </div>
            </div>

            {/* Actions recommandées */}
            {analysis.rawData &&
              generateActions(analysis.rawData, analysis.businessContext)
                .length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white flex items-center">
                    <span className="bg-purple-600/20 text-purple-300 text-xs px-2 py-1 rounded-full mr-2">
                      NOUVEAU
                    </span>
                    Actions recommandées
                  </h3>
                  <div className="grid gap-4">
                    {generateActions(
                      analysis.rawData,
                      analysis.businessContext
                    ).map((action, idx) => (
                      <ActionCard key={idx} {...action} />
                    ))}
                  </div>
                </div>
              )}

            {/* Insights */}
            {analysis.insights?.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white">
                  🔍 Insights
                </h3>
                <div className="grid gap-3">
                  {analysis.insights.map((insight, i) => (
                    <InsightCard key={i} insight={insight} />
                  ))}
                </div>
              </div>
            )}

            {/* Graphiques */}
            {analysis.rawData && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white">
                  📊 Exploration
                </h3>
                <ChartGenerator
                  data={filterData(analysis.rawData, filters)}
                  context={analysis.businessContext}
                />
              </div>
            )}

            {/* Filtres */}
            {analysis.rawData && (
              <DataFilters
                data={analysis.rawData}
                columns={
                  analysis.columns || Object.keys(analysis.rawData[0] || {})
                }
                onFilterChange={setFilters}
              />
            )}

            {/* Chat IA */}
            {analysis.rawData && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white">
                  💬 Assistant IA
                </h3>
                <ChatInterface
                  data={analysis.rawData}
                  context={analysis.businessContext}
                  fileName={analysis.fileName}
                />
              </div>
            )}

            {/* Partage et rapport vocal */}
            {analysis.rawData && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ShareLinks analysis={analysis} />
                <VoiceReport analysis={analysis} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
