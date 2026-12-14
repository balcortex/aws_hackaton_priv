// Art is drawn in layers so individual parts can move without deforming the face.
const eye = (x: number) => `
<g transform="translate(${x} 129)">
<g class="eye">
  <ellipse rx="22" ry="28" fill="#fffdf3" stroke-width="3.6"/>
  <g class="gaze">
  <ellipse cx="2" cy="2" rx="17.5" ry="23" fill="#422037" stroke="none"/>
  <path d="M-12 13Q1 22 16 12Q3 33-12 13" fill="#ac5741" stroke="none"/>
  <circle cx="8" cy="-7" r="7" fill="white" stroke="none"/>
  <circle cx="-5" cy="5" r="3" fill="#ffd693" stroke="none"/>
</g></g>
<path class="happy-eye" d="M-18 5 Q-2 -18 18 5" fill="none" stroke-width="7"/>
</g>`;

export const pipo = `
<svg viewBox="0 0 360 330" class="pipo" aria-hidden="true" overflow="visible">
<g class="body-hop" stroke="#52291d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="#ffb332">
  <g class="tail">
    <path d="M115 277C73 295 23 272 23 236C23 215 40 213 52 227Q73 253 107 240Z"/>
    <path d="M45 264Q23 246 26 228Q34 212 51 230L60 240L46 237L51 248L40 247Z" fill="#fff1cf" stroke="none"/>
  </g>
  <path d="M136 199Q87 240 102 286C113 321 229 322 248 284Q261 240 216 199Z"/>
  <ellipse class="belly" cx="178" cy="270" rx="47" ry="37" stroke="none" fill="#fff0cf"/>
  <path d="M115 253C78 242 68 296 97 305Q131 314 142 296M239 254C274 243 286 295 253 305Q226 311 214 297"/>
  <path d="M129 212Q99 225 113 282C99 294 104 312 121 314H153C171 311 161 290 153 285L151 257"/>
  <path d="M119 313L120 304M133 314L134 303M243 305L243 296M257 303L256 295" stroke-width="3.5" fill="none"/>
  <g class="resting-paw">
    <path d="M218 213Q247 232 235 282C248 296 242 315 227 315H196C179 314 183 294 191 285L191 259"/>
    <path d="M222 314L222 304M208 314L208 304" stroke-width="3.5" fill="none"/>
  </g>
  <g class="paw">
    <path d="M210 267C233 293 257 270 288 232C324 234 348 194 336 181Q330 174 323 179C328 163 310 155 301 170C299 153 278 159 278 181C261 161 248 186 254 206L217 214"/>
    <g fill="#fff0cf" stroke="none">
      <path d="M260 204C253 182 264 172 279 189Q281 156 298 166L301 177Q315 156 321 184Q343 174 334 202Q321 227 289 228L278 220L275 226L265 214L257 214Z"/>
    </g>
    <g fill="#b65c3e" stroke="none">
      <ellipse cx="272" cy="193" rx="6" ry="8"/><ellipse cx="290" cy="178" rx="6" ry="9"/>
      <ellipse cx="311" cy="181" rx="6" ry="9" transform="rotate(22 311 181)"/>
      <ellipse cx="325" cy="195" rx="6" ry="8" transform="rotate(30 325 195)"/>
      <path d="M281 208C279 198 293 189 301 190C312 191 315 205 312 213C308 223 282 218 281 208"/>
    </g>
  </g>
  <g class="scarf" fill="#13c4ad">
    <path class="scarf-knot" d="M127 214Q100 236 75 214Q76 199 113 200M120 214Q124 237 91 244L95 213"/>
    <path d="M111 198Q174 176 239 200Q227 239 193 264Q166 242 109 223Z"/>
    <path d="M121 215Q188 221 230 205L211 232Q176 220 141 228Z" fill="#009d95" stroke="none"/>
    <path d="M179 233l6 3 7-6 1 8 7 3-7 4-1 6-5-6-7 1 3-7Z" stroke="none" fill="#fff2a3"/>
  </g>
  <g class="nod"><g class="head">
    <g class="ear left-ear"><g class="flop-left">
    <path fill="#aa502b" d="M117 64C80 29 41 49 20 89C0 123 18 165 47 168Q67 170 92 131Z"/>
    <path fill="#ca682d" stroke="none" d="M20 130Q5 78 72 54Q108 50 92 67Q53 55 20 130"/>
    </g></g>
    <path d="M68 129Q71 65 127 45Q118 28 141 27L160 30Q141 4 172 12Q198 17 200 42C252 44 291 89 284 145C281 196 235 220 177 219C112 219 58 194 68 129Z"/>
    <path d="M73 134Q71 81 132 49Q115 25 170 37Q142 7 176 18Q193 23 196 45L185 42Q196 52 166 55Q91 72 73 134" fill="#ffd462" stroke="none"/>
    <path d="M126 137Q173 146 166 72Q176 58 184 77Q181 135 226 142L214 180L130 182Z" fill="#ffdd87" stroke="none"/>
    <g class="ear right-ear"><g class="flop-right">
    <path fill="#a84928" d="M230 56C239 39 270 49 291 65C325 88 345 135 321 157C302 176 269 162 257 130Q245 104 240 78"/>
    <path d="M243 54C270 39 337 103 327 135Q301 70 243 54" stroke="none" fill="#d7752c"/>
    </g></g>
    <path class="brows" d="M104 90Q117 76 131 81M207 80Q223 74 234 86" fill="none" stroke-width="7"/>
    ${eye(126)}${eye(215)}
    <g fill="#ff8750" stroke="none"><ellipse cx="99" cy="161" rx="15" ry="8"/><ellipse cx="242" cy="159" rx="15" ry="8"/></g>
    <path fill="#fff1cd" stroke="none" d="M109 184Q108 158 143 155Q169 128 197 155Q233 158 230 186C225 224 113 224 109 184"/>
    <g class="mouth">
      <path fill="#63222a" d="M139 174Q154 181 170 166Q184 181 202 173C194 217 149 218 139 174Z" stroke-width="3"/>
      <path fill="#ff7780" stroke="none" d="M149 192Q166 177 193 192Q173 219 149 192"/>
    </g>
    <g class="closed-mouth">
      <path d="M147 179Q170 189 194 179" fill="none" stroke="#63222a" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g class="round-mouth">
      <ellipse cx="170" cy="187" rx="14" ry="17" fill="#63222a" stroke-width="3"/>
      <path d="M160 194Q170 187 180 194Q170 209 160 194" stroke="none" fill="#ff7780"/>
    </g>
    <path fill="#fff1cd" d="M129 170Q151 192 170 165Q194 190 211 168" stroke-width="4"/>
    <path d="M170 165V155" stroke-width="4"/>
    <path fill="#49232a" d="M153 151C147 138 189 136 187 149Q173 172 153 151"/>
    <ellipse cx="164" cy="146" rx="7" ry="3" fill="#a36854" stroke="none"/>
  </g></g>
</g></svg>`;
