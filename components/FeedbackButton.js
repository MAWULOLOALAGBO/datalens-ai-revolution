import { useState } from 'react';
import { ThumbsUp, ThumbsDown, MessageCircle } from 'lucide-react';
import { learningMemory } from '../lib/ai/learningMemory';

export default function FeedbackButton({ question, response }) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const handleFeedback = (value) => {
    setRating(value);

    // Vérifier qu'on est côté client
    if (typeof window !== 'undefined') {
      learningMemory.recordFeedback(question, response, value, '');
    }

    setFeedbackSent(true);
    setShowFeedback(false);

    // Reset après 3 secondes
    setTimeout(() => setFeedbackSent(false), 3000);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowFeedback(!showFeedback)}
        className="text-xs text-secondary hover:text-primary transition flex items-center"
        disabled={feedbackSent}
      >
        <MessageCircle className="w-3 h-3 mr-1" />
        {feedbackSent ? 'Merci !' : 'Feedback'}
      </button>

      {showFeedback && !feedbackSent && (
        <div className="absolute bottom-full mb-2 right-0 bg-gray-800 rounded-lg p-2 shadow-xl flex space-x-2 z-50">
          <button
            onClick={() => handleFeedback(5)}
            className="p-1 hover:bg-green-600/20 rounded transition"
            title="Utile"
          >
            <ThumbsUp className="w-4 h-4 text-green-400" />
          </button>
          <button
            onClick={() => handleFeedback(1)}
            className="p-1 hover:bg-red-600/20 rounded transition"
            title="Pas utile"
          >
            <ThumbsDown className="w-4 h-4 text-red-400" />
          </button>
        </div>
      )}
    </div>
  );
}
