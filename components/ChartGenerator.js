import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useState } from 'react';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'
];

export default function ChartGenerator({ data, context }) {
  const [activeTab, setActiveTab] = useState('categorical');
  const [expandedChart, setExpandedChart] = useState(null);
  
  if (!data || data.length === 0) return null;

  // Analyse intelligente des colonnes
  const analyzeColumns = () => {
    const columns = Object.keys(data[0] || {});
    
    const result = {
      categorical: [],  // colonnes avec peu de valeurs uniques
      numerical: [],    // vraies métriques
      temporal: [],     // dates
      ids: []          // identifiants à ignorer
    };

    columns.forEach(col => {
      const colLower = col.toLowerCase();
      const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined);
      
      // Ignorer les IDs
      if (colLower.includes('id') || colLower.includes('code') || colLower.includes('ref')) {
        result.ids.push(col);
        return;
      }

      // Détection des dates
      if (values.some(v => !isNaN(Date.parse(v)) && typeof v === 'string')) {
        result.temporal.push(col);
        return;
      }

      // Détection des numériques
      const numericValues = values.map(v => parseFloat(v)).filter(v => !isNaN(v));
      if (numericValues.length > 0) {
        // Si beaucoup de valeurs uniques, c'est une métrique
        const uniqueValues = new Set(numericValues).size;
        if (uniqueValues > 5 && numericValues.length > 5) {
          result.numerical.push(col);
        } else {
          // Sinon c'est une catégorie encodée en nombre
          result.categorical.push(col);
        }
        return;
      }

      // Catégoriel par défaut
      result.categorical.push(col);
    });

    return result;
  };

  const { categorical, numerical } = analyzeColumns();

  // Générer un graphique pour une colonne catégorielle
  const renderCategoricalChart = (col) => {
    const counts = {};
    data.forEach(row => {
      const val = String(row[col] || 'Non spécifié');
      counts[val] = (counts[val] || 0) + 1;
    });

    const categories = Object.keys(counts);
    const nbCategories = categories.length;
    
    // Une seule modalité → afficher juste la valeur
    if (nbCategories === 1) {
      return (
        <div className="h-40 flex items-center justify-center bg-white/5 rounded-lg">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{categories[0]}</div>
            <div className="text-xs text-secondary mt-1">Valeur unique</div>
          </div>
        </div>
      );
    }

    const chartData = categories.map(cat => ({
      name: cat.length > 20 ? cat.substring(0, 18) + '…' : cat,
      value: counts[cat]
    })).sort((a, b) => b.value - a.value);

    // Camembert pour 2-5 catégories
    if (nbCategories <= 5) {
      return (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={60}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 text-xs text-center text-secondary">
            {nbCategories} catégories
          </div>
        </div>
      );
    }

    // Barres pour plus de 5 catégories (top 10)
    const displayData = chartData.slice(0, 10);
    return (
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={displayData} layout="vertical" margin={{ left: 60, right: 10 }}>
            <XAxis type="number" hide />
            <YAxis 
              type="category" 
              dataKey="name" 
              width={50} 
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip />
            <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]}>
              {displayData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-2 text-xs text-center text-secondary">
          Top 10 sur {nbCategories} catégories
        </div>
      </div>
    );
  };

  // Générer un graphique pour une colonne numérique (avec axes visibles)
  const renderNumericalChart = (col) => {
    const values = data.map(row => parseFloat(row[col])).filter(v => !isNaN(v));
    if (values.length === 0) return null;

    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    
    // Si toutes les valeurs sont identiques
    if (min === max) {
      return (
        <div className="h-40 flex items-center justify-center bg-white/5 rounded-lg">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{min}</div>
            <div className="text-xs text-secondary mt-1">Valeur unique</div>
          </div>
        </div>
      );
    }

    // Histogramme avec 8 classes
    const bins = 8;
    const step = (max - min) / bins;
    const counts = Array(bins).fill(0);
    
    values.forEach(v => {
      const index = Math.min(bins - 1, Math.floor((v - min) / step));
      counts[index]++;
    });

    const chartData = counts.map((count, i) => ({
      range: `${(min + i*step).toFixed(1)}-${(min + (i+1)*step).toFixed(1)}`,
      count,
      minValue: (min + i*step).toFixed(1),
      maxValue: (min + (i+1)*step).toFixed(1)
    }));

    return (
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ left: 30, right: 10, bottom: 20 }}>
            <XAxis 
              dataKey="range" 
              stroke="#9CA3AF"
              tick={{ fontSize: 8, fill: '#9CA3AF' }}
              interval={0}
              angle={-30}
              textAnchor="end"
              height={40}
            />
            <YAxis 
              stroke="#9CA3AF"
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
            />
            <Tooltip 
              formatter={(value) => [value, 'Fréquence']}
              labelFormatter={(label) => `Intervalle: ${label}`}
            />
            <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-2 text-xs text-center text-secondary grid grid-cols-3 gap-2">
          <div>Min: {min.toFixed(1)}</div>
          <div>Moy: {avg.toFixed(1)}</div>
          <div>Max: {max.toFixed(1)}</div>
        </div>
      </div>
    );
  };

  // Collecter tous les graphiques valides
  const categoricalCharts = [];
  const numericalCharts = [];

  categorical.forEach(col => {
    const chart = renderCategoricalChart(col);
    if (chart) {
      categoricalCharts.push({
        column: col,
        component: chart,
        nbValues: new Set(data.map(row => row[col])).size
      });
    }
  });

  numerical.forEach(col => {
    const chart = renderNumericalChart(col);
    if (chart) {
      numericalCharts.push({
        column: col,
        component: chart,
        stats: {
          min: Math.min(...data.map(row => parseFloat(row[col])).filter(v => !isNaN(v))),
          max: Math.max(...data.map(row => parseFloat(row[col])).filter(v => !isNaN(v))),
          avg: data.map(row => parseFloat(row[col])).filter(v => !isNaN(v)).reduce((a,b) => a+b,0) / data.length
        }
      });
    }
  });

  if (categoricalCharts.length === 0 && numericalCharts.length === 0) {
    return (
      <div className="bg-white/5 p-6 rounded-xl text-center">
        <p className="text-secondary">Aucun graphique disponible pour ces données</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Onglets */}
      <div className="flex space-x-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('categorical')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'categorical'
              ? 'bg-purple-600 text-white'
              : 'text-secondary hover:text-primary hover:bg-white/5'
          }`}
        >
          📊 Catégories ({categoricalCharts.length})
        </button>
        <button
          onClick={() => setActiveTab('numerical')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === 'numerical'
              ? 'bg-purple-600 text-white'
              : 'text-secondary hover:text-primary hover:bg-white/5'
          }`}
        >
          📈 Numériques ({numericalCharts.length})
        </button>
      </div>

      {/* Grille de mini-graphiques selon l'onglet actif */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(activeTab === 'categorical' ? categoricalCharts : numericalCharts).slice(0, 9).map((chart, idx) => (
          <div
            key={idx}
            className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer"
            onClick={() => setExpandedChart(expandedChart === `${activeTab}-${idx}` ? null : `${activeTab}-${idx}`)}
          >
            {/* En-tête de la carte */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-primary">{chart.column}</span>
              <span className="text-xs text-secondary bg-white/10 px-2 py-1 rounded-full">
                {activeTab === 'categorical' ? `📊 ${chart.nbValues} cat.` : '📈 distribution'}
              </span>
            </div>

            {/* Mini-graphique */}
            {chart.component}

            {/* Détails expandables */}
            {expandedChart === `${activeTab}-${idx}` && (
              <div className="mt-3 pt-3 border-t border-white/10 text-xs">
                {activeTab === 'categorical' ? (
                  <div className="text-secondary">
                    <span className="block">Colonne catégorielle</span>
                    <span className="text-primary mt-1">{chart.nbValues} valeurs distinctes</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-secondary">Min</div>
                      <div className="text-primary font-medium">{chart.stats.min.toFixed(1)}</div>
                    </div>
                    <div>
                      <div className="text-secondary">Moy</div>
                      <div className="text-primary font-medium">{chart.stats.avg.toFixed(1)}</div>
                    </div>
                    <div>
                      <div className="text-secondary">Max</div>
                      <div className="text-primary font-medium">{chart.stats.max.toFixed(1)}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Indicateur de nombre de graphiques */}
      {(activeTab === 'categorical' ? categoricalCharts.length : numericalCharts.length) > 9 && (
        <div className="text-center text-xs text-secondary bg-white/5 py-2 rounded-lg">
          + {(activeTab === 'categorical' ? categoricalCharts.length : numericalCharts.length) - 9} autres graphiques
        </div>
      )}
    </div>
  );
}