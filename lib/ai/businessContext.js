import { GoogleGenerativeAI } from '@google/generative-ai';

export async function detectBusinessContext(data, fileName) {
  const columns = Object.keys(data[0] || {});
  const sampleData = data.slice(0, 5);

  // Préparer un échantillon représentatif
  const sample = sampleData.map((row) => {
    const obj = {};
    columns.slice(0, 8).forEach((col) => {
      obj[col] = row[col];
    });
    return obj;
  });

  try {
    // Initialiser Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash', // Rapide et gratuit
    });

    const prompt = `Tu es un expert en analyse de données. Analyse ce fichier et détermine son contexte métier précis.

## Nom du fichier
${fileName}

## Colonnes
${columns.join('\n')}

## Échantillon (5 premières lignes)
${JSON.stringify(sample, null, 2)}

Réponds UNIQUEMENT avec un objet JSON valide, sans texte avant ni après. Utilise ce format exact :
{
  "type": "le type principal (un mot, ex: pharmacie, logiciels, finance, rh, vente, logistique, medical, education)",
  "name": "Nom lisible du contexte (ex: Pharmacie, Logiciels & IT)",
  "confidence": 0.95,
  "description": "Description courte",
  "icon": "un emoji",
  "suggestions": ["suggestion1", "suggestion2", "suggestion3", "suggestion4"],
  "secondaryContexts": [
    {"type": "secondaire1", "name": "Nom secondaire", "confidence": 0.3}
  ]
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Extraire le JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const context = JSON.parse(jsonMatch[0]);

      // Ajouter les colonnes réelles
      const numericCols = columns.filter((col) =>
        data.some((row) => !isNaN(parseFloat(row[col])))
      );
      const textCols = columns.filter((col) =>
        data.some((row) => typeof row[col] === 'string')
      );

      return {
        ...context,
        metrics: numericCols.slice(0, 5),
        dimensions: textCols.slice(0, 5),
        allColumns: columns,
      };
    }

    throw new Error('Réponse JSON invalide');
  } catch (error) {
    console.error('Erreur Gemini, fallback intelligent:', error);

    // Fallback intelligent basé sur l'analyse des colonnes
    return generateFallbackContext(data, columns, fileName);
  }
}

// Fallback intelligent (ne sert presque jamais car Gemini est fiable)
function generateFallbackContext(data, columns, fileName) {
  const text = JSON.stringify({ columns, fileName }).toLowerCase();

  // Matrice de mots-clés étendue (15+ domaines)
  const domains = {
    pharmacie: {
      words: ['pharmacie', 'médicament', 'cip', 'dosage', 'stock', 'pharma'],
      name: 'Pharmacie',
      icon: '💊',
    },
    logiciels: {
      words: ['logiciel', 'licence', 'version', 'os', 'software', 'app'],
      name: 'Logiciels',
      icon: '💻',
    },
    finance: {
      words: ['compte', 'bilan', 'marge', 'ebitda', 'budget', 'finance'],
      name: 'Finance',
      icon: '💰',
    },
    rh: {
      words: [
        'employé',
        'salaire',
        'contrat',
        'poste',
        'rh',
        'ressources humaines',
      ],
      name: 'Ressources Humaines',
      icon: '👥',
    },
    vente: {
      words: ['vente', 'client', 'facture', 'montant', 'ca', 'chiffre'],
      name: 'Ventes',
      icon: '📊',
    },
    logistique: {
      words: ['stock', 'entrepôt', 'livraison', 'transport', 'logistique'],
      name: 'Logistique',
      icon: '📦',
    },
    medical: {
      words: ['patient', 'hopital', 'diagnostic', 'traitement', 'medical'],
      name: 'Médical',
      icon: '🏥',
    },
    education: {
      words: ['élève', 'étudiant', 'cours', 'classe', 'prof', 'éducation'],
      name: 'Éducation',
      icon: '📚',
    },
    marketing: {
      words: ['campagne', 'lead', 'conversion', 'trafic', 'marketing'],
      name: 'Marketing',
      icon: '📱',
    },
    industrie: {
      words: ['machine', 'production', 'maintenance', 'usine', 'industrie'],
      name: 'Industrie',
      icon: '🏭',
    },
    telecom: {
      words: ['appel', 'durée', 'forfait', 'réseau', 'mobile'],
      name: 'Télécom',
      icon: '📡',
    },
    energie: {
      words: ['consommation', 'électricité', 'gaz', 'énergie'],
      name: 'Énergie',
      icon: '⚡',
    },
    sport: {
      words: ['match', 'joueur', 'score', 'équipe', 'sport'],
      name: 'Sport',
      icon: '⚽',
    },
    agriculture: {
      words: ['culture', 'récolte', 'sol', 'agriculture'],
      name: 'Agriculture',
      icon: '🌾',
    },
    immobilier: {
      words: ['bien', 'propriété', 'location', 'loyer', 'immobilier'],
      name: 'Immobilier',
      icon: '🏠',
    },
  };

  let bestMatch = { type: 'general', score: 0, name: 'Général', icon: '📊' };
  let secondMatch = { type: 'general', score: 0, name: 'Général' };

  for (const [type, config] of Object.entries(domains)) {
    let score = 0;
    config.words.forEach((word) => {
      columns.forEach((col) => {
        if (col.toLowerCase().includes(word)) score += 10;
      });
      if (fileName.toLowerCase().includes(word)) score += 20;
      if (text.includes(word)) score += 5;
    });

    if (score > bestMatch.score) {
      secondMatch = bestMatch;
      bestMatch = { type, score, name: config.name, icon: config.icon };
    } else if (score > secondMatch.score) {
      secondMatch = { type, score, name: config.name };
    }
  }

  const numericCols = columns.filter((col) =>
    data.some((row) => !isNaN(parseFloat(row[col])))
  );

  // Générer des suggestions adaptées
  const suggestions = generateSuggestions(bestMatch.type);

  return {
    type: bestMatch.type,
    name: bestMatch.name,
    confidence: Math.min(0.9, bestMatch.score / 100),
    description: `Analyse ${bestMatch.name.toLowerCase()}`,
    icon: bestMatch.icon,
    metrics: numericCols.slice(0, 5),
    dimensions: columns.filter((col) => !numericCols.includes(col)).slice(0, 5),
    suggestions: suggestions,
    secondaryContexts:
      secondMatch.score > 0
        ? [
            {
              type: secondMatch.type,
              name: secondMatch.name,
              confidence: Math.min(0.5, secondMatch.score / 100),
            },
          ]
        : [],
  };
}

function generateSuggestions(domain) {
  const suggestionsMap = {
    pharmacie: [
      'Analyser les ruptures de stock',
      'Vérifier les dates de péremption',
      'Optimiser les commandes fournisseurs',
      'Identifier les produits à forte rotation',
    ],
    logiciels: [
      'Analyser la compatibilité OS',
      'Étudier la distribution des prix',
      'Identifier les produits sans spécifications',
      'Comparer les éditeurs',
    ],
    vente: [
      'Identifier les meilleurs clients',
      'Analyser la saisonnalité',
      'Calculer le panier moyen',
      'Détecter les produits sous-performants',
    ],
    finance: [
      'Analyser la rentabilité',
      "Suivre l'évolution budgétaire",
      'Détecter les anomalies',
      'Prévoir les tendances',
    ],
    rh: [
      'Analyser la masse salariale',
      'Étudier la répartition par département',
      "Calculer l'ancienneté moyenne",
      'Détecter les absences anormales',
    ],
    default: [
      'Explorer les données',
      'Visualiser les distributions',
      'Identifier les tendances',
      'Détecter les anomalies',
    ],
  };

  return suggestionsMap[domain] || suggestionsMap.default;
}
