import { colors, nouns } from "./explore";

type BrowserSpeechResult = {
  isFinal: boolean;
  0: { transcript: string; confidence: number };
};
type BrowserSpeechEvent = {
  results: ArrayLike<BrowserSpeechResult>;
};
type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type BrowserSpeechCtor = new () => BrowserSpeechRecognition;

const nativeCtor = (): BrowserSpeechCtor | undefined => {
  const w = window as unknown as {
    SpeechRecognition?: BrowserSpeechCtor;
    webkitSpeechRecognition?: BrowserSpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

let stopCurrent: (() => void) | undefined;

export const voiceSupported = () => !!nativeCtor();
export const voiceEnabled = () => !!nativeCtor();
export const isListening = () => !!stopCurrent;
export function stopListening() {
  stopCurrent?.();
}
export function revokeVoice() {
  stopListening();
}
export async function prepareVoice() {
  if (!voiceSupported()) throw new Error("Voice unavailable");
}

const normalize = (text: string) =>
  text
    .toLocaleLowerCase("es-MX")
    .trim()
    .replace(/[.?!,¿¡]/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const words = new Map<string, string>();
const englishNouns = new Map<string, { id: string; word: string }>();
for (const [id, [, single, plural, enPlural]] of Object.entries(nouns)) {
  words.set(normalize(single), id);
  words.set(normalize(plural.replace(/^(las|los) /, "")), id);
  englishNouns.set(normalize(id), { id, word: id });
  englishNouns.set(normalize(enPlural), { id, word: enPlural });
}

// Map English choice words (colors, numbers, yes) to their normalized Spanish choice label.
const englishChoices = new Map<string, { target: string; word: string }>([
  ["yes", { target: "si", word: "yes" }],
  ["one", { target: "uno", word: "one" }],
  ["two", { target: "dos", word: "two" }],
  ["three", { target: "tres", word: "three" }],
  ["four", { target: "cuatro", word: "four" }],
  ["five", { target: "cinco", word: "five" }],
  ...Object.entries(colors).map(
    ([en, [es]]) => [normalize(en), { target: normalize(es), word: en }] as const,
  ),
]);

// Common Spanish-ASR phonetic spellings when Chrome es-MX hears a child say an English word.
const englishPhonetics: Record<string, string> = {
  ies: "yes",
  yes: "yes",
  uan: "one",
  wan: "one",
  tu: "two",
  tri: "three",
  for: "four",
  faiv: "five",
  faif: "five",
  blu: "blue",
  grin: "green",
  yelo: "yellow",
  yelou: "yellow",
  red: "red",
  pink: "pink",
  perpol: "purple",
  purpol: "purple",
  oranch: "orange",
  kat: "cat",
  dog: "dog",
  rabit: "rabbit",
  turtel: "turtle",
  frog: "frog",
  weil: "whale",
  laion: "lion",
  chik: "chick",
  aple: "apple",
  apol: "apple",
  greip: "grape",
  pir: "pear",
  pich: "peach",
};

// Digit aliases because browser SpeechRecognition often returns "1".."5" for "uno".."cinco".
const digitAliases: Record<string, string> = {
  "1": "uno",
  "2": "dos",
  "3": "tres",
  "4": "cuatro",
  "5": "cinco",
  un: "uno",
  una: "uno",
};

export type VoiceIntent =
  | { index: number; lang: "es" | "en"; word: string }
  | { id: string; lang: "es" | "en"; word: string };

export function matchWord(
  text: string,
  confidence: number,
  choices: string[],
): VoiceIntent | undefined {
  if (!Number.isFinite(confidence) || confidence < 0.55) return;
  const raw = normalize(text);
  const word = digitAliases[raw] ?? raw;
  if (!/^[a-zñü]+$/u.test(word)) return;
  const normalizedChoices = choices.map((option) => normalize(option));

  // 1. Check English choice match (e.g. "blue", "five", "yes", or an English animal/fruit choice)
  const canonicalEn = englishPhonetics[word] ?? word;
  const enChoice = englishChoices.get(canonicalEn);
  if (enChoice) {
    const idx = normalizedChoices.indexOf(enChoice.target);
    if (idx >= 0) return { index: idx, lang: "en", word: enChoice.word };
  }
  const enNoun = englishNouns.get(canonicalEn);
  if (enNoun) {
    const esLabel = normalize(nouns[enNoun.id][1]);
    const idx = normalizedChoices.indexOf(esLabel);
    if (idx >= 0) return { index: idx, lang: "en", word: enNoun.word };
    return { id: enNoun.id, lang: "en", word: enNoun.word };
  }

  // 2. Check Spanish choice match
  const index = normalizedChoices.indexOf(word);
  if (index >= 0) return { index, lang: "es", word };

  // 3. Check Spanish noun match
  const id = words.get(word);
  if (id) return { id, lang: "es", word };
}

export function matchPhrase(text: string, choices: string[]) {
  const tokens = text.split(/\s+/).filter(Boolean);
  for (let i = tokens.length - 1; i >= 0; i--) {
    const hit = matchWord(tokens[i], 1, choices);
    if (hit) return hit;
  }
}

export function listen(
  button: HTMLButtonElement,
  choices: string[],
  done: (intent?: VoiceIntent, denied?: boolean) => void,
  durationMs = 10000,
) {
  stopListening();
  const Ctor = nativeCtor();
  if (document.hidden || !Ctor) return;
  let rec: BrowserSpeechRecognition | undefined;
  let timer = 0,
    settle = 0;
  let lastPartial = "";
  const stop = () => {
    if (stopCurrent !== stop) return;
    stopCurrent = undefined;
    clearTimeout(timer);
    clearTimeout(settle);
    window.removeEventListener("pagehide", stop);
    document.removeEventListener("visibilitychange", stop);
    if (rec) {
      rec.onstart = rec.onresult = rec.onerror = rec.onend = null;
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
      rec = undefined;
    }
    button.removeAttribute("data-voice");
    button.setAttribute("aria-label", "Activar micrófono");
  };
  const finish = (intent?: VoiceIntent, denied = false) => {
    if (stopCurrent !== stop) return;
    stop();
    done(intent, denied);
  };
  stopCurrent = stop;
  button.dataset.voice = "asking";
  button.setAttribute("aria-label", "Detener micrófono");
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", stop);
  timer = window.setTimeout(() => finish(), durationMs + 4000);

  try {
    rec = new Ctor();
    rec.lang = "es-MX";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 3;
    rec.onstart = () => {
      if (stopCurrent !== stop) return;
      button.dataset.voice = "listening";
      clearTimeout(timer);
      timer = window.setTimeout(() => finish(), durationMs);
    };
    rec.onresult = (event) => {
      if (stopCurrent !== stop) return;
      let transcript = "";
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        transcript += " " + (event.results[i][0]?.transcript ?? "");
        if (event.results[i].isFinal) isFinal = true;
      }
      const hit = matchPhrase(transcript.trim(), choices);
      if (hit) {
        if (isFinal) {
          finish(hit);
          return;
        }
        const key = JSON.stringify(hit);
        if (key === lastPartial) {
          finish(hit);
          return;
        }
        lastPartial = key;
        clearTimeout(settle);
        settle = window.setTimeout(() => finish(hit), 220);
      } else if (isFinal) {
        finish();
      }
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        finish(undefined, true);
      } else {
        finish();
      }
    };
    rec.onend = () => finish();
    rec.start();
  } catch {
    finish();
  }
}
