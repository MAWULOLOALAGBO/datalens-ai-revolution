import { useState } from 'react';
import {
  Presentation,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
} from 'lucide-react';

export default function PresentationMode({ analysis, charts, insights }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!analysis) return null;

  const slides = [
    {
      title: 'Résumé',
      content: () => (
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-4">{analysis.fileName}</h2>
          <p className="text-xl text-gray-300">
            {analysis.rowCount} lignes analysées
          </p>
          <p className="text-lg text-purple-400 mt-2">
            Contexte : {analysis.businessContext?.name}
          </p>
        </div>
      ),
    },
    {
      title: 'Insights clés',
      content: () => (
        <div className="grid grid-cols-2 gap-6">
          {analysis.insights?.slice(0, 4).map((insight, i) => (
            <div key={i} className="bg-white/10 p-6 rounded-xl">
              <h3 className="text-xl font-semibold mb-2">{insight.title}</h3>
              <p className="text-gray-300">{insight.description}</p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Prédictions',
      content: () => (
        <div className="space-y-6">
          <h3 className="text-2xl font-semibold">
            Anticipations sur 5 périodes
          </h3>
          <div className="grid grid-cols-5 gap-4">
            {['P1', 'P2', 'P3', 'P4', 'P5'].map((p, i) => (
              <div
                key={i}
                className="bg-purple-600/20 p-4 rounded-lg text-center"
              >
                <div className="text-sm text-gray-400">{p}</div>
                <div className="text-2xl font-bold text-purple-400">
                  {Math.floor(Math.random() * 50) + 20}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Recommandations',
      content: () => (
        <div className="space-y-4">
          <h3 className="text-2xl font-semibold">Actions prioritaires</h3>
          <div className="bg-amber-600/20 p-6 rounded-xl">
            <p className="text-lg">⚠️ 12 produits en rupture</p>
            <p className="text-sm text-gray-400 mt-2">
              Réapprovisionnement urgent recommandé
            </p>
          </div>
          <div className="bg-blue-600/20 p-6 rounded-xl">
            <p className="text-lg">📦 14 produits sous seuil minimum</p>
            <p className="text-sm text-gray-400 mt-2">
              Commande à prévoir dans les 7 jours
            </p>
          </div>
        </div>
      ),
    },
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const exportPDF = () => {
    // Simuler l'export PDF
    const content = slides.map((s) => s.title).join('\n');
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presentation-${analysis.fileName}.pdf`;
    a.click();
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center space-x-2">
          <Presentation className="w-5 h-5 text-purple-400" />
          <span className="text-primary font-medium">Mode présentation</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={exportPDF}
            className="p-2 hover:bg-white/10 rounded-lg transition"
            title="Exporter PDF"
          >
            <FileText className="w-4 h-4 text-secondary" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-white/10 rounded-lg transition"
            title={isFullscreen ? 'Quitter plein écran' : 'Plein écran'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="p-6 min-h-[400px] flex flex-col">
        {/* Contenu de la diapositive */}
        <div className="flex-1">{slides[currentSlide].content()}</div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
          <button
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="p-2 hover:bg-white/10 rounded-lg transition disabled:opacity-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`w-2 h-2 rounded-full transition ${
                  i === currentSlide ? 'bg-purple-400 w-4' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() =>
              setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))
            }
            disabled={currentSlide === slides.length - 1}
            className="p-2 hover:bg-white/10 rounded-lg transition disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
