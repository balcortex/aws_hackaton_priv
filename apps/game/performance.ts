import lines from "./breakfast.json";
import timing from "./clips/timing.json";
import type { Clip } from "./lines";

// Set the live region once. During speech only the presentation classes change.
export function showCaption(keys: readonly Clip[]) {
  const target = document.querySelector(".bubble > span");
  if (!target) return;
  const text = document.createDocumentFragment();
  keys.forEach((key, i) => {
    if (i) text.append(" ");
    for (const part of lines[key].split(/(\[[^\]]+\])/)) {
      const english = part.startsWith("[");
      const content = english ? part.slice(1, -1) : part;
      for (const token of content.split(/(\p{L}+)/u)) {
        if (!token) continue;
        if (!/\p{L}/u.test(token)) {
          text.append(token);
          continue;
        }
        const word = document.createElement("b");
        word.lang = english ? "en-US" : "es-MX";
        word.dataset.clip = key;
        word.textContent = token;
        text.append(word);
      }
    }
  });
  target.replaceChildren(text);
}

const mouths: Record<string, string> = {
  sil: "closed",
  p: "closed",
  B: "closed",
  a: "open",
  o: "round",
  u: "round",
  r: "round",
  e: "wide",
  i: "wide",
  J: "wide",
  f: "narrow",
  s: "narrow",
  S: "narrow",
  T: "narrow",
};

// Read the audio position rather than accumulating timer delays. A slow frame
// or a seek should immediately show the current word and mouth position.
export function poseAt(key: Clip, ms: number) {
  const { words, visemes } = timing[key];
  let onset = -1;
  for (const time of words) {
    if (time > ms) break;
    onset = time;
  }
  let sound = "sil";
  for (const [time, value] of visemes) {
    if (Number(time) > ms) break;
    sound = String(value);
  }
  return {
    onset: sound === "sil" ? -1 : onset,
    mouth: mouths[sound] ?? "small",
  };
}

export function perform(key: Clip, checksum: string, seconds: () => number) {
  const track = timing[key];
  const pet = document.querySelector<SVGElement>(
    ".pet .pipo, .memory-pet .pipo",
  );
  if (!pet || !track || track.sha256 !== checksum) return () => {};
  const words = document.querySelectorAll<HTMLElement>(
    '.bubble [data-clip="' + key + '"]',
  );
  // A Find or Feed prompt must never reveal the correct choice.
  const object =
    track.mood === "teaching"
      ? document.querySelector(
          ".discover .choices .object, .repeat .choices .object",
        )
      : null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let previous = -1;
  pet.dataset.mood = track.mood;
  const update = () => {
    const { onset, mouth } = poseAt(key, seconds() * 1000);
    if (pet.dataset.mouth !== mouth) pet.dataset.mouth = mouth;
    if (onset !== previous) {
      previous = onset;
      let learning = false;
      words.forEach((word, i) => {
        const active = track.words[i] === onset;
        word.classList.toggle("spoken", active);
        if (active && word.lang === "en-US") learning = true;
      });
      object?.classList.toggle("named", learning);
      pet.classList.toggle(
        "accent",
        learning || (track.mood === "happy" && onset === track.words[0]),
      );
    }
    frame = requestAnimationFrame(update);
  };
  const reset = () => {
    cancelAnimationFrame(frame);
    previous = -1;
    words.forEach((word) => word.classList.remove("spoken"));
    object?.classList.remove("named");
    pet.classList.remove("accent");
    delete pet.dataset.mouth;
  };
  const syncMotion = () => {
    reset();
    if (!reduced.matches) update();
  };
  reduced.addEventListener("change", syncMotion);
  syncMotion();
  return () => {
    reduced.removeEventListener("change", syncMotion);
    reset();
    delete pet.dataset.mood;
  };
}
