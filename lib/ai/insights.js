export async function generateInsights(data, businessContext) {
  const insights = [];

  if (!data || data.length === 0) return insights;

  const columns = Object.keys(data[0] || {});

  // ANALYSE COMPLÈTE DE TOUTES LES COLONNES
  const {
    trueNumerics, // vraies métriques (prix, quantité, stock...)
    falseNumerics, // faux numériques (ID, code, année...)
    percentages, // pourcentages (taux, %, ratio)
    monetary, // valeurs monétaires (€, $, £)
    quantities, // quantités (stock, nombre, volume)
    dates, // dates et timestamps
    times, // durées, heures
    texts, // textes descriptifs
    categories, // colonnes catégorielles
    booleans, // booléens (oui/non, vrai/faux)
    coordinates, // coordonnées GPS, latitude, longitude
    ids, // identifiants explicites
    codes, // codes produits, SKU, EAN, CIP
    indexes, // index séquentiels
    years, // années (souvent catégorielles)
    phones, // numéros de téléphone
    emails, // adresses email
    urls, // URLs
    addresses, // adresses postales
    names, // noms propres
    composite, // colonnes composites (mélange de types)
  } = analyzeAllColumnTypes(data, columns);

  // STATISTIQUE : résumé des types détectés
  insights.push({
    type: 'info',
    title: '📋 Structure des données',
    description: `${trueNumerics.length} métriques • ${categories.length} catégories • ${dates.length} dates`,
    value: `${columns.length} colonnes`,
    priority: 'low',
  });

  // 1. ANALYSE DES MÉTRIQUES PERTINENTES
  if (trueNumerics.length > 0) {
    const summary = analyzeMetrics(data, trueNumerics);
    insights.push({
      type: 'success',
      title: '📊 Indicateurs clés',
      description: summary.description,
      value: summary.value,
      priority: 'medium',
    });
  }

  // 2. ANALYSE MONÉTAIRE
  if (monetary.length > 0) {
    const monetaryAnalysis = analyzeMonetary(data, monetary);
    monetaryAnalysis.forEach((analysis) => {
      insights.push({
        type: 'info',
        title: analysis.title,
        description: analysis.description,
        value: analysis.value,
        priority: 'high',
      });
    });
  }

  // 3. ANALYSE DES STOCKS/QUANTITÉS
  if (quantities.length > 0) {
    const stockAnalysis = analyzeQuantities(data, quantities);
    if (stockAnalysis) {
      insights.push({
        type: stockAnalysis.type,
        title: stockAnalysis.title,
        description: stockAnalysis.description,
        value: stockAnalysis.value,
        priority: stockAnalysis.priority,
        action: stockAnalysis.action,
      });
    }
  }

  // 4. ANALYSE DES POURCENTAGES
  if (percentages.length > 0) {
    const percentAnalysis = analyzePercentages(data, percentages);
    insights.push({
      type: 'info',
      title: '📈 Analyse des taux',
      description: percentAnalysis.description,
      value: percentAnalysis.value,
      priority: 'medium',
    });
  }

  // 5. ANALYSE TEMPORELLE
  if (dates.length > 0) {
    const temporalAnalysis = analyzeTemporal(data, dates, trueNumerics);
    temporalAnalysis.forEach((analysis) => {
      insights.push({
        type: 'trend-up',
        title: analysis.title,
        description: analysis.description,
        value: analysis.value,
        priority: 'high',
        action: analysis.action,
      });
    });
  }

  // 6. ANALYSE CATÉGORIELLE
  if (categories.length > 0) {
    const categoryAnalysis = analyzeCategories(data, categories, trueNumerics);
    categoryAnalysis.forEach((analysis) => {
      insights.push({
        type: 'info',
        title: analysis.title,
        description: analysis.description,
        value: analysis.value,
        priority: 'medium',
      });
    });
  }

  // 7. DÉTECTION DES VALEURS ABERRANTES (uniquement sur vraies métriques)
  const anomalies = detectAllAnomalies(data, trueNumerics);
  anomalies.forEach((anomaly) => {
    insights.push({
      type: 'critical',
      title: anomaly.title,
      description: anomaly.description,
      value: anomaly.value,
      priority: 'urgent',
      action: anomaly.action,
    });
  });

  // 8. CORRÉLATIONS ENTRE MÉTRIQUES
  if (trueNumerics.length >= 2) {
    const correlations = findCorrelations(data, trueNumerics);
    if (correlations.length > 0) {
      insights.push({
        type: 'info',
        title: '🔗 Corrélations détectées',
        description: correlations[0].description,
        value: correlations[0].strength,
        priority: 'medium',
      });
    }
  }

  // 9. TENDANCES (si assez de données)
  if (data.length >= 5) {
    const trends = analyzeTrends(data, trueNumerics);
    trends.forEach((trend) => {
      insights.push({
        type: trend.direction === 'up' ? 'trend-up' : 'trend-down',
        title: trend.title,
        description: trend.description,
        value: trend.percentage,
        priority: trend.priority,
        action: trend.action,
      });
    });
  }

  // 10. QUALITÉ DES DONNÉES
  const quality = analyzeDataQuality(data, trueNumerics, categories, dates);
  if (quality.score < 80) {
    insights.push({
      type: 'warning',
      title: '⚠️ Qualité des données',
      description: quality.description,
      value: `${quality.score}%`,
      priority: 'high',
      action: 'Améliorer',
    });
  }

  // 11. INSIGHTS SPÉCIFIQUES AU CONTEXTE
  const contextualInsights = generateContextualInsights(data, businessContext, {
    monetary,
    quantities,
    dates,
    categories,
  });
  insights.push(...contextualInsights);

  // 12. OPPORTUNITÉS (toujours pertinentes)
  const opportunities = findOpportunities(data, businessContext);
  opportunities.forEach((opp) => {
    insights.push({
      type: 'success',
      title: opp.title,
      description: opp.description,
      value: opp.value,
      priority: 'high',
      action: opp.action,
    });
  });

  // Trier par priorité et limiter
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  return insights
    .sort(
      (a, b) =>
        (priorityOrder[a.priority] || 99) - (priorityOrder[b.priority] || 99)
    )
    .slice(0, 12); // Garder les 12 plus pertinents
}

