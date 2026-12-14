const curtain = `<path d="M8 15H130Q136 167 61 262Q74 307 80 391Q46 406 2 391L11 262Z" fill="#56c9ac"/>
<path d="M65 19Q65 175 36 257M94 19Q109 142 48 252M30 273L27 384M44 270L56 390" fill="none" stroke="#30ad95" stroke-width="12"/>
<rect x="4" y="250" width="66" height="29" rx="13" fill="#ffb648"/>`;
const cloud = (cls: string) => `<path class="cloud ${cls}" d="M0 38Q0 14 26 18C38-12 80-7 87 21Q117 13 118 38Q118 49 98 49H20Q0 49 0 38" fill="#fffdeb"/>`;
const panes = `<svg class="window" viewBox="0 0 540 420">
<rect x="22" y="18" width="496" height="378" rx="55" fill="#e38a49" stroke="#a75029" stroke-width="7"/>
<rect x="44" y="37" width="452" height="338" rx="37" fill="#81dafa" stroke="#ffe2a1" stroke-width="9"/>
<g transform="translate(108 131)">${cloud("cloud-a")}</g><g transform="translate(300 88) scale(1.3)">${cloud("cloud-b")}</g>
<path fill="#a0dd6b" d="M57 266Q75 229 124 250Q178 190 249 264Q339 214 393 269Q441 197 484 251V365H57"/>
<path fill="#63bc69" d="M57 300Q100 267 165 331Q281 241 354 330Q416 275 483 302V370H57"/>
<path d="M270 32V375M50 220H481" stroke="#fff3c7" stroke-width="14"/>
<rect x="10" y="367" width="520" height="33" rx="14" fill="#f6ac62" stroke="#ab592f" stroke-width="5"/>
<g stroke="#357a64" stroke-width="4">
${curtain}<g transform="translate(540) scale(-1 1)">${curtain}</g></g>
<rect x="0" y="2" width="540" height="21" rx="10" fill="#aa602e"/></svg>`;
const shelf = `<svg class="shelf" viewBox="0 0 240 254" stroke="#9f512b" stroke-width="5" stroke-linejoin="round">
<rect x="6" y="67" width="228" height="181" rx="15" fill="#f5a553"/>
<rect x="22" y="87" width="196" height="127" rx="6" fill="#b76232"/>
<g stroke-width="3">
<rect x="30" y="102" width="32" height="112" rx="5" fill="#ec6353"/>
<rect x="63" y="120" width="30" height="94" rx="5" fill="#ffcb37"/>
<rect x="94" y="103" width="28" height="111" rx="5" fill="#40b5c2"/>
<path d="M34 121H58M68 137H89M98 189H119" stroke="#ffefad" stroke-width="8"/>
<rect x="123" y="121" width="34" height="106" rx="5" fill="#a5cb4a" transform="rotate(-20 123 121)"/>
</g>
<rect x="0" y="57" width="240" height="27" rx="11" fill="#ffbf6d"/>
<path d="M89 57L101 25H144L164 57Z" fill="#06a697"/>
<circle cx="123" cy="24" r="21" fill="#ff6356"/>
</svg>`;
const plant = `<svg class="plant" viewBox="0 0 230 320" stroke-linejoin="round" stroke-linecap="round">
<path fill="#60b457" stroke="#337948" stroke-width="5" d="M119 204Q116 93 38 89Q0 165 119 204M119 191Q24 32 132 6Q206 62 119 191M120 197Q139 90 216 106Q235 183 120 197"/>
<path stroke="#327947" fill="none" stroke-width="7" d="M115 227L123 57M119 210L63 122M121 200L185 135"/>
<path d="M49 205L66 291Q69 309 92 309H151Q172 309 175 293L192 205Z" fill="#de6743" stroke="#a04a28" stroke-width="5"/>
<path d="M60 249L82 269L102 249L122 269L142 249L162 269L182 249" fill="none" stroke="#ffcc80" stroke-width="9"/>
<rect x="40" y="194" width="162" height="38" rx="14" stroke="#a04a28" stroke-width="5" fill="#ff9358"/></svg>`;
const flags = `<svg viewBox="0 0 440 160" class="flags" overflow="visible">
<path d="M-10 35Q245 204 450 -25" stroke="#bc6b37" stroke-width="5" fill="none"/>
${["#fa6b51", "#ffc12b", "#23b7a3", "#fc7259", "#ffbb2f", "#24bfa6"].map((color, i) => `<path fill="${color}" d="M-30 0H30L5 63Q0 71-5 63Z" transform="translate(${25 + i * 72} ${[56, 85, 103, 101, 77, 31][i]}) rotate(${[28, 18, 4, -10, -24, -35][i]})"/>`).join("")}</svg>`;
export const room = `<div class="room" aria-hidden="true">
<div class="floor"></div>${panes}${shelf}${plant}${flags}
<div class="mirror">${flags}</div>
<div class="rug"></div>
</div>`;

export const logo = `<svg class="logo" viewBox="0 0 414 133" role="img" aria-label="Pipalo">
<g stroke="#593322" stroke-linejoin="round" text-anchor="middle" font-family="Fredoka" font-size="114" font-weight="700">
${[19, 11, 0].map((width) => `<g stroke-width="${width}" ${width === 19 ? 'stroke="#fff9e0"' : ""}>${[..."Pipalo"].map((l, i) => `<text transform="translate(${[56, 113, 166, 233, 285, 337][i]} ${[101, 95, 91, 95, 98, 105][i]}) rotate(${[-10, -5, -3, 4, 8, 11][i]})" fill="${["#ff7653", "#ffc031", "#0fc6a4", "#ff7955", "#ffc031", "#15b8c4"][i]}">${l}</text>`).join("")}</g>`).join("")}</g></svg>`;
