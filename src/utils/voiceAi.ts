import { LanguageCode } from '../types';
import { INDIA_LANGUAGES } from '../data/translations';

export async function fetchAiJsonWithRetry<T extends { error?: string }>(
  url: string,
  body: Record<string, unknown>,
  maxAttempts = 2
): Promise<{ ok: boolean; status: number; data: T }> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const raw = await res.text();
      let data = {} as T;
      try {
        data = JSON.parse(raw) as T;
      } catch {
        data = {} as T;
      }
      const isTransient = res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504;
      if (isTransient && attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 650));
        continue;
      }
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 650));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Network error contacting AI service.');
}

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
  const { ok, data } = await fetchAiJsonWithRetry<{ transcript?: string; error?: string }>(
    '/api/ai/transcribe',
    {
      audioBase64,
      mimeType: blob.type || 'audio/webm',
      language,
    }
  );
  if (!ok || !data.transcript) {
    throw new Error(data.error || 'Could not transcribe voice input.');
  }
  return data.transcript;
}

export async function requestTtsAudio(
  text: string,
  language: LanguageCode
): Promise<{ audioBase64: string; mimeType: string }> {
  const { ok, data } = await fetchAiJsonWithRetry<{
    audioBase64?: string;
    mimeType?: string;
    error?: string;
  }>('/api/ai/tts', { text, language });
  if (!ok || !data.audioBase64) {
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
