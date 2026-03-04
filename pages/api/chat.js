import OpenAI from 'openai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { question, data, context, fileName } = req.body;

    if (!question) {
      return res.status(400).json({ error: 'Question manquante' });
    }

    if (!data || !Array.isArray(data) || data.length === 0) {
      return res.status(200).json({
        response:
          "🤖 Je n'ai pas de données à analyser. Veuillez d'abord uploader un fichier.",
      });
    }

    // Essayer OpenRouter d'abord
    try {
      const openai = new OpenAI({
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey: process.env.OPENROUTER_API_KEY,
        defaultHeaders: {
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'DataLens AI',
        },
      });

      const models = [
        'google/gemma-2-9b-it:free',
        'meta-llama/llama-3.1-8b-instruct:free',
        'microsoft/phi-3.5-mini-4k:free',
        'mistralai/mistral-7b-instruct:free',
      ];

      for (const model of models) {
        try {
          const completion = await openai.chat.completions.create({
            model: model,
            messages: [
              {
                role: 'system',
                content:
                  "Tu es un assistant expert en analyse de données pour l'application DataLens AI. Sois précis, concis et utilise des émojis.",
              },
              {
                role: 'user',
                content: `
## Fichier : ${fileName}
- Lignes : ${data.length}
- Contexte : ${context?.name || 'Général'}

## Question : "${question}"

Réponds de façon claire et utile.`,
              },
            ],
            temperature: 0.7,
            max_tokens: 300,
          });

          const response = completion.choices[0].message.content;
          return res.status(200).json({ response });
        } catch (err) {
          console.log(`Modèle ${model} indisponible`);
        }
      }
    } catch (err) {
      console.log('OpenRouter indisponible, utilisation du fallback');
    }

    // Fallback intelligent
    const response = generateSmartFallback(question, data, context);
    return res.status(200).json({ response });
  } catch (error) {
    console.error('Erreur:', error);
    return res.status(200).json({
      response: '🤖 Service temporairement indisponible. Veuillez réessayer.',
    });
  }
}

function generateSmartFallback(question, data, context) {
  const q = question.toLowerCase();
  const columns = Object.keys(data[0] || {});

  // Nombre de lignes
  if (q.includes('combien de lignes') || q.includes('nombre de lignes')) {
    return `📊 Le fichier contient **${data.length} lignes**.`;
  }

  // Colonnes
  if (q.includes('colonnes') || q.includes('quelles sont les données')) {
    return `📋 Les colonnes disponibles sont : ${columns.join(', ')}.`;
  }

  // Moyenne
  if (q.includes('moyenne') || q.includes('average')) {
    const numericCols = columns.filter((col) =>
      data.some((row) => !isNaN(parseFloat(row[col])))
    );

    if (numericCols.length > 0) {
      const col = numericCols[0];
      const values = data
        .map((row) => parseFloat(row[col]))
        .filter((v) => !isNaN(v));
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      return `📊 La moyenne de **${col}** est **${avg.toFixed(2)}**.`;
    }
    return '📊 Aucune colonne numérique trouvée pour calculer une moyenne.';
  }

  // Prix maximum
  if (
    q.includes('prix maximum') ||
    q.includes('produit le plus cher') ||
    q.includes('max')
  ) {
    const priceCol = columns.find(
      (c) =>
        c.toLowerCase().includes('prix') ||
        c.toLowerCase().includes('price') ||
        c.toLowerCase().includes('cout')
    );
    const nameCol = columns.find(
      (c) =>
        c.toLowerCase().includes('nom') ||
        c.toLowerCase().includes('produit') ||
        c.toLowerCase().includes('designation')
    );

    if (priceCol && nameCol) {
      let maxPrice = 0;
      let maxProduct = '';
      data.forEach((row) => {
        const price = parseFloat(row[priceCol]) || 0;
        if (price > maxPrice) {
          maxPrice = price;
          maxProduct = row[nameCol] || 'Inconnu';
        }
      });
      return `💰 Le produit le plus cher est **${maxProduct}** à **${maxPrice}€**.`;
    }
  }

  // Stock minimum / ruptures
  if (
    q.includes('rupture') ||
    q.includes('stock à zéro') ||
    q.includes('stock nul')
  ) {
    const stockCol = columns.find((c) => c.toLowerCase().includes('stock'));
    if (stockCol) {
      const ruptures = data.filter(
        (row) => parseFloat(row[stockCol]) === 0
      ).length;
      return `⚠️ **${ruptures} produits** sont en rupture de stock.`;
    }
  }

  // Valeurs aberrantes
  if (
    q.includes('aberrantes') ||
    q.includes('anomalies') ||
    q.includes('outliers')
  ) {
    const numericCols = columns.filter((col) =>
      data.some((row) => !isNaN(parseFloat(row[col])))
    );

    let result = '🔍 **Analyse des anomalies :**\n\n';
    let hasAnomalies = false;

    numericCols.forEach((col) => {
      const values = data
        .map((row) => parseFloat(row[col]))
        .filter((v) => !isNaN(v));
      if (values.length > 0) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        const std = Math.sqrt(
          values.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0) /
            values.length
        );
        const outliers = values.filter((v) => Math.abs(v - avg) > 2 * std);

        if (outliers.length > 0) {
          hasAnomalies = true;
          result += `📊 **${col}** : ${outliers.length} valeurs anormales\n`;
        }
      }
    });

    if (!hasAnomalies) {
      result = '✅ Aucune valeur aberrante détectée.';
    }
    return result;
  }

  // Tendances
  if (
    q.includes('tendance') ||
    q.includes('tendances') ||
    q.includes('trend')
  ) {
    return "📈 Analyse des tendances disponible dans la section 'Prédictions'.";
  }

  // Réponse par défaut
  return `🤖 Je peux répondre à des questions comme :
- "Combien de lignes ?"
- "Quelles sont les colonnes ?"
- "Quelle est la moyenne des stocks ?"
- "Y a-t-il des ruptures ?"
- "Quel est le prix maximum ?"
- "Y a-t-il des valeurs aberrantes ?"

Posez votre question !`;
}