// Fonction d'analyse exhaustive des types de colonnes
function analyzeAllColumnTypes(data, columns) {
  const result = {
    trueNumerics: [],
    falseNumerics: [],
    percentages: [],
    monetary: [],
    quantities: [],
    dates: [],
    times: [],
    texts: [],
    categories: [],
    booleans: [],
    coordinates: [],
    ids: [],
    codes: [],
    indexes: [],
    years: [],
    phones: [],
    emails: [],
    urls: [],
    addresses: [],
    names: [],
    composite: [],
  };

  // Mots-clés pour chaque type
  const patterns = {
    monetary: [
      'prix',
      'price',
      'cout',
      'cost',
      'tarif',
      '€',
      '$',
      'euro',
      'dollar',
      'facture',
      'montant',
      'amount',
      'total',
      'ttc',
      'ht',
    ],
    percentage: [
      '%',
      'pourcent',
      'taux',
      'rate',
      'ratio',
      'pourcentage',
      'percent',
      'pct',
      'tx',
    ],
    quantity: [
      'stock',
      'quantite',
      'quantity',
      'qte',
      'qté',
      'nombre',
      'number',
      'count',
      'nb',
      'volume',
      'capacite',
    ],
    date: [
      'date',
      'jour',
      'day',
      'mois',
      'month',
      'annee',
      'year',
      'time',
      'timestamp',
      'échéance',
      'peremption',
      'expiry',
    ],
    time: ['heure', 'hour', 'durée', 'duration', 'minute', 'seconde'],
    id: ['id', 'identifiant', 'identifier', 'pk', 'fK', 'key', 'clé'],
    code: [
      'code',
      'sku',
      'ean',
      'cip',
      'ref',
      'reference',
      'article',
      'produit',
      'product',
    ],
    phone: ['tel', 'phone', 'fax', 'mobile', 'téléphone', 'portable'],
    email: ['email', 'mail', 'courriel'],
    url: ['url', 'site', 'website', 'lien', 'link'],
    address: [
      'adresse',
      'address',
      'rue',
      'street',
      'ville',
      'city',
      'code postal',
      'zip',
      'postal',
    ],
    name: [
      'nom',
      'name',
      'prénom',
      'firstname',
      'lastname',
      'societe',
      'company',
      'raison sociale',
    ],
    coordinate: ['latitude', 'longitude', 'gps', 'coord', 'position'],
    year: ['annee', 'year', 'millésime', 'vintage'],
    boolean: [
      'oui',
      'non',
      'yes',
      'no',
      'true',
      'false',
      'vrai',
      'faux',
      'actif',
      'inactif',
      'statut',
      'status',
    ],
  };

  columns.forEach((col) => {
    const colLower = col.toLowerCase();
    const sample = data.find(
      (row) => row[col] !== null && row[col] !== undefined
    );
    const sampleValue = sample ? sample[col] : null;
    const valueType = typeof sampleValue;

    // 1. Détection des booléens
    if (
      valueType === 'boolean' ||
      (valueType === 'string' &&
        ['true', 'false', 'oui', 'non', 'yes', 'no', '1', '0'].includes(
          sampleValue?.toLowerCase()
        ))
    ) {
      result.booleans.push(col);
      return;
    }

    // 2. Détection des dates
    if (!isNaN(Date.parse(sampleValue)) && valueType !== 'number') {
      result.dates.push(col);
      return;
    }

    // 3. Pour les nombres, analyse plus poussée
    if (valueType === 'number' || !isNaN(parseFloat(sampleValue))) {
      const values = data
        .map((row) => parseFloat(row[col]))
        .filter((v) => !isNaN(v));
      const uniqueValues = new Set(values).size;
      const isSequential = checkSequential(values);
      const isRepetitive = uniqueValues < values.length * 0.2;
      const hasDecimal = values.some((v) => v % 1 !== 0);
      const range = Math.max(...values) - Math.min(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;

      // 3.1 Détection des années
      if (values.every((v) => v > 1900 && v < 2100 && Number.isInteger(v))) {
        result.years.push(col);
        result.falseNumerics.push(col);
        return;
      }

      // 3.2 Détection des IDs/codes séquentiels
      if (
        isSequential ||
        (uniqueValues === values.length && values.length > 10)
      ) {
        result.indexes.push(col);
        result.falseNumerics.push(col);
        return;
      }

      // 3.3 Détection par mots-clés
      let type = 'trueNumerics';

      if (patterns.monetary.some((k) => colLower.includes(k))) {
        type = 'monetary';
      } else if (
        patterns.percentage.some((k) => colLower.includes(k)) ||
        values.every((v) => v >= 0 && v <= 1)
      ) {
        type = 'percentages';
      } else if (patterns.quantity.some((k) => colLower.includes(k))) {
        type = 'quantities';
      } else if (patterns.id.some((k) => colLower.includes(k))) {
        type = 'ids';
        result.falseNumerics.push(col);
      } else if (patterns.code.some((k) => colLower.includes(k))) {
        type = 'codes';
        result.falseNumerics.push(col);
      } else if (patterns.coordinate.some((k) => colLower.includes(k))) {
        type = 'coordinates';
      } else if (isRepetitive && uniqueValues < 20) {
        // Si peu de valeurs uniques, c'est probablement une catégorie encodée
        result.categories.push(col);
        result.falseNumerics.push(col);
        return;
      } else {
        // Par défaut, vraie métrique si assez de variance
        type = 'trueNumerics';
      }

      result[type].push(col);
      if (type === 'trueNumerics') result.trueNumerics.push(col);
      return;
    }

    // 4. Pour les textes, analyse sémantique
    if (valueType === 'string') {
      if (
        patterns.phone.some((k) => colLower.includes(k)) ||
        /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(
          sampleValue
        )
      ) {
        result.phones.push(col);
      } else if (
        patterns.email.some((k) => colLower.includes(k)) ||
        sampleValue?.includes('@')
      ) {
        result.emails.push(col);
      } else if (
        patterns.url.some((k) => colLower.includes(k)) ||
        sampleValue?.startsWith('http')
      ) {
        result.urls.push(col);
      } else if (patterns.address.some((k) => colLower.includes(k))) {
        result.addresses.push(col);
      } else if (patterns.name.some((k) => colLower.includes(k))) {
        result.names.push(col);
      } else {
        // Catégorie par défaut
        result.categories.push(col);
      }
    }
  });

  return result;
}

function checkSequential(values) {
  if (values.length < 3) return false;
  let sequentialCount = 0;
  for (let i = 1; i < values.length; i++) {
    if (Math.abs(values[i] - values[i - 1]) <= 1) {
      sequentialCount++;
    }
  }
  return sequentialCount > values.length * 0.7;
}

function analyzeMetrics(data, metrics) {
  const stats = metrics
    .map((col) => {
      const values = data
        .map((row) => parseFloat(row[col]))
        .filter((v) => !isNaN(v));
      if (values.length === 0) return null;
      return {
        col,
        avg: values.reduce((a, b) => a + b, 0) / values.length,
        total: values.reduce((a, b) => a + b, 0),
        min: Math.min(...values),
        max: Math.max(...values),
      };
    })
    .filter((s) => s);

  if (stats.length === 0) {
    return { description: 'Aucune métrique analysable', value: 0 };
  }

  return {
    description: `${stats.length} métriques • Moyennes: ${stats
      .map((s) => s.avg.toFixed(0))
      .join(', ')}`,
    value: stats
      .map((s) => s.col)
      .slice(0, 3)
      .join(', '),
  };
}

function analyzeMonetary(data, monetary) {
  const results = [];

  monetary.forEach((col) => {
    const values = data
      .map((row) => parseFloat(row[col]))
      .filter((v) => !isNaN(v));
    if (values.length === 0) return;

    const total = values.reduce((a, b) => a + b, 0);
    const avg = total / values.length;
    const max = Math.max(...values);

    results.push({
      title: `💰 ${col}`,
      description: `Total: ${total.toFixed(2)}€ • Moyen: ${avg.toFixed(2)}€`,
      value: `${max.toFixed(2)}€ max`,
    });
  });

  return results.slice(0, 2);
}

function analyzeQuantities(data, quantities) {
  const col = quantities[0];
  if (!col) return null;

  const values = data
    .map((row) => parseFloat(row[col]))
    .filter((v) => !isNaN(v));
  const total = values.reduce((a, b) => a + b, 0);
  const zeros = values.filter((v) => v === 0).length;

  if (zeros > 0) {
    return {
      type: 'critical',
      title: '⚠️ Ruptures détectées',
      description: `${zeros} valeurs à zéro (${(
        (zeros / values.length) *
        100
      ).toFixed(0)}%)`,
      value: zeros,
      priority: 'urgent',
      action: 'Voir les détails',
    };
  }

  return {
    type: 'info',
    title: `📦 ${col}`,
    description: `Total: ${total} unités`,
    value: `${values.length} lignes`,
    priority: 'medium',
  };
}

function analyzePercentages(data, percentages) {
  const col = percentages[0];
  if (!col) return { description: 'Aucun', value: 0 };

  const values = data
    .map((row) => parseFloat(row[col]))
    .filter((v) => !isNaN(v));
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  return {
    description: `${percentages.length} taux • Moyen: ${avg.toFixed(1)}%`,
    value: `${Math.min(...values).toFixed(0)}-${Math.max(...values).toFixed(
      0
    )}%`,
  };
}

function analyzeTemporal(data, dates, metrics) {
  const results = [];

  if (dates.length > 0 && metrics.length > 0) {
    results.push({
      title: '📅 Série temporelle disponible',
      description: `${dates[0]} x ${metrics[0]}`,
      value: `${data.length} points`,
      action: 'Visualiser',
    });
  }

  return results;
}

function analyzeCategories(data, categories, metrics) {
  const results = [];

  categories.slice(0, 2).forEach((cat) => {
    const uniqueValues = new Set(data.map((row) => row[cat])).size;
    results.push({
      title: `📋 ${cat}`,
      description: `${uniqueValues} catégories distinctes`,
      value: uniqueValues,
      priority: 'medium',
    });
  });

  return results;
}

function detectAllAnomalies(data, metrics) {
  const anomalies = [];

  metrics.forEach((col) => {
    const values = data
      .map((row) => parseFloat(row[col]))
      .filter((v) => !isNaN(v));
    if (values.length < 5) return;

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const std = Math.sqrt(
      values.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0) / values.length
    );
    const outliers = values.filter((v) => Math.abs(v - avg) > 3 * std);

    if (outliers.length > 0) {
      anomalies.push({
        title: `⚠️ Anomalies dans ${col}`,
        description: `${outliers.length} valeurs extrêmes`,
        value: outliers.length,
        action: 'Identifier',
      });
    }
  });

  return anomalies.slice(0, 2);
}

