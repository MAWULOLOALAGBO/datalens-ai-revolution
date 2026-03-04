import Papa from 'papaparse';

export async function parseTXT(buffer, fileName) {
  console.log('Parsing TXT:', fileName);

  try {
    const text = buffer.toString('utf-8');

    // Détecter le séparateur
    const firstLine = text.split('\n')[0];
    let separator = ',';

    if (firstLine.includes('\t')) {
      separator = '\t';
    } else if (firstLine.includes(';')) {
      separator = ';';
    } else if (firstLine.includes('|')) {
      separator = '|';
    }

    console.log('Séparateur détecté:', separator);

    return new Promise((resolve, reject) => {
      Papa.parse(text, {
        delimiter: separator,
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        complete: (result) => {
          console.log(`${result.data.length} lignes parsées`);
          resolve(result.data);
        },
        error: (error) => {
          console.error('Erreur parsing TXT:', error);
          reject(error);
        },
      });
    });
  } catch (error) {
    console.error('Erreur lecture TXT:', error);
    throw error;
  }
}
