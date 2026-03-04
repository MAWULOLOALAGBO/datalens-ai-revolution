import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

export default function ChatInterface({ data, context, fileName }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `👋 Bonjour ! Je suis votre assistant IA spécialisé dans l'analyse de données. 
J'ai analysé votre fichier "${fileName}" avec **${
        data?.length || 0
      } lignes** et **${Object.keys(data?.[0] || {}).length} colonnes**.

Posez-moi n'importe quelle question en langage naturel, je comprendrai !`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: input,
          data: data || [],
          context: context || {},
          fileName: fileName || 'fichier',
        }),
      });

      const result = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            result.response || "Désolé, je n'ai pas pu traiter votre question.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: '❌ Erreur de communication avec le serveur.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
      {/* Header avec stats */}
      <div className="bg-gradient-to-r from-purple-600/30 to-blue-600/30 p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-semibold flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-yellow-400" />
            Assistant IA - Posez vos questions
          </h3>
          <div className="text-xs text-gray-300 bg-white/10 px-2 py-1 rounded-full">
            {data?.length || 0} lignes • {Object.keys(data?.[0] || {}).length}{' '}
            colonnes
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-600">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`flex items-start space-x-2 max-w-[85%] ${
                msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600'
                    : 'bg-gradient-to-br from-purple-500 to-purple-600'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>
              <div
                className={`p-4 rounded-2xl shadow-md ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-none'
                    : 'bg-gray-800/80 text-gray-100 rounded-tl-none'
                }`}
              >
                <div className="prose prose-invert max-w-none text-sm whitespace-pre-wrap">
                  {msg.content.split('\n').map((line, i) => {
                    if (line.trim().startsWith('-')) {
                      return (
                        <li key={i} className="ml-4 text-gray-200">
                          {line}
                        </li>
                      );
                    }
                    return (
                      <p key={i} className={i > 0 ? 'mt-2' : ''}>
                        {line}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800/80 p-4 rounded-2xl rounded-tl-none">
              <div className="flex space-x-2">
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0s' }}
                ></div>
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                ></div>
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.4s' }}
                ></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input avec suggestions */}
      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Posez votre question en langage naturel..."
            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {/* Suggestions de questions */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => setInput('Quelle est la moyenne des stocks ?')}
            className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1.5 rounded-full transition"
          >
            📊 Moyenne des stocks
          </button>
          <button
            onClick={() =>
              setInput('Quel est le produit avec le prix maximum ?')
            }
            className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1.5 rounded-full transition"
          >
            💰 Prix maximum
          </button>
          <button
            onClick={() => setInput('Y a-t-il des valeurs aberrantes ?')}
            className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1.5 rounded-full transition"
          >
            ⚠️ Anomalies
          </button>
          <button
            onClick={() =>
              setInput('Peux-tu résumer les tendances principales ?')
            }
            className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-3 py-1.5 rounded-full transition"
          >
            📈 Tendances
          </button>
        </div>
      </div>
    </div>
  );
}
