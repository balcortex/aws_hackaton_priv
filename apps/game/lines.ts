import { type Profile, feedLevel, target } from "./state";
import lines from "./breakfast.json";

export type Clip = keyof typeof lines;
export const caption = (key: Clip) => lines[key].replace(/[\[\]]/g, "");
const label = (key: Clip) => caption(key).replace(/\.$/, "");
export const names = {
  apple: label("apple"),
  banana: label("banana"),
  milk: label("milk"),
  balloon: label("balloon"),
  bear: label("bear"),
  train: label("train"),
  ball: label("ball"),
  tray: label("tray"),
};

export function promptFor(p: Profile): Clip {
  switch (p.scene) {
    case "discover":
      return `discover-${target(p)}`;
    case "find":
    case "feed": {
      const id = target(p);
      if (p.hint >= 3) return `show-${id}`;
      if (p.hint >= 2) return `clue-${id}`;
      const independent = p.results[id]?.evidence.independent ?? 0;
      if (
        p.scene === "feed" ? feedLevel(p, id) === "english" : independent >= 3
      )
        return `en-${p.scene}-${id}`;
      return `${p.scene}-${id}`;
    }
    default:
      return p.scene;
  }
}
