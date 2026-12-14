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
    [".flop-left", "102 66", 1],
    [".flop-right", "244 63", -1],
    [".scarf-knot", "119 215", 1],
  ] as const) {
    tl.set(part, { svgOrigin: origin }, 0)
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
      ".choices .object:not(.glow) svg,.start .primary svg",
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
    const lift = toy.clientWidth * 0.68;
    dog.classList.add("tracking");
    tl.to(".gaze", { x: side * 2, y: 3, duration: 0.12 }, 0)
      .to(
        ".nod",
        { svgOrigin: "175 204", rotation: side * 8, duration: 0.24 },
        0,
      )
      .to(
        toy,
        {
          y: -lift,
          rotation: side * 18,
          transformOrigin: "50% 50%",
          duration: 0.28,
          ease: "power2.out",
        },
        0.05,
      )
      .to(".gaze", { y: 0, duration: 0.22 }, 0.09)
      .to(toy, { y: 0, rotation: 0, duration: 0.44, ease: "bounce.out" }, 0.33)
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
