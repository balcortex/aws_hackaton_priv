import { gsap } from "gsap";
import { playVictorySound } from "./audio";
import type { Food } from "./state";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
type Timeline = gsap.core.Timeline;
let cancel: (() => void) | undefined;

export function stopMotion() {
  cancel?.();
}
reduced.addEventListener("change", stopMotion);
window.addEventListener("resize", stopMotion);

// One action owns the stage. Interrupting feedback must also release the
// awaiting attempt, including when a tab hides or reduced motion is enabled.
function play(build: (tl: Timeline, dog: SVGSVGElement) => void) {
  stopMotion();
  const dog = document.querySelector<SVGSVGElement>(".pet .pipo");
  if (!dog || reduced.matches || document.hidden) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const tl = gsap.timeline({ paused: true });
    const clear = () => {
      cancel = undefined;
      tl.revert();
      dog.classList.remove(
        "tracking",
        "beaming",
        "feeding",
        "sipping",
        "chewing",
      );
      document.querySelector(".burst")?.remove();
      document.querySelectorAll(".fx-stage").forEach((el) => el.remove());
      document
        .querySelector(".drinking")
        ?.classList.remove("drinking", "from-left");
      resolve();
    };
    cancel = clear;
    build(tl, dog);
    tl.eventCallback("onComplete", clear);
    tl.play();
  });
}

function hop(tl: Timeline, height: number) {
  // Feet stay planted through anticipation and the landing. Ears lag behind.
  tl.set(".body-hop", { svgOrigin: "180 314" })
    .to(".body-hop", {
      scaleX: 1.035,
      scaleY: 0.935,
      duration: 0.14,
      ease: "power2.in",
    })
    .to(".body-hop", {
      scaleX: 0.99,
      scaleY: 1.015,
      y: -height,
      duration: 0.24,
      ease: "power2.out",
    })
    .to(".body-hop", {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.23,
      ease: "power2.in",
    })
    .to(".body-hop", { scaleX: 1.04, scaleY: 0.93, duration: 0.09 })
    .to(".body-hop", {
      scaleX: 1,
      scaleY: 1,
      duration: 0.25,
      ease: "back.out(1.8)",
    });
  for (const [part, origin, side] of [
    [".flop-left", "85% 20%", 1],
    [".flop-right", "15% 18%", -1],
    [".scarf-knot", "80% 30%", 1],
  ] as const) {
    tl.set(part, { transformOrigin: origin }, 0)
      .to(part, { rotation: side * -8, duration: 0.17 }, 0.14)
      .to(part, { rotation: side * 21, duration: 0.22 }, 0.32)
      .to(part, { rotation: side * -6, duration: 0.15 }, 0.57)
      .to(part, { rotation: 0, duration: 0.25, ease: "back.out(2)" }, 0.72);
  }
}

function celebrate(tl: Timeline, dog: SVGSVGElement, finale: boolean) {
  const layer = document.createElement("div");
  layer.className = "burst";
  layer.setAttribute("aria-hidden", "true");
  dog.closest(".pet")!.parentElement!.append(layer);
  const width = dog.getBoundingClientRect().width;
  const count = finale ? 18 : 6;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("i");
    layer.append(dot);
    const side = i % 2 ? 1 : -1;
    const start = 0.12 + (i % 5) * 0.045;
    const size = finale ? 1 : 0.75;
    const spread = width * (0.08 + (i % 7) * 0.03);
    const height = width * (0.1 + (i % 4) * 0.036) * size;
    tl.set(dot, { left: side < 0 ? "14%" : "81%", top: "36%", scale: 0 }, 0)
      .to(dot, { scale: size, duration: 0.14 }, start)
      .to(
        dot,
        {
          x: side * spread,
          rotation: side * (125 + i * 19),
          duration: 0.84,
          ease: "power1.out",
        },
        start,
      )
      .to(dot, { y: -height, duration: 0.3, ease: "power2.out" }, start)
      .to(
        dot,
        { y: height * 1.55, duration: 0.54, ease: "power2.in" },
        start + 0.3,
      )
      .to(dot, { opacity: 0, scale: 0.35, duration: 0.25 }, start + 0.59);
  }
  tl.call(() => dog.classList.add("beaming"), [], 0.18).call(
    () => dog.classList.remove("beaming"),
    [],
    0.58,
  );
}

