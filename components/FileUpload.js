import { useState, useCallback } from 'react';
import {
  Upload,
  File,
  X,
  AlertCircle,
  CheckCircle,
  Loader,
  Database,
} from 'lucide-react';

export default function FileUpload({ onUploadComplete, setLoading }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileInfo, setFileInfo] = useState(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      validateAndSetFile(files[0]);
    }
  }, []);

  const validateAndSetFile = (file) => {
    // Validation des formats supportés
    const validTypes = ['.csv', '.xlsx', '.xls', '.txt', '.json', '.parquet'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();

    if (!validTypes.includes(fileExt)) {
      setError(`Format non supporté. Utilisez : ${validTypes.join(', ')}`);
      return;
    }

    // Limite de taille (50MB)
    if (file.size > 50 * 1024 * 1024) {
      setError('Fichier trop volumineux (max 50MB)');
      return;
    }

    // Informations sur le fichier
    const size = file.size / 1024;
    const sizeUnit = size > 1024 ? 'MB' : 'KB';
    const sizeValue = size > 1024 ? (size / 1024).toFixed(2) : size.toFixed(2);

    setFileInfo({
      name: file.name,
      size: sizeValue,
      unit: sizeUnit,
      type: fileExt.toUpperCase().replace('.', ''),
      lastModified: new Date(file.lastModified).toLocaleDateString(),
    });

    setFile(file);
    setError('');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) validateAndSetFile(file);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Simulation de progression
      const interval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 15, 90));
      }, 200);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      clearInterval(interval);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur serveur');
      }

      const result = await response.json();
      setUploadProgress(100);

      setTimeout(() => {
        onUploadComplete(result);
        setLoading(false);
        setUploadProgress(0);
        setFileInfo(null);
        setFile(null);
      }, 500);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileInfo(null);
    setError('');
    setUploadProgress(0);
  };

  return (
    <div className="w-full space-y-4">
      {/* Zone de drop */}
      <div
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all
          ${
            dragActive
              ? 'border-purple-500 bg-purple-500/10'
              : 'border-gray-600 hover:border-gray-500'
          }
          ${file ? 'bg-white/5' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".csv,.xlsx,.xls,.txt,.json,.parquet"
          onChange={handleFileSelect}
        />

        {!file ? (
          <label
            htmlFor="file-upload"
            className="flex flex-col items-center justify-center cursor-pointer"
          >
            <Upload className="w-16 h-16 text-purple-400 mb-4 animate-bounce" />
            <p className="text-xl font-semibold text-white mb-2">
              Glissez votre fichier ici
            </p>
            <p className="text-gray-400 mb-4 text-center">
              ou cliquez pour parcourir
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-secondary">
                CSV
              </span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-secondary">
                Excel
              </span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-secondary">
                TXT
              </span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-secondary">
                JSON
              </span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-secondary">
                Parquet
              </span>
            </div>
          </label>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <File className="w-8 h-8 text-purple-400" />
              </div>
              <div>
                <p className="font-semibold text-white">{fileInfo?.name}</p>
                <div className="flex items-center space-x-3 text-sm text-gray-400 mt-1">
                  <span>
                    {fileInfo?.size} {fileInfo?.unit}
                  </span>
                  <span>•</span>
                  <span>{fileInfo?.type}</span>
                  <span>•</span>
                  <span>Modifié le {fileInfo?.lastModified}</span>
                </div>
              </div>
            </div>

            <button
              onClick={removeFile}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        )}

        {/* Barre de progression */}
        {uploadProgress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700 rounded-b-xl overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Aperçu rapide si fichier sélectionné */}
      {file && !uploadProgress && (
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center space-x-2 mb-3">
            <Database className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-primary">Aperçu rapide</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-secondary">Format</span>
              <p className="text-primary">{fileInfo?.type}</p>
            </div>
            <div>
              <span className="text-secondary">Taille</span>
              <p className="text-primary">
                {fileInfo?.size} {fileInfo?.unit}
              </p>
            </div>
            <div>
              <span className="text-secondary">Dernière modification</span>
              <p className="text-primary">{fileInfo?.lastModified}</p>
            </div>
            <div>
              <span className="text-secondary">Prêt à analyser</span>
              <p className="text-green-400">✓</p>
            </div>
          </div>
        </div>
      )}

      {/* Bouton d'analyse */}
      {file && !uploadProgress && (
        <button
          onClick={handleUpload}
          className="w-full py-4 px-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
        >
          Analyser le fichier
        </button>
      )}
    </div>
  );
}
