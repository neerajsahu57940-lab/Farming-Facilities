import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Bot,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  Loader2,
  Sprout,
  BookOpen,
} from 'lucide-react';
import { LanguageCode, PageId } from '../../types';
import { INDIA_LANGUAGES } from '../../data/translations';
import {
  fetchAiJsonWithRetry,
  requestTtsAudio,
  speakWithBrowserFallback,
  stopBrowserSpeech,
  transcribeAudioBlob,
} from '../../utils/voiceAi';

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
  'When and how should I spray Nano Urea (500 ml) per acre or via drone for paddy?',
  'Explain 7-foot Rotavator + Happy Seeder sowing depth and tractor RPM settings.',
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
      text: `Namaste! I am your KrishiConnect Voice & Agronomy Assistant (${location}). Speak or type any question about crops, crop medicines, fertilizers, or machinery — I will give you a detailed step-by-step explanation and can read it aloud in your language.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [cropContext, setCropContext] = useState('Wheat / General');
  const [detailedMode, setDetailedMode] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsLoadingId, setTtsLoadingId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, transcribing]);

  useEffect(() => {
    if (!isListening) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isListening]);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    stopBrowserSpeech();
    setSpeakingId(null);
  };

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const playMessageAudio = async (msg: ChatMessage) => {
    if (speakingId === msg.id) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    setTtsLoadingId(msg.id);
    try {
      const { audioBase64, mimeType } = await requestTtsAudio(msg.text, language);
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      setSpeakingId(msg.id);
      setTtsLoadingId(null);
      audio.onended = () => {
        setSpeakingId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingId(null);
        audioRef.current = null;
      };
      await audio.play().catch(() => {
        const ok = speakWithBrowserFallback(msg.text, language, () => setSpeakingId(null));
        if (!ok) setSpeakingId(null);
      });
    } catch {
      setTtsLoadingId(null);
      setSpeakingId(msg.id);
      const ok = speakWithBrowserFallback(msg.text, language, () => setSpeakingId(null));
      if (!ok) setSpeakingId(null);
    }
  };

  const sendMessage = async (textToSend?: string, isRetry = false) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    if (!isRetry) {
      const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: clean };
      setMessages((prev) => [...prev, userMsg]);
      if (!textToSend) setInput('');
    }
    setLoading(true);
    setError(null);
    setLastFailedQuestion(null);

    try {
      const { ok, data } = await fetchAiJsonWithRetry<{ error?: string; reply?: string }>(
        '/api/ai/chat',
        {
          message: clean,
          history: historyForApi,
          language,
          location,
          cropContext,
          detailed: detailedMode,
        }
      );

      if (!ok || !data.reply) {
        setLastFailedQuestion(clean);
        setError(data?.error || 'Unable to reach AI assistant.');
      } else {
        const modelMsg: ChatMessage = {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
        };
        setMessages((prev) => [...prev, modelMsg]);
        if (autoSpeak) {
          void playMessageAudio(modelMsg);
        }
      }
    } catch {
      setLastFailedQuestion(clean);
      setError('Network error while connecting to the KrishiConnect AI server.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    stopAllAudio();
    setError(null);

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          stream.getTracks().forEach((tr) => tr.stop());
          streamRef.current = null;
          mediaRecorderRef.current = null;

          if (blob.size < 400) {
            setError('Recording too short. Tap the mic and speak clearly.');
            return;
          }

          setTranscribing(true);
          try {
            const transcript = await transcribeAudioBlob(blob, language);
            setInput(transcript);
            await sendMessage(transcript);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to transcribe spoken audio.');
          } finally {
            setTranscribing(false);
          }
        };

        setRecordSeconds(0);
        setIsListening(true);
        recorder.start();
        return;
      } catch {
        // Fall through to Web SpeechRecognition
      }
    }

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
      setError('Voice recording is unavailable here. Please type your farming question.');
      return;
    }
    try {
      const r = new Rec();
      const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];
      r.lang = langMeta.speechLocale;
      setIsListening(true);
      r.onresult = (e) => {
        const spoken = e.results[0]?.[0]?.transcript || '';
        setIsListening(false);
        if (spoken) {
          void sendMessage(spoken);
        }
      };
      r.onerror = () => setIsListening(false);
      r.onend = () => setIsListening(false);
      r.start();
    } catch {
      setIsListening(false);
    }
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
                <p className="text-xs text-[#5A6B5F]">Voice-First Detailed Agronomy</p>
              </div>
            </div>
            <p className="text-xs text-[#47544B] leading-relaxed mt-2">
              Tap the mic and ask in any Indian language for detailed step-by-step dosages, machine setup, and spoken explanations.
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
                  <option>Farm Machinery &amp; Sprayers</option>
                  <option>Dairy &amp; Fodder</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E8EFE4] space-y-2 text-xs">
                <label className="flex items-center justify-between cursor-pointer font-semibold text-[#132217]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#15803D]" /> Detailed Explanation Mode
                  </span>
                  <input
                    type="checkbox"
                    checked={detailedMode}
                    onChange={(e) => setDetailedMode(e.target.checked)}
                    className="accent-[#15803D]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer font-semibold text-[#132217]">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#15803D]" /> Auto-Speak Replies Aloud
                  </span>
                  <input
                    type="checkbox"
                    checked={autoSpeak}
                    onChange={(e) => {
                      setAutoSpeak(e.target.checked);
                      if (!e.target.checked) stopAllAudio();
                    }}
                    className="accent-[#15803D]"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2F3F34] mb-2">Sample Agronomy Prompts</p>
                <div className="space-y-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="w-full text-left p-2.5 rounded-lg border border-[#E8EFE4] hover:border-[#15803D] hover:bg-[#F7FAF5] text-xs text-[#2F3F34] transition-colors cursor-pointer"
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
              className="px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Leaf Scan
            </button>
          </div>
        </aside>

        {/* Chat Workspace */}
        <div className="lg:col-span-8 bg-white border border-[#DCE4D7] rounded-2xl flex flex-col h-[640px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EFE4] bg-[#FAFAF7] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#47544B]">
              <Sprout className="w-4 h-4 text-[#15803D]" />
              <span>Region: {location}</span>
              <span aria-hidden="true">·</span>
              <span>Crop: {cropContext}</span>
            </div>
            <span className="text-[11px] font-mono text-[#15803D] font-semibold">
              {detailedMode ? 'Detailed + Voice AI' : 'Quick Chat'}
            </span>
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
                        onClick={() => playMessageAudio(m)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3D4E42] hover:text-[#15803D] cursor-pointer"
                      >
                        {ttsLoadingId === m.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Preparing Voice...
                          </>
                        ) : speakingId === m.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" /> Stop Audio
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" /> Listen Explanation
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {(loading || transcribing) && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-[#F2F5F0] border border-[#DCE4D7] flex items-center gap-2 text-xs text-[#47544B]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#15803D]" />
                  <span>
                    {transcribing
                      ? 'Transcribing your voice question...'
                      : 'Preparing detailed agronomy explanation...'}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
                <span>{error}</span>
                {lastFailedQuestion && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedQuestion, true)}
                    className="px-3 py-1 rounded-lg bg-red-700 text-white font-semibold shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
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
              disabled={loading || transcribing}
              aria-label={isListening ? 'Stop Recording and Ask' : 'Speak Farming Question'}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border transition-colors shrink-0 text-xs font-semibold cursor-pointer ${
                isListening
                  ? 'bg-[#B45309] text-white border-[#B45309]'
                  : 'bg-white text-[#15803D] border-[#DCE4D7] hover:bg-[#F2F5F0]'
              }`}
            >
              {isListening ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {Math.floor(recordSeconds / 60)}:{String(recordSeconds % 60).padStart(2, '0')}
                  </span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span className="hidden sm:inline">Speak</span>
                </>
              )}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask by voice or text (medicine dose, machine setup, crop care)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-white text-sm outline-none focus:border-[#15803D]"
            />
            <button
              type="submit"
              disabled={loading || transcribing || !input.trim()}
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
