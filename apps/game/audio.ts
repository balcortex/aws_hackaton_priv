import { Howl } from "howler";
import { perform } from "./performance";
import type { Clip } from "./lines";
import lines from "./breakfast.json";
import manifest from "./clips/manifest.json";
import timing from "./clips/timing.json";
import type { Food } from "./state";

const files = import.meta.glob<string>("./clips/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});
let cancel: (() => void) | undefined;
export const isSpeaking = () => Boolean(cancel);

export function silence() {
  const stop = cancel;
  cancel = undefined;
  stop?.();
  document.body.classList.remove("talk");
}

// The only fallback input is the same catalog entry, never text from the DOM.
function browserVoice(key: Clip, done: () => void, wordOnly = false) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
    return done();
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const stop = () => {
    clearTimeout(timer);
    synth.cancel();
  };
  const finish = () => {
    if (cancel !== stop) return;
    cancel = undefined;
    stop();
    done();
  };
  const timer = window.setTimeout(finish, 15000);
  cancel = stop;
  const parts = lines[key]
    .split(/(\[[^\]]+\])/)
    .filter((s) => /\p{L}/u.test(s) && (!wordOnly || s.startsWith("[")));
  for (const [i, part] of parts.entries()) {
    const english = part.startsWith("[");
    const speech = new SpeechSynthesisUtterance(
      english ? part.slice(1, -1) : part,
    );
    speech.lang = english ? "en-US" : "es-MX";
    speech.voice =
      voices.find((v) => v.lang === speech.lang) ??
      voices.find((v) => v.lang.startsWith(speech.lang.slice(0, 2))) ??
      null;
    speech.rate = 0.86;
    speech.pitch = 1.14;
    speech.onstart = () => {
      if (cancel === stop) document.body.classList.add("talk");
    };
    if (i === parts.length - 1) speech.onend = finish;
    speech.onerror = finish;
    synth.speak(speech);
  }
}

export function sayFood(word: Food, english: boolean, muted: boolean) {
  say([english ? `discover-${word}` : word], muted, english);
}

export function say(keys: readonly Clip[], muted: boolean, wordOnly = false) {
  silence();
  if (muted || document.hidden) return;
  let position = 0;
  function next() {
    document.body.classList.remove("talk");
    if (position >= keys.length || document.hidden) return;
    const key = keys[position++];
    const src = files[`./clips/${key}.mp3`];
    const track = timing[key];
    const offset = track.words.at(-1);
    const end = Number(track.visemes.at(-1)?.[0]);
    const sprite =
      wordOnly &&
      track.sha256 === manifest[key]?.sha256 &&
      offset !== undefined &&
      end > offset
        ? {
            word: [Math.max(0, offset - 25), end - offset + 65] as [
              number,
              number,
            ],
          }
        : undefined;
    if (!src || manifest[key]?.line !== lines[key])
      return browserVoice(key, next, wordOnly);
    if (wordOnly && !sprite) return browserVoice(key, next, true);

    let endPerformance: (() => void) | undefined;
    const stop = () => {
      clearTimeout(timer);
      endPerformance?.();
      clip.unload();
    };
    const finish = (fallback: boolean) => {
      // A late load, error or end from an old scene must not start more speech.
      if (cancel !== stop) return;
      cancel = undefined;
      stop();
      if (fallback) browserVoice(key, next, wordOnly);
      else next();
    };
    const clip = new Howl({
      src: [src],
      sprite,
      preload: false,
      onplay: () => {
        if (cancel !== stop) return;
        clearTimeout(timer);
        document.body.classList.add("talk");
        endPerformance = perform(key, manifest[key].sha256, () => clip.seek());
      },
      onend: () => finish(false),
      onloaderror: () => finish(true),
      onplayerror: () => finish(true),
    });
    const timer = window.setTimeout(() => finish(true), 3500);
    cancel = stop;
    clip.load();
    clip.play(sprite ? "word" : undefined);
  }
  next();
}
