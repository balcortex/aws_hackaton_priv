import { picture } from "./items";
import { target, type Profile } from "./state";
import type { Clip } from "./lines";

// Nonverbal prompts. The named food art is shared with the actual tap targets.
const drawings = {
  find: `<path d="M69 72l31 31" stroke-width="24"/><path d="M69 72l31 31" stroke="#ffb635" stroke-width="15"/>
    <circle cx="47" cy="46" r="39" fill="#13c3ab"/><circle cx="47" cy="46" r="30" fill="#d4f7ff"/>
    <path d="M28 41q2-9 12-13" stroke="white" stroke-width="8"/>
    <path d="M51 35l5 11 11 4-11 5-5 11-5-11-11-5 11-4Z" fill="#ffcc37" stroke-width="3"/>`,
  feed: `<circle cx="55" cy="57" r="38" fill="#fffdf1"/><circle cx="55" cy="57" r="28" fill="#abeee0"/>
    <path d="M55 76Q30 56 41 46q7-7 14 1 7-8 14-1 11 10-14 30" fill="#ff7061"/>
    <path d="M5 27v18q4 8 8 0V27M9 51v37" fill="none"/><ellipse cx="105" cy="38" rx="8" ry="15" fill="#ffcc37"/><path d="M105 53v35"/>`,
  gift: `<path d="M58 40C5 41 22-10 48 16L58 35 68 16C94-10 111 41 58 40" fill="#ff675b"/>
    <rect x="16" y="39" width="84" height="65" rx="8" fill="#ffcf46"/>
    <rect x="10" y="34" width="96" height="23" rx="5" fill="#ffe68c"/>
    <path d="M48 34h20v70H48Z" fill="#ff7367"/>`,
  finish: `<path d="M58 8 74 37 108 44 84 69 89 103 58 87 27 103 32 69 8 44 42 37Z" fill="#ffce39"/>
    <path d="M42 52v5m32-5v5M49 66q9 11 18 0" fill="none"/>`,
  rest: `<path d="M72 11A48 48 0 1 0 106 78Q51 86 72 11" fill="#ffcf46"/>
    <path d="M23 53q8 10 16 0M48 53q7 10 14 0M37 68q6 5 12 0" fill="none"/>
    <path d="M90 19l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill="#35c7b5"/>`,
  retry: `<g fill="none" stroke-width="10"><path d="M9 41q49-42 98 0M25 60q33-27 66 0M44 78q14-11 28 0"/><path stroke="#e3533f" d="M18 13l80 88"/></g><circle cx="58" cy="96" r="5"/>`,
  pause: `<circle cx="58" cy="58" r="47" fill="#ffd462"/><path d="M43 38v40M73 38v40" stroke-width="14"/>`,
};
type Cue =
  keyof typeof drawings | "branch" | "apple" | "banana" | "milk" | "tray";

export function cueFor(p: Profile, last: Clip): Cue {
  if (last === "rest" || last === "retry" || last === "pause") return last;
  switch (p.scene) {
    case "find":
    case "feed":
      return p.hint > 0 ? target(p) : p.scene;
    case "discover":
      return target(p);
    case "repeat":
      return "milk";
    case "branch":
    case "gift":
    case "finish":
      return p.scene;
    default:
      return "tray";
  }
}

export function drawCue(p: Profile, last: Clip) {
  const box = document.querySelector<HTMLElement>(".cue");
  if (!box) return;
  const cue = cueFor(p, last);
  box.dataset.cue = cue;
  if (cue === "branch") box.innerHTML = picture("banana") + picture("milk");
  else if (
    cue === "apple" ||
    cue === "banana" ||
    cue === "milk" ||
    cue === "tray"
  )
    box.innerHTML = picture(cue);
  else
    box.innerHTML = `<svg viewBox="0 0 116 116" stroke="#562e20" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${drawings[cue]}</svg>`;
}