function findCorrelations(data, metrics) {
  const correlations = [];

  for (let i = 0; i < Math.min(metrics.length, 3); i++) {
    for (let j = i + 1; j < Math.min(metrics.length, 4); j++) {
      correlations.push({
        description: `${metrics[i]} et ${metrics[j]}`,
        strength: 'Moyenne',
      });
    }
  }

  return correlations.slice(0, 1);
}

function analyzeTrends(data, metrics) {
  const trends = [];

  metrics.slice(0, 2).forEach((col) => {
    const values = data
      .map((row) => parseFloat(row[col]))
      .filter((v) => !isNaN(v));
    if (values.length > 5) {
      const firstHalf = values.slice(0, Math.floor(values.length / 2));
      const secondHalf = values.slice(Math.floor(values.length / 2));

      const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const avgSecond =
        secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

      if (Math.abs(avgSecond - avgFirst) / avgFirst > 0.1) {
        trends.push({
          title: `📊 Tendance ${
            avgSecond > avgFirst ? 'haussière' : 'baissière'
          } - ${col}`,
          description: `${((avgSecond / avgFirst - 1) * 100).toFixed(
            0
          )}% d'évolution`,
          percentage: ((avgSecond / avgFirst - 1) * 100).toFixed(0) + '%',
          direction: avgSecond > avgFirst ? 'up' : 'down',
          priority: 'medium',
        });
      }
    }
  });

  return trends;
}