export function enterScene(action: "greet" | "finish" | "praise" | "prompt") {
  void play((tl, dog) => {
    if (action === "greet" || action === "finish")
      hop(tl, action === "greet" ? 25 : 33);
    if (action === "finish" || action === "praise")
      celebrate(tl, dog, action === "finish");
    if (action === "praise") {
      tl.to(".nod", { y: 10, duration: 0.14, repeat: 1, yoyo: true }, 0.12);
    }
    // Keep the hit areas fixed and give every answer the same entrance.
    const art = document.querySelectorAll(
      ".choices .object:not(.glow) svg,.rug-toy svg",
    );
    if (art.length)
      tl.from(
        art,
        {
          scale: 0.76,
          transformOrigin: "50% 50%",
          duration: 0.34,
          ease: "back.out(2)",
        },
        0,
      );
  });
}

const toyGestures = ["bounce", "wiggle", "spin"] as const;
let lastToyGesture: (typeof toyGestures)[number] | undefined;

export function playToy() {
  void play((tl, dog) => {
    const toy = document.querySelector<SVGElement>(
      ".toy svg,.finish .choices .object svg",
    )!;
    const side =
      toy.getBoundingClientRect().left >
      dog.getBoundingClientRect().left + dog.clientWidth / 2
        ? 1
        : -1;
    const lift = toy.getBoundingClientRect().width * 0.68;
    const available = toyGestures.filter(
      (gesture) => gesture !== lastToyGesture,
    );
    const gesture = available[Math.floor(Math.random() * available.length)];
    lastToyGesture = gesture;
    dog.classList.add("tracking");
    tl.set(toy, { transformOrigin: "50% 50%" }, 0);
    if (gesture === "wiggle") {
      tl.to(toy, { rotation: -side * 18, duration: 0.12 }, 0.04)
        .to(toy, { rotation: side * 18, duration: 0.14, repeat: 2, yoyo: true })
        .to(toy, { rotation: 0, duration: 0.16, ease: "back.out(2)" });
    } else if (gesture === "spin") {
      tl.to(
        toy,
        { y: -lift * 0.5, duration: 0.27, yoyo: true, repeat: 1 },
        0.04,
      ).to(
        toy,
        { rotation: side * 360, duration: 0.58, ease: "power2.inOut" },
        0.04,
      );
    } else {
      tl.to(
        toy,
        { y: -lift, rotation: side * 18, duration: 0.28, ease: "power2.out" },
        0.05,
      ).to(
        toy,
        { y: 0, rotation: 0, duration: 0.44, ease: "bounce.out" },
        0.33,
      );
    }
    tl.call(() => dog.classList.add("beaming"), [], 0.43).call(
      () => dog.classList.remove("beaming"),
      [],
      0.69,
    );
    tl.to(".gaze", { x: side * 2, y: 3, duration: 0.12 }, 0)
      .to(
        ".nod",
        { svgOrigin: "175 204", rotation: side * 8, duration: 0.24 },
        0,
      )
      .to(".gaze", { y: gesture === "wiggle" ? 3 : 0, duration: 0.22 }, 0.09)
      .to(".gaze", { y: 3, duration: 0.2 }, 0.33)
      .to(".gaze", { x: 0, y: 0, duration: 0.18 }, 0.69)
      .to(".nod", { rotation: 0, duration: 0.28, ease: "back.out(2)" }, 0.6);
  });
}

