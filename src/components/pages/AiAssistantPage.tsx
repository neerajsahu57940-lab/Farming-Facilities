import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Bot,
  Mic,
  Send,
  Volume2,
  VolumeX,
  Loader2,
  Sprout,
} from 'lucide-react';
import { LanguageCode, PageId } from '../../types';
import { INDIA_LANGUAGES } from '../../data/translations';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface AiAssistantPageProps {
  language: LanguageCode;
  location: string;
  onNavigate: (page: PageId) => void;
}

const QUICK_PROMPTS = [
  'What is the ideal NPK fertilizer schedule per acre for irrigated Wheat?',
  'How do I control whitefly and leaf curl in cotton without harming pollinators?',
  'When should I apply Nano Urea via drone for paddy crop?',
  'Suggest a profitable 3-crop rotation plan for black cotton soil in Madhya Pradesh.',
];

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({
  language,
  location,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Namaste! I am your KrishiConnect AI Agronomy Assistant (${location}). Ask me about sowing dates, NPK dosage per acre, pest thresholds, drip irrigation, or government scheme guidance.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [cropContext, setCropContext] = useState('Wheat / General');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          language,
          location,
          cropContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to reach AI assistant.');
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `m-${Date.now()}`, role: 'model', text: data.reply },
        ]);
      }
    } catch {
      setError('Network error while connecting to the KrishiConnect AI server.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setError('Browser voice dictation is unavailable here. Please type your farming question.');
      return;
    }
    try {
      const r = new Rec();
      const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];
      r.lang = langMeta.speechLocale;
      setIsListening(true);
      r.onresult = (e) => {
        const spoken = e.results[0]?.[0]?.transcript || '';
        if (spoken) setInput(spoken);
      };
      r.onerror = () => setIsListening(false);
      r.onend = () => setIsListening(false);
      r.start();
    } catch {
      setIsListening(false);
    }
  };

  const toggleSpeak = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg.text);
    const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];
    utter.lang = langMeta.speechLocale;
    utter.onend = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8 pb-24">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Controls */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#DCE4D7] rounded-2xl p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-9 h-9 rounded-xl bg-[#EBF3E8] text-[#15803D] flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </span>
              <div>
                <h1 className="font-display font-bold text-xl text-[#132217]">AI Farming Assistant</h1>
                <p className="text-xs text-[#5A6B5F]">Live Gemini Agronomy · Voice Enabled</p>
              </div>
            </div>
            <p className="text-xs text-[#47544B] leading-relaxed mt-2">
              Get tailored guidance on crop nutrition, spray dosages, water management, and soil preparation in your selected language.
            </p>

            <div className="mt-4 pt-4 border-t border-[#E8EFE4] space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#2F3F34] mb-1">
                  Active Crop Context
                </label>
                <select
                  value={cropContext}
                  onChange={(e) => setCropContext(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] text-xs font-medium bg-[#FAFAF7]"
                >
                  <option>Wheat / General</option>
                  <option>Paddy (Rice)</option>
                  <option>Cotton</option>
                  <option>Soybean</option>
                  <option>Onion / Tomato Vegetables</option>
                  <option>Sugarcane</option>
                  <option>Dairy &amp; Fodder</option>
                </select>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2F3F34] mb-2">Sample Agronomy Prompts</p>
                <div className="space-y-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="w-full text-left p-2.5 rounded-lg border border-[#E8EFE4] hover:border-[#15803D] hover:bg-[#F7FAF5] text-xs text-[#2F3F34] transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F2F5F0] border border-[#DCE4D7] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#132217]">Have a damaged leaf photo?</p>
              <p className="text-[11px] text-[#5A6B5F]">Run visual pathology scan instead.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('disease-detection')}
              className="px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
            >
              Leaf Scan
            </button>
          </div>
        </aside>

        {/* Chat Workspace */}
        <div className="lg:col-span-8 bg-white border border-[#DCE4D7] rounded-2xl flex flex-col h-[620px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EFE4] bg-[#FAFAF7] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#47544B]">
              <Sprout className="w-4 h-4 text-[#15803D]" />
              <span>Region: {location}</span>
              <span aria-hidden="true">·</span>
              <span>Crop: {cropContext}</span>
            </div>
            <span className="text-[11px] font-mono text-[#15803D] font-semibold">gemini-4-hydrogen</span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#F2F5F0] text-[#132217] border border-[#DCE4D7]'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.role === 'model' && (
                    <div className="mt-2 pt-2 border-t border-[#DCE4D7]/70 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleSpeak(m)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3D4E42] hover:text-[#15803D]"
                      >
                        {speakingId === m.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" /> Stop Audio
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" /> Listen
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-[#F2F5F0] border border-[#DCE4D7] flex items-center gap-2 text-xs text-[#47544B]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#15803D]" />
                  <span>Analyzing agronomy guidance...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-[#E8EFE4] bg-[#FAFAF7] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Speak Farming Question"
              className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                isListening
                  ? 'bg-[#B45309] text-white border-[#B45309]'
                  : 'bg-white text-[#15803D] border-[#DCE4D7] hover:bg-[#F2F5F0]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crop spacing, disease symptoms, dosage, or schemes..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-white text-sm outline-none focus:border-[#15803D]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
