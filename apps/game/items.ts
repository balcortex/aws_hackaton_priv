const art = {
  apple: `<path d="M57 37Q60 21 50 10" fill="none" stroke-width="7"/>
<path d="M58 29Q59 4 92 9Q87 35 58 29" fill="#80c842"/>
<path d="M57 37C21 15 2 48 17 83Q31 117 57 104C92 121 106 73 104 56Q98 20 57 37" fill="#fa463a"/>
<path d="M27 61Q29 44 42 46" stroke="#fff0c3" fill="none" stroke-width="9"/>`,
  banana: `<path d="M15 74Q76 94 84 26L81 12L96 10L98 30Q116 73 72 98Q38 115 11 83Z" fill="#ffd933"/>
<path d="M21 84Q80 101 95 47" fill="none" stroke="#eda128" stroke-width="7"/>
<path d="M12 80L20 86M84 15L95 13" stroke-width="9"/>`,
  milk: `<path d="M35 12H79L98 38V104H20V38Z" fill="#fffdf0"/>
<path d="M65 38L78 12L98 38V104H65Z" fill="#a4dcfa"/>
<path d="M35 11H79V23H35ZM20 38H65V49H20ZM20 90H65V104H20Z" fill="#59bafb"/>
<path d="M43 58C13 93 71 93 43 58" fill="#38b9ef" stroke="none"/>
<g class="straw" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M58 12V-13L18-25" stroke-width="12"/>
  <path d="M58 12V-13L18-25" stroke="white" stroke-width="7"/>
  <path d="M58 12V-13L18-25" stroke="#ff625b" stroke-dasharray="8 9" stroke-width="7"/>
</g>`,
  balloon: `<path d="M59 74Q81 90 56 98L46 108" fill="none"/><ellipse cx="58" cy="41" rx="33" ry="37" fill="#f85f53"/><path d="M40 33Q44 20 54 21" stroke="white" fill="none" stroke-width="7"/><path d="M58 76L48 86H68Z" fill="#fe5561"/>`,
  bear: `<g fill="#da8549"><circle cx="29" cy="25" r="17"/><circle cx="87" cy="25" r="17"/><ellipse cx="58" cy="76" rx="32" ry="29"/><circle cx="27" cy="93" r="17"/><circle cx="89" cy="93" r="17"/><ellipse cx="58" cy="43" rx="38" ry="31"/></g><ellipse cx="58" cy="55" rx="16" ry="12" fill="#fff4bb"/><path d="M55 51H61M40 39V41M76 39V41" stroke-width="7"/>`,
  train: `<path d="M13 78V51H70V28H97V84H13Z" fill="#19ba9f"/><path d="M12 49V31H34V49M57 16H104V32H57Z" fill="#ffc143"/><path d="M8 73H108V89H8Z" fill="#f96848"/><g fill="#75c5ff"><circle cx="26" cy="90" r="13"/><circle cx="56" cy="90" r="13"/><circle cx="90" cy="90" r="17"/></g>`,
  ball: `<circle cx="58" cy="58" r="48" fill="#f4423c"/><path d="M58 24L68 46L94 49L74 66L79 92L58 78L35 91L40 66L22 49L47 46Z" fill="#fff4b7" stroke="none"/>`,
  tray: `<path d="M14 78Q18 31 58 31Q97 31 102 78Z" fill="#ffbf32"/><path d="M29 65Q34 51 46 48" fill="none" stroke="#fff3bd" stroke-width="8"/><circle cx="58" cy="23" r="9" fill="#12b9a0"/><rect x="4" y="78" width="108" height="16" rx="8" fill="#12b9a0"/>`,
};
export function picture(id: keyof typeof art) {
  return `<svg viewBox="0 0 116 116" fill="none" stroke="#562e20" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[id]}</svg>`;
}

const symbols = {
  mic:'<rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  micOff:'<rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor" opacity="0.45"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8M3 3l18 18"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
  cards:
    '<rect x="2" y="4" width="9" height="15" rx="2"/><rect x="13" y="6" width="9" height="15" rx="2"/><path d="M6.5 9v5m11-3v5"/>',
  star: '<path d="m12 3 2.7 5.5 6 .9-4.4 4.3 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.3 9.4l6-.9z"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  sound: '<path d="M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 4Q27 12 19 20"/>',
  mute: '<path d="M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15"/>',
  family:
    '<circle cx="9" cy="7" r="3.5"/><circle cx="18" cy="11" r="2.5"/><path d="M2 20V18C2 10 15 10 15 18V20ZM15 16Q22 13 22 20H15"/>',
  play: '<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
  home: '<path d="M2 11L12 3L22 11M5 9V21H10V15H14V21H19V9"/>',
  again: '<path d="M4 10A8 8 0 1 1 5 17M4 4V10H10"/>',
  next: '<path d="M3 12H21M13 4L21 12L13 20"/>',
  close: '<path d="M5 5L19 19M19 5L5 19"/>',
};
export const icon = (name: keyof typeof symbols) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
