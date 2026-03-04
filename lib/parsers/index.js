import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export async function parseFile(buffer, fileName) {
  const extension = fileName.split('.').pop().toLowerCase();

  try {
    // CSV
    if (extension === 'csv') {
      const text = buffer.toString('utf-8');
      return new Promise((resolve, reject) => {
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          transformHeader: (h) => h.trim(),
          complete: (result) => {
            console.log(`✅ CSV parsé: ${result.data.length} lignes`);
            resolve(result.data);
          },
          error: (error) => {
            console.error('❌ Erreur CSV:', error);
            reject(error);
          },
        });
      });
    }

    // Excel
    if (['xlsx', 'xls'].includes(extension)) {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length < 2) {
        throw new Error('Fichier Excel trop petit');
      }

      const headers = jsonData[0].map((h) => String(h || '').trim());
      const rows = [];

      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0) continue;

        const obj = {};
        headers.forEach((h, idx) => {
          if (h) obj[h] = row[idx];
        });

        if (Object.keys(obj).length > 0) {
          rows.push(obj);
        }
      }

      console.log(`✅ Excel parsé: ${rows.length} lignes`);
      return rows;
    }

    // TXT
    if (extension === 'txt') {
      const text = buffer.toString('utf-8');
      const firstLine = text.split('\n')[0];
      let separator = ',';

      if (firstLine.includes('\t')) separator = '\t';
      else if (firstLine.includes(';')) separator = ';';
      else if (firstLine.includes('|')) separator = '|';

      return new Promise((resolve, reject) => {
        Papa.parse(text, {
          delimiter: separator,
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          transformHeader: (h) => h.trim(),
          complete: (result) => {
            console.log(
              `✅ TXT parsé: ${result.data.length} lignes (séparateur: ${separator})`
            );
            resolve(result.data);
          },
          error: (error) => {
            console.error('❌ Erreur TXT:', error);
            reject(error);
          },
        });
      });
    }

    throw new Error(`Format non supporté: ${extension}`);
  } catch (error) {
    console.error('❌ Erreur parsing:', error);
    throw new Error(`Erreur lecture fichier: ${error.message}`);
  }
}
