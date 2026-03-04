export async function generateRecommendations(
  data,
  anomalies,
  businessContext
) {
  const recommendations = [];

  // Recommandation basée sur le contexte
  if (businessContext.type === 'pharmacie') {
    recommendations.push({
      title: '📋 Optimiser les réapprovisionnements',
      description: 'Analyse des produits fréquemment en rupture',
      priority: 'high',
      action: 'Voir le planning',
    });

    recommendations.push({
      title: '💰 Revoir la politique de prix',
      description: 'Certains produits ont des marges anormales',
      priority: 'medium',
      action: 'Analyser les marges',
    });
  }

  // Recommandation basée sur les anomalies
  if (anomalies.some((a) => a.title.includes('Données manquantes'))) {
    recommendations.push({
      title: '🔍 Compléter les données',
      description: 'Des champs importants sont incomplets',
      priority: 'high',
      action: 'Mettre à jour',
    });
  }

  // Recommandation générale
  recommendations.push({
    title: '📊 Export rapport complet',
    description: "Générer un rapport détaillé de l'analyse",
    priority: 'low',
    action: 'Exporter PDF',
  });

  return recommendations;
}
