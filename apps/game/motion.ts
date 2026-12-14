import { gsap } from "gsap";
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
    hop(tl, 42);
    tl.to(".body-hop", { y: -32, scaleY: 1.04, duration: 0.22, ease: "power2.out" }, 0.92)
      .to(".body-hop", { y: 0, scaleY: 0.94, scaleX: 1.06, duration: 0.2, ease: "power2.in" }, 1.14)
      .to(".body-hop", { scaleX: 1, scaleY: 1, duration: 0.24, ease: "back.out(2)" }, 1.34);
  } else if (style === "fireworks") {
    tl.to(".body-hop", { scaleX: 1.08, scaleY: 0.88, duration: 0.16, ease: "power2.in" }, 0)
      .to(".body-hop", { y: -56, scaleX: 0.96, scaleY: 1.08, duration: 0.3, ease: "power2.out" }, 0.16)
      .to(".body-hop", { y: 0, scaleX: 1.07, scaleY: 0.9, duration: 0.28, ease: "power2.in" }, 0.46)
      .to(".body-hop", { scaleX: 1, scaleY: 1, duration: 0.25, ease: "back.out(2.2)" }, 0.74)
      .to(".nod", { y: -8, rotation: -7, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.25);
  } else if (style === "bubbles") {
    tl.to(".body-hop", { x: -16, rotation: -6, y: -14, duration: 0.22, ease: "sine.inOut" }, 0)
      .to(".body-hop", { x: 16, rotation: 6, y: -18, duration: 0.28, ease: "sine.inOut" })
      .to(".body-hop", { x: -14, rotation: -5, y: -12, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { x: 12, rotation: 5, y: -16, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { x: 0, rotation: 0, y: 0, duration: 0.28, ease: "back.out(1.8)" });
  } else if (style === "hearts") {
    tl.to(".body-hop", { scaleY: 0.92, scaleX: 1.06, duration: 0.15 }, 0)
      .to(".body-hop", { rotation: -9, scaleY: 1.04, scaleX: 0.97, y: -12, duration: 0.22, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 9, scaleY: 1.04, scaleX: 0.97, y: -14, duration: 0.26, ease: "sine.inOut" })
      .to(".body-hop", { rotation: -8, y: -10, duration: 0.24, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 8, y: -12, duration: 0.24, ease: "sine.inOut" })
      .to(".body-hop", { rotation: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.25, ease: "back.out(2)" });
  } else {
    hop(tl, 46);
    tl.to(".nod", { rotation: 10, y: -6, duration: 0.16, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.15);
  }
  for (const [part, origin, side] of [
    [".flop-left", "85% 20%", 1],
    [".flop-right", "15% 18%", -1],
  ] as const) {
    tl.set(part, { transformOrigin: origin }, 0).to(
      part,
      { rotation: side * 24, duration: 0.16, yoyo: true, repeat: 6, ease: "sine.inOut" },
      0.08,
    );
  }
}

export function celebrateEnglish(forced?: (typeof celebrations)[number]) {
  const kind = forced ?? nextCelebration();
  return play((tl, dog) => {
    dog.classList.add("beaming");
    pipoDance(tl, kind);
    const stage = makeStage();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = dog.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;

    if (kind === "confetti") {
      for (let i = 0; i < 36; i++) {
        const piece = document.createElement("i");
        piece.className = "fx-confetti fx-shape-" + (i % 4);
        piece.style.background = fxColors[i % fxColors.length];
        stage.append(piece);
        const side = i % 2 ? 1 : -1;
        const start = (i % 6) * 0.04;
        const spread = (0.14 + ((i * 37) % 100) / 140) * w * 0.55;
        const lift = (0.28 + ((i * 23) % 100) / 180) * h * 0.52;
        tl.set(piece, { x: cx, y: cy, scale: 0, rotation: 0 }, 0)
          .to(piece, { scale: 0.9 + (i % 4) * 0.25, duration: 0.14 }, start)
          .to(
            piece,
            {
              x: cx + side * spread,
              rotation: side * (220 + i * 29),
              duration: 1.45,
              ease: "power1.out",
            },
            start,
          )
          .to(piece, { y: cy - lift, duration: 0.45, ease: "power2.out" }, start)
          .to(piece, { y: h + 40, duration: 1.0, ease: "power1.in" }, start + 0.45)
          .to(piece, { opacity: 0, duration: 0.25 }, start + 1.25);
      }
    } else if (kind === "fireworks") {
      const bursts = [
        { x: w * 0.24, y: h * 0.26, delay: 0.05, color: "#ffcb37" },
        { x: w * 0.76, y: h * 0.24, delay: 0.32, color: "#ff76b0" },
        { x: w * 0.5, y: h * 0.19, delay: 0.58, color: "#26d5b7" },
      ];
      for (const b of bursts) {
        const ring = document.createElement("span");
        ring.className = "fx-ring";
        ring.style.borderColor = b.color;
        stage.append(ring);
        tl.set(ring, { x: b.x, y: b.y, scale: 0.1, opacity: 0.95 }, 0).to(
          ring,
          { scale: 2.8, opacity: 0, duration: 0.65, ease: "power2.out" },
          b.delay,
        );
        for (let i = 0; i < 12; i++) {
          const spark = document.createElement("i");
          spark.className = "fx-star";
          spark.style.background = i % 2 ? b.color : fxColors[(i + 2) % fxColors.length];
          stage.append(spark);
          const angle = (i / 12) * Math.PI * 2;
          const dist = Math.min(w, h) * (0.14 + (i % 3) * 0.045);
          tl.set(spark, { x: b.x, y: b.y, scale: 0, opacity: 1 }, 0)
            .to(
              spark,
              {
                x: b.x + Math.cos(angle) * dist,
                y: b.y + Math.sin(angle) * dist + 24,
                scale: 1.15,
                rotation: 180,
                duration: 0.55,
                ease: "power2.out",
              },
              b.delay,
            )
            .to(spark, { scale: 0.2, opacity: 0, duration: 0.35 }, b.delay + 0.45);
        }
      }
    } else if (kind === "bubbles") {
      for (let i = 0; i < 22; i++) {
        const bubble = document.createElement("span");
        bubble.className = "fx-bubble";
        const size = 22 + (i % 5) * 11;
        bubble.style.width = bubble.style.height = size + "px";
        bubble.style.borderColor = fxColors[i % fxColors.length];
        stage.append(bubble);
        const startX = w * (0.12 + ((i * 31) % 76) / 100);
        const drift = (i % 2 ? 1 : -1) * (18 + (i % 4) * 10);
        const delay = (i % 7) * 0.08;
        tl.set(bubble, { x: startX, y: h * 0.88, scale: 0.2, opacity: 0 }, 0)
          .to(bubble, { scale: 1, opacity: 0.92, duration: 0.25 }, delay)
          .to(
            bubble,
            {
              y: h * (0.06 + (i % 4) * 0.07),
              x: startX + drift,
              duration: 1.2,
              ease: "sine.out",
            },
            delay,
          )
          .to(bubble, { scale: 1.45, opacity: 0, duration: 0.18 }, delay + 1.15);
      }
    } else if (kind === "hearts") {
      const glyphs = ["♥", "♪", "♫", "★"];
      for (let i = 0; i < 20; i++) {
        const el = document.createElement("span");
        el.className = "fx-glyph";
        el.textContent = glyphs[i % glyphs.length];
        el.style.color = fxColors[i % fxColors.length];
        el.style.fontSize = 26 + (i % 4) * 10 + "px";
        stage.append(el);
        const startX = cx + ((i % 7) - 3) * (w * 0.11);
        const delay = (i % 6) * 0.08;
        tl.set(el, { x: startX, y: cy + 20, scale: 0, opacity: 0 }, 0)
          .to(el, { scale: 1.15, opacity: 1, duration: 0.22, ease: "back.out(2)" }, delay)
          .to(
            el,
            {
              y: h * (0.08 + (i % 4) * 0.08),
              x: startX + (i % 2 ? 28 : -28),
              rotation: i % 2 ? 18 : -18,
              duration: 1.25,
              ease: "power1.out",
            },
            delay,
          )
          .to(el, { opacity: 0, scale: 0.6, duration: 0.25 }, delay + 1.05);
      }
    } else {
      const halo = document.createElement("span");
      halo.className = "fx-halo";
      stage.append(halo);
      tl.set(halo, { x: cx, y: cy + 20, scale: 0.3, opacity: 0 }, 0)
        .to(halo, { scale: 1.5, opacity: 0.85, duration: 0.35, ease: "power2.out" }, 0)
        .to(halo, { scale: 1.9, opacity: 0, duration: 0.9, ease: "power1.in" }, 0.55);
      for (let i = 0; i < 24; i++) {
        const star = document.createElement("i");
        star.className = "fx-star fx-star-lg";
        star.style.background = i % 3 === 0 ? "#26d5b7" : "#ffcb37";
        stage.append(star);
        const x = w * (0.06 + ((i * 29) % 88) / 100);
        const delay = (i % 8) * 0.06;
        tl.set(star, { x, y: -30, scale: 0.7 + (i % 3) * 0.3, rotation: 0 }, 0)
          .to(
            star,
            {
              y: h + 30,
              x: x + (i % 2 ? 32 : -32),
              rotation: i % 2 ? 320 : -320,
              duration: 1.35,
              ease: "power1.in",
            },
            delay,
          )
          .to(star, { opacity: 0, duration: 0.25 }, delay + 1.15);
      }
    }
  });
}