export function reactToChoice(choice: Food, correct: boolean, feed: boolean) {
  const selected = document.querySelector<HTMLElement>(".choices .selected");
  const picture = selected?.querySelector("svg");
  if (!selected || !picture) return Promise.resolve();
  return play((tl, dog) => {
    const side =
      selected.getBoundingClientRect().left + selected.clientWidth / 2 <
      innerWidth / 2
        ? -1
        : 1;
    dog.classList.add("tracking");
    tl.to(".gaze", { x: side * 2, y: 3, duration: 0.1 }, 0);
    if (!correct || !feed) {
      tl.to(
        picture,
        {
          y: correct ? -18 : -5,
          scale: correct ? 1.12 : 1.04,
          transformOrigin: "50% 50%",
          duration: 0.16,
          yoyo: true,
          repeat: 1,
        },
        0,
      )
        .to(
          ".nod",
          {
            svgOrigin: "175 204",
            rotation: correct ? 0 : side * 7,
            y: correct ? 9 : 0,
            duration: 0.17,
            repeat: 1,
            yoyo: true,
          },
          0,
        )
        .to(".gaze", { x: 0, y: 0, duration: 0.12 }, 0.22);
      return;
    }

    const milk = choice === "milk";
    dog.classList.add("feeding");
    if (milk) {
      selected.classList.add("drinking");
      selected.classList.toggle("from-left", side < 0);
    }
    // The straw tip is at (18,-25) in the carton's 116-unit drawing.
    // Scale and rotate around the point that meets Pipo's muzzle.
    const rect = picture.getBoundingClientRect();
    // Read the muzzle in screen coordinates. A speech pose may still be
    // settling when the child taps, so its animated bounds are unreliable.
    const muzzle = dog.querySelector<SVGGElement>(".head")!;
    const mouth = new DOMPoint(170, 187).matrixTransform(
      muzzle.getScreenCTM()!,
    );
    const anchorX = milk ? (side > 0 ? 18 : 98) / 116 : 0.5;
    const anchorY = milk ? -25 / 116 : 0.5;
    const x = mouth.x - rect.left - anchorX * rect.width;
    const y = mouth.y - rect.top - anchorY * rect.height;
    const scale = dog.clientWidth / rect.width;
    tl.set(
      picture,
      { transformOrigin: `${anchorX * 100}% ${anchorY * 100}%` },
      0,
    )
      .to(
        picture,
        {
          x,
          rotation: side * (milk ? -13 : 18),
          duration: 0.43,
          ease: "power1.inOut",
        },
        0,
      )
      .to(
        picture,
        {
          y,
          scale: scale * (milk ? 0.25 : 0.14),
          duration: 0.43,
          ease: "power2.out",
        },
        0,
      )
      .to(".gaze", { x: 0, y: 0, duration: 0.22 }, 0.21)
      .call(
        () => dog.classList.add("beaming", milk ? "sipping" : "chewing"),
        [],
        0.42,
      );
    if (milk) {
      tl.to(picture, { rotation: -side * 26, duration: 0.21 }, 0.44)
        .call(() => dog.classList.remove("sipping"), [], 0.7)
        .to(
          picture,
          {
            rotation: 0,
            scale: 0.08,
            y: y + rect.height * 0.65,
            opacity: 0,
            duration: 0.22,
          },
          0.7,
        );
    } else {
      tl.to(picture, { scale: 0, duration: 0.1 }, 0.39).to(
        ".nod",
        { y: 6, duration: 0.085, repeat: 3, yoyo: true },
        0.45,
      );
    }
  });
}

const celebrations = [
  "confetti",
  "fireworks",
  "bubbles",
  "hearts",
  "stars",
] as const;
let celebrationQueue: (typeof celebrations)[number][] = [];

function nextCelebration() {
  if (!celebrationQueue.length) {
    celebrationQueue = [...celebrations];
    for (let i = celebrationQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [celebrationQueue[i], celebrationQueue[j]] = [
        celebrationQueue[j],
        celebrationQueue[i],
      ];
    }
  }
  return celebrationQueue.pop()!;
}

function makeStage() {
  const stage = document.createElement("div");
  stage.className = "fx-stage";
  stage.setAttribute("aria-hidden", "true");
  document.querySelector("#app")?.append(stage);
  return stage;
}

