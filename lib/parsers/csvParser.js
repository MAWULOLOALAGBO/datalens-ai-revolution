import Papa from 'papaparse';

export async function parseCSV(buffer, fileName) {
  console.log('Parsing CSV:', fileName);

  try {
    const text = buffer.toString('utf-8');

    return new Promise((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        complete: (result) => {
          console.log(`${result.data.length} lignes parsées`);
          resolve(result.data);
        },
        error: (error) => {
          console.error('Erreur parsing CSV:', error);
          reject(error);
        },
      });
    });
  } catch (error) {
    console.error('Erreur lecture CSV:', error);
    throw error;
  }
}
