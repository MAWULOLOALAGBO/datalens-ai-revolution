import * as XLSX from 'xlsx';

export async function parseExcel(buffer, fileName) {
  console.log('Parsing Excel:', fileName);

  try {
    // Lire le workbook
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    // Prendre la première feuille
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convertir en JSON avec en-têtes
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: null,
      blankrows: false,
    });

    if (jsonData.length < 2) {
      throw new Error('Fichier Excel trop petit');
    }

    // La première ligne contient les en-têtes
    const headers = jsonData[0].map((h) => String(h).trim());
    console.log('En-têtes trouvés:', headers);

    // Les lignes suivantes sont les données
    const rows = [];
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];
      if (
        row.length === 0 ||
        row.every((cell) => cell === null || cell === '')
      ) {
        continue; // Ignorer les lignes vides
      }

      const obj = {};
      headers.forEach((header, index) => {
        if (header && header !== '') {
          let value = row[index];

          // Convertir les dates Excel en objets Date
          if (typeof value === 'number' && value > 40000 && value < 50000) {
            // C'est probablement une date Excel
            const date = XLSX.SSF.parse_date_code(value);
            if (date) {
              value = new Date(date.y, date.m - 1, date.d)
                .toISOString()
                .split('T')[0];
            }
          }

          obj[header] = value;
        }
      });

      if (Object.keys(obj).length > 0) {
        rows.push(obj);
      }
    }

    console.log(`${rows.length} lignes parsées`);
    return rows;
  } catch (error) {
    console.error('Erreur parsing Excel:', error);
    throw new Error(`Erreur lecture Excel: ${error.message}`);
  }
}
