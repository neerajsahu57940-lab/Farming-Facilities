import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Loader2,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { LanguageCode, PageId } from '../types';
import { INDIA_LANGUAGES } from '../data/translations';
import {
  fetchAiJsonWithRetry,
  requestTtsAudio,
  speakWithBrowserFallback,
  stopBrowserSpeech,
  transcribeAudioBlob,
} from '../utils/voiceAi';

interface VoiceTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface VoiceAiAssistantProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  language: LanguageCode;
  location: string;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
  onNavigate?: (page: PageId) => void;
}

const VOICE_SAMPLES = [
  'Nano Urea ko gehu aur dhan me kitne ml aur kis stage par spray kare?',
  'Azoxystrobin + Tebuconazole fungicide ki 16 litre pump me exact dose kya hai?',
  '7-foot Rotavator aur Happy Seeder chalane ka sahi tarika aur depth kya hai?',
  '1-acre Drip Irrigation kit me venturi se khaad dene ka step-by-step tarika bataiye',
];

export const VoiceAiAssistant: React.FC<VoiceAiAssistantProps> = ({
  isOpen,
  onOpen,
  onClose,
  language,
  location,
  initialPrompt,
  onConsumeInitialPrompt,
  onNavigate,
}) => {
  const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];

  const [turns, setTurns] = useState<VoiceTurn[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Namaste! Main aapka KrishiConnect Voice AI Assistant hoon (${location}). Aap mic dabakar koi bhi fasal, dawai, khaad ya machine ke baare me pooch sakte hain — main aapko poori step-by-step jaankari bolkar aur likhkar doonga.`,
    },
  ]);
  const [question, setQuestion] = useState('');
  const [detailedMode, setDetailedMode] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [loadingReply, setLoadingReply] = useState(false);
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const [ttsLoadingId, setTtsLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, loadingReply, transcribing]);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);

  // Clean up audio & stream on unmount or close
  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    stopBrowserSpeech();
    setSpeakingTurnId(null);
  };

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const playTurnAudio = async (turn: VoiceTurn) => {
    if (speakingTurnId === turn.id) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    setTtsLoadingId(turn.id);
    try {
      const { audioBase64, mimeType } = await requestTtsAudio(turn.text, language);
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      setSpeakingTurnId(turn.id);
      setTtsLoadingId(null);
      audio.onended = () => {
        setSpeakingTurnId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingTurnId(null);
        audioRef.current = null;
      };
      await audio.play().catch(() => {
        // Fallback if autoplay blocked
        const ok = speakWithBrowserFallback(turn.text, language, () => setSpeakingTurnId(null));
        if (!ok) setSpeakingTurnId(null);
      });
    } catch {
      setTtsLoadingId(null);
      setSpeakingTurnId(turn.id);
      const ok = speakWithBrowserFallback(turn.text, language, () => setSpeakingTurnId(null));
      if (!ok) setSpeakingTurnId(null);
    }
  };

  const askDetailedQuestion = async (rawQuery: string, isRetry = false) => {
    const clean = rawQuery.trim();
    if (!clean || loadingReply) return;

    const historyForApi = turns
      .filter((t) => t.id !== 'welcome')
      .slice(-6)
      .map((t) => ({ role: t.role, text: t.text }));

    if (!isRetry) {
      const userTurn: VoiceTurn = { id: `u-${Date.now()}`, role: 'user', text: clean };
      setTurns((prev) => [...prev, userTurn]);
      setQuestion('');
    }
    setLoadingReply(true);
    setError(null);
    setLastFailedQuestion(null);

    try {
      const { ok, data } = await fetchAiJsonWithRetry<{ reply?: string; error?: string }>(
        '/api/ai/chat',
        {
          message: clean,
          history: historyForApi,
          language,
          location,
          cropContext: 'Crops, Crop Medicines, Fertilizers & Farm Machinery',
          detailed: detailedMode,
        }
      );

      if (!ok || !data.reply) {
        setLastFailedQuestion(clean);
        setError(data.error || 'Could not get detailed explanation right now.');
        return;
      }

      const modelTurn: VoiceTurn = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      setTurns((prev) => [...prev, modelTurn]);

      if (autoSpeak) {
        void playTurnAudio(modelTurn);
      }
    } catch {
      setLastFailedQuestion(clean);
      setError('Network issue while contacting KrishiConnect Voice AI.');
    } finally {
      setLoadingReply(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialPrompt) {
      const p = initialPrompt;
      onConsumeInitialPrompt?.();
      void askDetailedQuestion(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  const startVoiceRecording = async () => {
    if (recording || transcribing || loadingReply) return;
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
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          mediaRecorderRef.current = null;

          if (blob.size < 400) {
            setError('Recording too short. Please tap the mic and speak your question clearly.');
            return;
          }

          setTranscribing(true);
          try {
            const transcript = await transcribeAudioBlob(blob, language);
            setQuestion(transcript);
            await askDetailedQuestion(transcript);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to transcribe spoken audio.');
          } finally {
            setTranscribing(false);
          }
        };

        setRecordSeconds(0);
        setRecording(true);
        recorder.start();
        return;
      } catch {
        // Fall through to Web Speech API fallback if getUserMedia fails
      }
    }

    // Fallback to browser SpeechRecognition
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
      setError('Microphone access is unavailable here. Please type your question below.');
      return;
    }
    try {
      const r = new Rec();
      r.lang = langMeta.speechLocale;
      setRecording(true);
      r.onresult = (e) => {
        const spoken = e.results[0]?.[0]?.transcript || '';
        setRecording(false);
        if (spoken) {
          void askDetailedQuestion(spoken);
        }
      };
      r.onerror = () => {
        setRecording(false);
        setError('Could not capture voice input. Check microphone permissions or type below.');
      };
      r.onend = () => setRecording(false);
      r.start();
    } catch {
      setRecording(false);
      setError('Could not start voice capture.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <>
      {/* Desktop/Tablet Floating Voice Trigger (hidden on < md where it lives in the mobile bottom bar) */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open Voice AI Agronomy Assistant"
          className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 px-4 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm shadow-xl border border-white/15 transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
            <Mic className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap">Ask Voice AI</span>
        </button>
      )}

      {/* Voice Detailed Explanation Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-lg h-full flex flex-col border-l border-[#DCE4D7] shadow-2xl">
            {/* Header */}
            <div className="px-5 py-4 bg-[#132217] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-base truncate">
                    KrishiConnect Voice AI
                  </h2>
                  <p className="text-[11px] text-[#BBF7D0] truncate">
                    {langMeta.nativeName} · {location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onClose();
                }}
                aria-label="Close Voice AI Drawer"
                className="p-1.5 rounded-lg hover:bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Controls */}
            <div className="px-5 py-2.5 bg-[#FAFAF7] border-b border-[#E8EFE4] flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 font-semibold text-[#132217] cursor-pointer">
                <input
                  type="checkbox"
                  checked={detailedMode}
                  onChange={(e) => setDetailedMode(e.target.checked)}
                  className="accent-[#15803D]"
                />
                <BookOpen className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Detailed Explanation</span>
              </label>

              <label className="inline-flex items-center gap-1.5 font-semibold text-[#132217] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAutoSpeak(next);
                    if (!next) stopAllAudio();
                  }}
                  className="accent-[#15803D]"
                />
                <Volume2 className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Auto-Speak Answer</span>
              </label>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-[#F7FAF5]">
              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      turn.role === 'user'
                        ? 'bg-[#15803D] text-white'
                        : 'bg-white text-[#132217] border border-[#DCE4D7] shadow-xs'
                    }`}
                  >
                    <p>{turn.text}</p>
                    {turn.role === 'model' && (
                      <div className="mt-2.5 pt-2 border-t border-[#E8EFE4] flex items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-[#5A6B5F] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#15803D]" />
                          Detailed Voice Guide
                        </span>
                        <button
                          type="button"
                          onClick={() => playTurnAudio(turn)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF3E8] hover:bg-[#DCEAD7] text-[#15803D] text-[11px] font-semibold cursor-pointer"
                        >
                          {ttsLoadingId === turn.id ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" /> Preparing Audio...
                            </>
                          ) : speakingTurnId === turn.id ? (
                            <>
                              <VolumeX className="w-3 h-3" /> Stop Voice
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" /> Listen Explanation
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {turns.length === 1 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-[#5A6B5F]">
                    Tap a topic or press the Mic button to ask by voice:
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {VOICE_SAMPLES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => askDetailedQuestion(sample)}
                        className="text-left p-2.5 rounded-xl bg-white border border-[#DCE4D7] hover:border-[#15803D] text-xs text-[#2F3F34] transition-colors cursor-pointer"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(transcribing || loadingReply) && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-2xl bg-white border border-[#DCE4D7] flex items-center gap-2 text-xs text-[#3D4E42]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#15803D]" />
                    <span>
                      {transcribing
                        ? 'Converting your voice into text...'
                        : 'Preparing detailed step-by-step explanation...'}
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
                  <span>{error}</span>
                  {lastFailedQuestion && (
                    <button
                      type="button"
                      onClick={() => void askDetailedQuestion(lastFailedQuestion, true)}
                      className="px-2.5 py-1 rounded-lg bg-red-700 text-white font-semibold shrink-0 cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Voice Action Deck + Input */}
            <div className="p-4 border-t border-[#DCE4D7] bg-white space-y-3">
              {/* Big Farmer-Friendly Tap-to-Speak Bar */}
              <div className="flex items-center justify-between gap-3">
                {recording ? (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="flex-1 inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>
                      Stop &amp; Ask ({Math.floor(recordSeconds / 60)}:
                      {String(recordSeconds % 60).padStart(2, '0')})
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={transcribing || loadingReply}
                    onClick={startVoiceRecording}
                    className="flex-1 inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Tap &amp; Speak Your Question</span>
                  </button>
                )}

                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('ai-assistant');
                    }}
                    className="px-3 py-3 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] hover:bg-[#F2F5F0] text-xs font-semibold text-[#132217] whitespace-nowrap"
                  >
                    Full Page
                  </button>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askDetailedQuestion(question);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Or type any question (medicine, tractor, crop)..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DCE4D7] bg-[#FAFAF7] text-xs sm:text-sm outline-none focus:border-[#15803D]"
                />
                <button
                  type="submit"
                  disabled={loadingReply || transcribing || !question.trim()}
                  aria-label="Send farming question"
                  className="p-2.5 rounded-xl bg-[#132217] hover:bg-[#1F3525] disabled:opacity-45 text-white cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
