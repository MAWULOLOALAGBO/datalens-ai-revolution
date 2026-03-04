import { useState, useEffect } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  Search,
  SlidersHorizontal,
} from 'lucide-react';

export default function DataFilters({ data, columns, onFilterChange }) {
  const [filters, setFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredColumns, setFilteredColumns] = useState(columns);

  useEffect(() => {
    if (searchTerm) {
      setFilteredColumns(
        columns.filter((col) =>
          col.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredColumns(columns);
    }
  }, [searchTerm, columns]);

  // Obtenir les valeurs uniques pour une colonne (limité à 15 pour la performance)
  const getUniqueValues = (col) => {
    const values = new Set();
    data.forEach((row) => {
      const val = row[col];
      if (val !== null && val !== undefined && val !== '') {
        values.add(String(val));
      }
    });
    return Array.from(values).slice(0, 15);
  };

  const addFilter = (col, value) => {
    const newFilters = { ...filters, [col]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const removeFilter = (col) => {
    const newFilters = { ...filters };
    delete newFilters[col];
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    onFilterChange({});
    setSearchTerm('');
  };

  // Compter les valeurs numériques vs catégorielles
  const getColumnType = (col) => {
    const sample = data[0]?.[col];
    if (!isNaN(parseFloat(sample)) && typeof sample === 'number') {
      return 'numeric';
    }
    return 'categorical';
  };

  return (
    <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition"
        onClick={() => setShowFilters(!showFilters)}
      >
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-purple-400" />
          <span className="text-primary font-medium">Filtres intelligents</span>
          {Object.keys(filters).length > 0 && (
            <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
              {Object.keys(filters).length}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          {Object.keys(filters).length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearFilters();
              }}
              className="text-xs text-red-400 hover:text-red-300 transition"
            >
              Effacer tout
            </button>
          )}
          <ChevronDown
            className={`w-5 h-5 text-secondary transition-transform ${
              showFilters ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {/* Contenu */}
      {showFilters && (
        <div className="p-4 border-t border-white/10 space-y-4">
          {/* Barre de recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une colonne..."
              className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-2 text-sm text-primary placeholder-secondary focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Statistiques */}
          <div className="flex items-center space-x-4 text-xs text-secondary">
            <div className="flex items-center space-x-1">
              <SlidersHorizontal className="w-3 h-3" />
              <span>{columns.length} colonnes</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              <span>
                {
                  columns.filter((c) => getColumnType(c) === 'categorical')
                    .length
                }{' '}
                catégorielles
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>
                {columns.filter((c) => getColumnType(c) === 'numeric').length}{' '}
                numériques
              </span>
            </div>
          </div>

          {/* Liste des filtres actifs */}
          {Object.keys(filters).length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-secondary font-medium">
                Filtres actifs :
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(filters).map(([col, val]) => (
                  <div
                    key={col}
                    className="flex items-center bg-purple-600/20 border border-purple-600/30 rounded-lg px-3 py-1.5"
                  >
                    <span className="text-xs text-white">
                      <span className="text-purple-300">{col}:</span>{' '}
                      {String(val).substring(0, 20)}
                    </span>
                    <button
                      onClick={() => removeFilter(col)}
                      className="ml-2 text-secondary hover:text-white transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Liste des colonnes filtrables */}
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {filteredColumns.map((col) => {
              const values = getUniqueValues(col);
              const colType = getColumnType(col);

              return (
                <div key={col} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-primary">
                      {col}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        colType === 'numeric'
                          ? 'bg-blue-600/20 text-blue-300'
                          : 'bg-purple-600/20 text-purple-300'
                      }`}
                    >
                      {colType === 'numeric' ? '🔢 numérique' : '📝 catégorie'}
                    </span>
                  </div>

                  {colType === 'categorical' ? (
                    // Filtres catégoriels (boutons)
                    <div className="flex flex-wrap gap-2">
                      {values.map((val) => (
                        <button
                          key={`${col}-${val}`}
                          onClick={() => addFilter(col, val)}
                          className={`text-xs px-3 py-1.5 rounded-full transition ${
                            filters[col] === val
                              ? 'bg-purple-600 text-white'
                              : 'bg-white/10 text-secondary hover:bg-white/20 hover:text-primary'
                          }`}
                        >
                          {val.length > 20 ? val.substring(0, 18) + '…' : val}
                        </button>
                      ))}
                      {values.length === 15 && (
                        <span className="text-xs text-secondary self-center">
                          + d'autres
                        </span>
                      )}
                    </div>
                  ) : (
                    // Filtres numériques (min/max)
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        placeholder="Min"
                        className="w-20 bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-primary placeholder-secondary"
                        onChange={(e) => {
                          if (e.target.value) {
                            addFilter(`${col}_min`, e.target.value);
                          } else {
                            removeFilter(`${col}_min`);
                          }
                        }}
                      />
                      <span className="text-secondary">-</span>
                      <input
                        type="number"
                        placeholder="Max"
                        className="w-20 bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-primary placeholder-secondary"
                        onChange={(e) => {
                          if (e.target.value) {
                            addFilter(`${col}_max`, e.target.value);
                          } else {
                            removeFilter(`${col}_max`);
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
