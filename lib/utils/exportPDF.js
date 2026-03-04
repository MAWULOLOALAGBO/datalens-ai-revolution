export function generatePDF(analysis) {
  // Version simple : sauvegarde en JSON
  const dataStr = JSON.stringify(analysis, null, 2);
  const dataUri =
    'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

  const exportFileDefaultName = `analyse-${
    analysis.fileName
  }-${Date.now()}.json`;

  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
}
