import { sayFood } from "./audio";
import { icon, picture } from "./items";
import { names } from "./lines";
import { memoryPairs } from "./planner";
import { food, type Food, type Profile } from "./state";

type Card = { word: Food; english: boolean };

function shuffle<T>(values: T[]): T[] {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function mountMemory(host: HTMLElement, profile: Profile) {
  const board = host.querySelector<HTMLElement>(".memory-board")!;
  const status = host.querySelector(".memory-status")!;
  const replay = host.querySelector<HTMLButtonElement>(".memory-again")!;
  const hint = host.querySelector(".memory-example")!;
  let cards: Card[] = [];
  let first: number | undefined;
  let second: number | undefined;
  let timer = 0;
  let started = false;
  let finished = false;
  let request = new AbortController();
  const matched = new Set<Food>();

  function paint(focus?: number) {
    board.innerHTML = cards
      .map(({ word, english }, index) => {
        const done = matched.has(word);
        const open = done || index === first || index === second;
        const label = open
          ? english
            ? word
            : names[word]
          : `Carta ${index + 1}, ${english ? "inglés" : "español"}`;
        return `<button class="memory-card ${open ? "revealed" : ""} ${done ? "matched" : ""}"
        data-card="${index}" lang="${open && english ? "en-US" : "es-MX"}" aria-label="${label}" aria-pressed="${open}" ${done ? "disabled" : ""}>
        ${open ? picture(word) : icon(english ? "sound" : "star")}
        ${done ? `<span class="memory-check">${icon("check")}</span>` : ""}
      </button>`;
      })
      .join("");
    board.dataset.pairs = String(cards.length / 2);
    hint.toggleAttribute("hidden", started);
    replay.hidden = !finished;
    if (finished) replay.focus({ preventScroll: true });
    else if (focus !== undefined)
      board
        .querySelector<HTMLElement>(`[data-card="${focus}"]:not(:disabled)`)
        ?.focus({ preventScroll: true });
  }

  function deal(count: 2 | 3) {
    const words = shuffle([...food]).slice(0, count);
    const spanish = shuffle([...words]);
    const english = shuffle([...words]);
    cards = spanish.flatMap((word, row) => [
      { word, english: false },
      { word: english[row], english: true },
    ]);
    paint();
  }

  function newRound() {
    request.abort();
    request = new AbortController();
    const signal = request.signal;
    clearTimeout(timer);
    matched.clear();
    first = second = undefined;
    started = finished = false;
    status.textContent = "";
    deal(2);
    void memoryPairs(profile, signal).then((count) => {
      if (!signal.aborted && !started && count === 3) deal(count);
    });
  }

  board.onclick = (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>(
      "[data-card]",
    );
    if (!button || button.disabled || second !== undefined || finished) return;
    const index = Number(button.dataset.card);
    const card = cards[index];
    if (!card) return;
    started = true;
    request.abort();
    sayFood(card.word, card.english, profile.muted);
    if (first === undefined || cards[first].english === card.english) {
      first = index;
      paint(index);
      return;
    }
    second = index;
    paint(index);
    const isMatch = cards[first].word === card.word;
    timer = window.setTimeout(() => {
      first = second = undefined;
      if (isMatch) {
        matched.add(card.word);
        finished = matched.size * 2 === cards.length;
        status.textContent = finished ? "¡Memorama completo!" : "¡Una pareja!";
      }
      paint(
        isMatch ? cards.findIndex(({ word }) => !matched.has(word)) : index,
      );
    }, 1050);
  };
  replay.onclick = newRound;
  newRound();
  return () => {
    request.abort();
    clearTimeout(timer);
  };
}
