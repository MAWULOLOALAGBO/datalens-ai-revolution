import { parseFile } from '../../lib/parsers';
import { detectBusinessContext } from '../../lib/ai/businessContext';
import { generateInsights } from '../../lib/ai/insights';
import Busboy from 'busboy';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  // Headers CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Récupérer le fichier
    const busboy = Busboy({ headers: req.headers });

    const fileData = await new Promise((resolve, reject) => {
      const buffers = [];
      let fileName = '';

      busboy.on('file', (fieldname, file, filename) => {
        fileName =
          typeof filename === 'object'
            ? filename.filename || 'fichier'
            : filename || 'fichier';

        file.on('data', (data) => buffers.push(data));
        file.on('end', () => {
          resolve({ fileName, buffer: Buffer.concat(buffers) });
        });
      });

      busboy.on('error', (error) => reject(error));
      req.pipe(busboy);
    });

    // Parser le fichier
    const data = await parseFile(fileData.buffer, fileData.fileName);

    if (!data || data.length === 0) {
      return res.status(400).json({ error: 'Fichier vide' });
    }

    // Analyser (sans localStorage)
    const businessContext = await detectBusinessContext(
      data,
      fileData.fileName
    );
    const insights = await generateInsights(data, businessContext);

    res.status(200).json({
      fileName: fileData.fileName,
      rowCount: data.length,
      businessContext,
      insights,
      rawData: data.slice(0, 50),
    });
  } catch (error) {
    console.error('ERREUR API:', error);
    res.status(500).json({ error: error.message });
  }
}
