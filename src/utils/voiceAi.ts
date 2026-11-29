import { LanguageCode } from '../types';
import { INDIA_LANGUAGES } from '../data/translations';

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const idx = reader.result.indexOf(',');
        resolve(idx >= 0 ? reader.result.slice(idx + 1) : reader.result);
      } else {
        reject(new Error('Failed to read recorded audio.'));
      }
    };
    reader.onerror = () => reject(new Error('Audio read error.'));
    reader.readAsDataURL(blob);
  });
}

export async function transcribeAudioBlob(
  blob: Blob,
  language: LanguageCode
): Promise<string> {
  const audioBase64 = await blobToBase64(blob);
  const res = await fetch('/api/ai/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64,
      mimeType: blob.type || 'audio/webm',
      language,
    }),
  });
  const raw = await res.text();
  let data: { transcript?: string; error?: string } = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = {};
  }
  if (!res.ok || !data.transcript) {
    throw new Error(data.error || 'Could not transcribe voice input.');
  }
  return data.transcript;
}

export async function requestTtsAudio(
  text: string,
  language: LanguageCode
): Promise<{ audioBase64: string; mimeType: string }> {
  const res = await fetch('/api/ai/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  const raw = await res.text();
  let data: { audioBase64?: string; mimeType?: string; error?: string } = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = {};
  }
  if (!res.ok || !data.audioBase64) {
    throw new Error(data.error || 'Unable to generate spoken audio.');
  }
  return {
    audioBase64: data.audioBase64,
    mimeType: data.mimeType || 'audio/wav',
  };
}

export function speakWithBrowserFallback(
  text: string,
  language: LanguageCode,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const clean = text.replace(/[*_`#>-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const utter = new SpeechSynthesisUtterance(clean);
  const langMeta = INDIA_LANGUAGES.find((l) => l.code === language) || INDIA_LANGUAGES[0];
  utter.lang = langMeta.speechLocale;
  utter.rate = 0.96;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopBrowserSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