const fxColors = [
  "#ff5e57",
  "#ffcb37",
  "#26d5b7",
  "#47bd62",
  "#4093ed",
  "#a65ef2",
  "#ff76b0",
];

function pipoDance(tl: Timeline, style: (typeof celebrations)[number]) {
  tl.set(".body-hop", { svgOrigin: "180 314" }, 0);
  if (style === "confetti") {
    hop(tl, 46);
    tl.to(".body-hop", { y: -38, scaleY: 1.05, duration: 0.24, ease: "power2.out" }, 0.96)
      .to(".body-hop", { y: 0, scaleY: 0.93, scaleX: 1.07, duration: 0.22, ease: "power2.in" }, 1.2)
      .to(".body-hop", { y: -44, scaleY: 1.06, scaleX: 0.96, duration: 0.24, ease: "power2.out" }, 1.44)
      .to(".body-hop", { y: 0, scaleY: 0.93, scaleX: 1.06, duration: 0.22, ease: "power2.in" }, 1.68)
      .to(".body-hop", { scaleX: 1, scaleY: 1, duration: 0.28, ease: "back.out(2)" }, 1.92);
  } else if (style === "fireworks") {
    tl.to(".body-hop", { scaleX: 1.09, scaleY: 0.87, duration: 0.16, ease: "power2.in" }, 0)
      .to(".body-hop", { y: -62, scaleX: 0.95, scaleY: 1.09, duration: 0.32, ease: "power2.out" }, 0.16)
      .to(".body-hop", { y: 0, scaleX: 1.08, scaleY: 0.89, duration: 0.28, ease: "power2.in" }, 0.48)
      .to(".body-hop", { y: -48, scaleX: 0.96, scaleY: 1.07, duration: 0.28, ease: "power2.out" }, 0.82)
      .to(".body-hop", { y: 0, scaleX: 1.06, scaleY: 0.92, duration: 0.26, ease: "power2.in" }, 1.1)
      .to(".body-hop", { scaleX: 1, scaleY: 1, duration: 0.28, ease: "back.out(2.2)" }, 1.38)
      .to(".nod", { y: -10, rotation: -8, duration: 0.2, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.22);
  } else if (style === "bubbles") {
    tl.to(".body-hop", { x: -18, rotation: -7, y: -18, duration: 0.26, ease: "sine.inOut" }, 0)
      .to(".body-hop", { x: 18, rotation: 7, y: -22, duration: 0.3, ease: "sine.inOut" })
      .to(".body-hop", { x: -16, rotation: -6, y: -16, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { x: 16, rotation: 6, y: -20, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { x: -14, rotation: -5, y: -16, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { x: 12, rotation: 5, y: -18, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { x: 0, rotation: 0, y: 0, duration: 0.32, ease: "back.out(1.8)" });
  } else if (style === "hearts") {
    tl.to(".body-hop", { scaleY: 0.91, scaleX: 1.07, duration: 0.16 }, 0)
      .to(".body-hop", { rotation: -10, scaleY: 1.05, scaleX: 0.96, y: -16, duration: 0.25, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 10, scaleY: 1.05, scaleX: 0.96, y: -18, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { rotation: -9, y: -14, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 9, y: -16, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { rotation: -7, y: -12, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 7, y: -14, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(2)" });
  } else {
    hop(tl, 52);
    tl.to(".body-hop", { y: -38, scaleY: 1.05, duration: 0.24, ease: "power2.out" }, 1.0)
      .to(".body-hop", { y: 0, scaleY: 0.94, scaleX: 1.05, duration: 0.22, ease: "power2.in" }, 1.24)
      .to(".body-hop", { scaleX: 1, scaleY: 1, duration: 0.25, ease: "back.out(2)" }, 1.48)
      .to(".nod", { rotation: 11, y: -8, duration: 0.18, yoyo: true, repeat: 9, ease: "sine.inOut" }, 0.15);
  }
  for (const [part, origin, side] of [
    [".flop-left", "85% 20%", 1],
    [".flop-right", "15% 18%", -1],
  ] as const) {
    tl.set(part, { transformOrigin: origin }, 0).to(
      part,
      { rotation: side * 28, duration: 0.17, yoyo: true, repeat: 11, ease: "sine.inOut" },
      0.08,
    );
  }
}

export type CelebrateOptions =
  | (typeof celebrations)[number]
  | {
      style?: (typeof celebrations)[number];
      visual?: Node;
      muted?: boolean;
    };

export function celebrateEnglish(options?: CelebrateOptions) {
  const opts =
    typeof options === "string" ? { style: options } : (options ?? {});
  const kind = opts.style ?? nextCelebration();
  playVictorySound(kind, Boolean(opts.muted));
  return play((tl, dog) => {
    dog.classList.add("beaming");
    pipoDance(tl, kind);
    const stage = makeStage();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = dog.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;

    // Warm golden celebratory flash behind the burst
    const flash = document.createElement("span");
    flash.className = "fx-flash";
    stage.append(flash);
    tl.set(flash, { x: cx, y: cy, scale: 0.4, opacity: 0 }, 0)
      .to(flash, { scale: 1.9, opacity: 0.72, duration: 0.35, ease: "power2.out" }, 0)
      .to(flash, { scale: 2.35, opacity: 0, duration: 1.15, ease: "power1.in" }, 0.45);

    // Pre-reader floating picture medallion reinforcing the spoken English concept (zero text!)
    if (opts.visual) {
      const medal = document.createElement("div");
      medal.className = "fx-medal";
      medal.append(opts.visual);
      stage.append(medal);
      const topY = Math.max(82, h * 0.16);
      tl.set(medal, { left: "50%", top: topY, xPercent: -50, yPercent: -50, scale: 0.2, opacity: 0, rotation: -8 }, 0)
        .to(medal, { scale: 1.14, opacity: 1, rotation: 4, duration: 0.38, ease: "back.out(2.4)" }, 0.04)
        .to(medal, { scale: 1.0, rotation: -3, duration: 0.32, ease: "sine.inOut" }, 0.44)
        .to(medal, { top: topY - 12, scale: 1.07, rotation: 3, duration: 0.9, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.76)
        .to(medal, { top: topY - 34, scale: 0.7, opacity: 0, duration: 0.42, ease: "power2.in" }, 2.55);
    }

    // Joyful emoji burst launching from both bottom corners in 2 waves!
    const cornerIcons = ["🎉", "⭐", "✨", "🎈", "🌟", "🥳", "🎊", "💫"];
    for (let i = 0; i < 16; i++) {
      const em = document.createElement("span");
      em.className = "fx-corner";
      em.textContent = cornerIcons[i % cornerIcons.length];
      em.style.fontSize = 30 + (i % 4) * 9 + "px";
      stage.append(em);
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? w * 0.03 : w * 0.97;
      const startY = h * 0.96;
      const wave = i >= 8 ? 0.65 : 0;
      const delay = wave + (i % 4) * 0.06;
      const targetX = fromLeft
        ? w * (0.14 + ((i * 19) % 34) / 100)
        : w * (0.86 - ((i * 19) % 34) / 100);
      const peakY = h * (0.14 + ((i * 17) % 38) / 100);
      tl.set(em, { x: startX, y: startY, scale: 0.2, opacity: 0, rotation: 0 }, 0)
        .to(em, { scale: 1.2, opacity: 1, duration: 0.22, ease: "back.out(2)" }, delay)
        .to(em, { x: targetX, rotation: (fromLeft ? 1 : -1) * (25 + (i % 5) * 18), duration: 1.7, ease: "power2.out" }, delay)
        .to(em, { y: peakY, duration: 0.82, ease: "power2.out" }, delay)
        .to(em, { y: peakY + h * 0.34, duration: 1.05, ease: "power1.in" }, delay + 0.82)
        .to(em, { opacity: 0, scale: 0.55, duration: 0.35 }, delay + 1.55);
    }

    if (kind === "confetti") {
      // 2 huge cannon waves of 72 vibrant confetti pieces lasting ~3.0s
      for (let i = 0; i < 72; i++) {
        const piece = document.createElement("i");
        piece.className = "fx-confetti fx-shape-" + (i % 4);
        piece.style.background = fxColors[i % fxColors.length];
        stage.append(piece);
        const wave = i >= 36 ? 0.55 : 0;
        const side = i % 2 ? 1 : -1;
        const originX = i % 3 === 0 ? cx : i % 3 === 1 ? w * 0.14 : w * 0.86;
        const originY = i % 3 === 0 ? cy : h * 0.78;
        const start = wave + (i % 8) * 0.045;
        const spread = (0.12 + ((i * 37) % 100) / 110) * w * 0.58;
        const lift = (0.34 + ((i * 23) % 100) / 140) * h * 0.62;
        tl.set(piece, { x: originX, y: originY, scale: 0, rotation: 0 }, 0)
          .to(piece, { scale: 1.05 + (i % 4) * 0.3, duration: 0.16 }, start)
          .to(
            piece,
            {
              x: originX + side * spread,
              rotation: side * (320 + i * 31),
              duration: 2.15,
              ease: "power1.out",
            },
            start,
          )
          .to(piece, { y: originY - lift, duration: 0.58, ease: "power2.out" }, start)
          .to(piece, { y: h + 50, duration: 1.55, ease: "power1.in" }, start + 0.58)
          .to(piece, { opacity: 0, duration: 0.35 }, start + 1.85);
      }
    } else if (kind === "fireworks") {
      // 6 multi-color firework bursts across 3 waves lasting ~3.0s
      const bursts = [
        { x: w * 0.2, y: h * 0.28, delay: 0.04, color: "#ffcb37" },
        { x: w * 0.8, y: h * 0.26, delay: 0.26, color: "#ff76b0" },
        { x: w * 0.5, y: h * 0.2, delay: 0.52, color: "#26d5b7" },
        { x: w * 0.28, y: h * 0.18, delay: 0.95, color: "#a65ef2" },
        { x: w * 0.72, y: h * 0.22, delay: 1.28, color: "#4093ed" },
        { x: w * 0.5, y: h * 0.3, delay: 1.62, color: "#ff5e57" },
      ];
      for (const b of bursts) {
        const ring = document.createElement("span");
        ring.className = "fx-ring";
        ring.style.borderColor = b.color;
        stage.append(ring);
        tl.set(ring, { x: b.x, y: b.y, scale: 0.1, opacity: 1 }, 0).to(
          ring,
          { scale: 3.6, opacity: 0, duration: 0.95, ease: "power2.out" },
          b.delay,
        );
        for (let i = 0; i < 16; i++) {
          const spark = document.createElement("i");
          spark.className = "fx-star fx-star-lg";
          spark.style.background = i % 2 ? b.color : fxColors[(i + 2) % fxColors.length];
          stage.append(spark);
          const angle = (i / 16) * Math.PI * 2;
          const dist = Math.min(w, h) * (0.16 + (i % 4) * 0.055);
          tl.set(spark, { x: b.x, y: b.y, scale: 0, opacity: 1 }, 0)
            .to(
              spark,
              {
                x: b.x + Math.cos(angle) * dist,
                y: b.y + Math.sin(angle) * dist + 36,
                scale: 1.25,
                rotation: 240,
                duration: 0.82,
                ease: "power2.out",
              },
              b.delay,
            )
            .to(spark, { scale: 0.25, opacity: 0, duration: 0.52 }, b.delay + 0.65);
        }
      }
    } else if (kind === "bubbles") {
      // 38 glossy rainbow bubbles floating up in 2 lush waves lasting ~3.1s
      for (let i = 0; i < 38; i++) {
        const bubble = document.createElement("span");
        bubble.className = "fx-bubble";
        const size = 28 + (i % 6) * 11;
        bubble.style.width = bubble.style.height = size + "px";
        bubble.style.borderColor = fxColors[i % fxColors.length];
        stage.append(bubble);
        const startX = w * (0.08 + ((i * 29) % 84) / 100);
        const drift = (i % 2 ? 1 : -1) * (24 + (i % 5) * 12);
        const wave = i >= 19 ? 0.65 : 0;
        const delay = wave + (i % 8) * 0.08;
        tl.set(bubble, { x: startX, y: h * 0.92, scale: 0.2, opacity: 0 }, 0)
          .to(bubble, { scale: 1.05, opacity: 0.96, duration: 0.3 }, delay)
          .to(
            bubble,
            {
              y: h * (0.04 + (i % 4) * 0.07),
              x: startX + drift,
              duration: 1.65,
              ease: "sine.out",
            },
            delay,
          )
          .to(bubble, { scale: 1.6, opacity: 0, duration: 0.24 }, delay + 1.55);
      }
    } else if (kind === "hearts") {
      // 34 glowing hearts, notes & stars rising in 2 joyful waves lasting ~3.0s
      const glyphs = ["♥", "♪", "♫", "★"];
      for (let i = 0; i < 34; i++) {
        const el = document.createElement("span");
        el.className = "fx-glyph";
        el.textContent = glyphs[i % glyphs.length];
        el.style.color = fxColors[i % fxColors.length];
        el.style.fontSize = 32 + (i % 5) * 11 + "px";
        stage.append(el);
        const startX = w * (0.1 + ((i * 31) % 80) / 100);
        const wave = i >= 17 ? 0.6 : 0;
        const delay = wave + (i % 7) * 0.08;
        tl.set(el, { x: startX, y: cy + 60, scale: 0, opacity: 0 }, 0)
          .to(el, { scale: 1.25, opacity: 1, duration: 0.26, ease: "back.out(2.2)" }, delay)
          .to(
            el,
            {
              y: h * (0.05 + (i % 4) * 0.08),
              x: startX + (i % 2 ? 42 : -42),
              rotation: i % 2 ? 22 : -22,
              duration: 1.75,
              ease: "power1.out",
            },
            delay,
          )
          .to(el, { opacity: 0, scale: 0.6, duration: 0.32 }, delay + 1.48);
      }
    } else {
      // Pulsing radiant halo + 44 golden/teal shooting stars in 2 waves lasting ~3.1s
      const halo = document.createElement("span");
      halo.className = "fx-halo";
      stage.append(halo);
      tl.set(halo, { x: cx, y: cy + 20, scale: 0.3, opacity: 0 }, 0)
        .to(halo, { scale: 1.75, opacity: 0.92, duration: 0.4, ease: "power2.out" }, 0)
        .to(halo, { scale: 2.05, opacity: 0.78, duration: 0.7, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.4)
        .to(halo, { scale: 2.35, opacity: 0, duration: 0.95, ease: "power1.in" }, 1.8);
      for (let i = 0; i < 44; i++) {
        const star = document.createElement("i");
        star.className = "fx-star fx-star-lg";
        star.style.background =
          i % 3 === 0 ? "#26d5b7" : i % 3 === 1 ? "#ffcb37" : "#ff76b0";
        stage.append(star);
        const x = w * (0.04 + ((i * 23) % 92) / 100);
        const wave = i >= 22 ? 0.65 : 0;
        const delay = wave + (i % 9) * 0.065;
        tl.set(star, { x, y: -36, scale: 0.85 + (i % 4) * 0.3, rotation: 0 }, 0)
          .to(
            star,
            {
              y: h + 40,
              x: x + (i % 2 ? 48 : -48),
              rotation: i % 2 ? 420 : -420,
              duration: 1.75,
              ease: "power1.in",
            },
            delay,
          )
          .to(star, { opacity: 0, duration: 0.32 }, delay + 1.5);
      }
    }
  });
}
