export async function detectAnomalies(data, businessContext) {
  const anomalies = [];
  const columns = Object.keys(data[0] || {});

  // Anomalie 1: Données manquantes
  columns.forEach((col) => {
    const missingCount = data.filter(
      (row) => !row[col] && row[col] !== 0
    ).length;
    if (missingCount > data.length * 0.1) {
      // Plus de 10% manquants
      anomalies.push({
        type: 'critical',
        title: `📉 Données manquantes: ${col}`,
        description: `${missingCount} valeurs manquantes (${Math.round(
          (missingCount / data.length) * 100
        )}%)`,
        severity: 'high',
        action: 'Vérifier la source de données',
      });
    }
  });

  // Anomalie 2: Valeurs négatives
  const numericCols = columns.filter((col) =>
    data.some((row) => !isNaN(parseFloat(row[col])))
  );

  numericCols.forEach((col) => {
    const negatives = data.filter((row) => parseFloat(row[col]) < 0).length;
    if (negatives > 0) {
      anomalies.push({
        type: 'warning',
        title: `⚠️ Valeurs négatives: ${col}`,
        description: `${negatives} valeurs négatives détectées`,
        severity: 'medium',
        action: 'Vérifier la cohérence des données',
      });
    }
  });

  // Anomalie 3: Doublons
  const idCol = columns.find(
    (col) =>
      col.toLowerCase().includes('id') || col.toLowerCase().includes('code')
  );

  if (idCol) {
    const ids = data.map((row) => row[idCol]);
    const duplicates = ids.filter(
      (id, index) => ids.indexOf(id) !== index
    ).length;
    if (duplicates > 0) {
      anomalies.push({
        type: 'critical',
        title: `🔄 Doublons détectés`,
        description: `${duplicates} identifiants en double`,
        severity: 'high',
        action: 'Nettoyer les doublons',
      });
    }
  }

  return anomalies;
}