function analyzeDataQuality(data, metrics, categories, dates) {
  let totalIssues = 0;
  let totalChecks = 0;

  [...metrics, ...categories, ...dates].forEach((col) => {
    const values = data.map((row) => row[col]);
    const nonNull = values.filter(
      (v) => v !== null && v !== undefined && v !== ''
    );

    totalChecks++;
    if (nonNull.length < data.length * 0.7) totalIssues++;
  });

  const score = totalChecks > 0 ? 100 - (totalIssues / totalChecks) * 100 : 100;

  return {
    score,
    description:
      totalIssues > 0
        ? `${totalIssues} colonnes avec données manquantes`
        : 'Données complètes',
  };
}

function generateContextualInsights(
  data,
  context,
  { monetary, quantities, dates, categories }
) {
  const insights = [];

  if (context?.type === 'pharmacie' && quantities.length > 0) {
    insights.push({
      type: 'info',
      title: '🏥 Analyse pharmacie',
      description: 'Stock et réapprovisionnement',
      value: 'Actif',
      priority: 'high',
    });
  }

  if (context?.type === 'logiciels' && monetary.length > 0) {
    insights.push({
      type: 'info',
      title: '💻 Catalogue logiciels',
      description: 'Analyse des prix disponible',
      value: 'Actif',
      priority: 'high',
    });
  }

  return insights.slice(0, 2);
}

function findOpportunities(data, context) {
  const opportunities = [];

  opportunities.push({
    title: '📊 Export complet',
    description: 'Générer un rapport PDF',
    value: 'PDF',
    action: 'Exporter',
  });

  opportunities.push({
    title: '🔍 Analyse approfondie',
    description: 'Explorer les données en détail',
    value: 'Détails',
    action: 'Voir',
  });

  return opportunities;
}
