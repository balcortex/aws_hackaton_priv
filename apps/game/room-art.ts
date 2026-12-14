// Original flat cartoon SVG artwork for all 23 room animals and fruits.
// Primary body shapes use `var(--paint, <default>)` so color-picking recolors cleanly.

export const roomArt: Record<string, string> = {
  // --- 12 Animals ---
  elephant: `<ellipse cx="24" cy="56" rx="18" ry="25" fill="var(--paint, #9aa8ba)"/>
<ellipse cx="24" cy="58" rx="10" ry="15" fill="#00000018" stroke="none"/>
<ellipse cx="92" cy="56" rx="18" ry="25" fill="var(--paint, #9aa8ba)"/>
<ellipse cx="92" cy="58" rx="10" ry="15" fill="#00000018" stroke="none"/>
<circle cx="58" cy="54" r="32" fill="var(--paint, #9aa8ba)"/>
<path d="M40 66Q38 78 46 80Q48 72 48 67" fill="#fffdf0"/>
<path d="M76 66Q78 78 70 80Q68 72 68 67" fill="#fffdf0"/>
<path d="M50 61Q49 92 67 96Q80 98 81 86Q82 78 74 79Q71 84 66 83Q61 81 65 61" fill="var(--paint, #9aa8ba)"/>
<circle cx="45" cy="48" r="4" fill="#562e20" stroke="none"/>
<circle cx="71" cy="48" r="4" fill="#562e20" stroke="none"/>
<circle cx="38" cy="58" r="4.5" fill="#ff9db288" stroke="none"/>
<circle cx="78" cy="58" r="4.5" fill="#ff9db288" stroke="none"/>`,

  cat: `<path d="M24 52L20 18L48 33Z" fill="var(--paint, #ffa64d)"/>
<path d="M27 44L25 25L41 34Z" fill="#ff9db2" stroke="none"/>
<path d="M92 52L96 18L68 33Z" fill="var(--paint, #ffa64d)"/>
<path d="M89 44L91 25L75 34Z" fill="#ff9db2" stroke="none"/>
<ellipse cx="58" cy="64" rx="38" ry="33" fill="var(--paint, #ffa64d)"/>
<path d="M51 33V43M58 31V44M65 33V43" stroke="#00000028" stroke-width="4.5"/>
<circle cx="43" cy="58" r="4.2" fill="#562e20" stroke="none"/>
<circle cx="73" cy="58" r="4.2" fill="#562e20" stroke="none"/>
<path d="M53 66H63L58 72Z" fill="#ff7d95" stroke-width="3.5"/>
<path d="M58 72Q53 79 47 76M58 72Q63 79 69 76" fill="none" stroke-width="3.8"/>
<path d="M16 64H32M18 74H33M84 64H100M83 74H98" fill="none" stroke-width="3.5"/>`,

  dog: `<ellipse cx="22" cy="60" rx="14" ry="26" transform="rotate(14 22 60)" fill="var(--paint, #d99252)"/>
<ellipse cx="22" cy="60" rx="14" ry="26" transform="rotate(14 22 60)" fill="#0000001c"/>
<ellipse cx="94" cy="60" rx="14" ry="26" transform="rotate(-14 94 60)" fill="var(--paint, #d99252)"/>
<ellipse cx="94" cy="60" rx="14" ry="26" transform="rotate(-14 94 60)" fill="#0000001c"/>
<ellipse cx="58" cy="59" rx="34" ry="33" fill="var(--paint, #d99252)"/>
<ellipse cx="58" cy="72" rx="19" ry="15" fill="#fff4cc" stroke="none"/>
<path d="M53 77Q58 88 63 77" fill="#ff7d95" stroke-width="3.5"/>
<ellipse cx="58" cy="65" rx="7.5" ry="5.5" fill="#562e20" stroke="none"/>
<path d="M58 70Q52 77 46 74M58 70Q64 77 70 74" fill="none" stroke-width="3.8"/>
<circle cx="44" cy="52" r="4.2" fill="#562e20" stroke="none"/>
<circle cx="72" cy="52" r="4.2" fill="#562e20" stroke="none"/>`,

  rabbit: `<ellipse cx="41" cy="30" rx="11" ry="25" transform="rotate(-10 41 30)" fill="var(--paint, #ece4d8)"/>
<ellipse cx="41" cy="31" rx="5.5" ry="17" transform="rotate(-10 41 31)" fill="#ffb0c4" stroke="none"/>
<ellipse cx="75" cy="30" rx="11" ry="25" transform="rotate(10 75 30)" fill="var(--paint, #ece4d8)"/>
<ellipse cx="75" cy="31" rx="5.5" ry="17" transform="rotate(10 75 31)" fill="#ffb0c4" stroke="none"/>
<ellipse cx="58" cy="72" rx="34" ry="28" fill="var(--paint, #ece4d8)"/>
<circle cx="44" cy="67" r="4" fill="#562e20" stroke="none"/>
<circle cx="72" cy="67" r="4" fill="#562e20" stroke="none"/>
<circle cx="35" cy="75" r="4.5" fill="#ffb0c488" stroke="none"/>
<circle cx="81" cy="75" r="4.5" fill="#ffb0c488" stroke="none"/>
<path d="M53 73H63L58 79Z" fill="#ff8ba7" stroke-width="3.2"/>
<path d="M58 79Q53 85 48 82M58 79Q63 85 68 82" fill="none" stroke-width="3.5"/>`,

  turtle: `<path d="M18 76L9 72L17 82" fill="var(--paint, #59be68)"/>
<rect x="26" y="76" width="14" height="17" rx="6" fill="var(--paint, #59be68)"/>
<rect x="64" y="76" width="14" height="17" rx="6" fill="var(--paint, #59be68)"/>
<rect x="26" y="76" width="14" height="17" rx="6" fill="#ffffff30" stroke="none"/>
<rect x="64" y="76" width="14" height="17" rx="6" fill="#ffffff30" stroke="none"/>
<path d="M77 69Q92 67 97 56Q104 45 93 40Q81 36 77 49Q75 56 72 60" fill="var(--paint, #59be68)"/>
<path d="M77 69Q92 67 97 56Q104 45 93 40Q81 36 77 49Q75 56 72 60" fill="#ffffff30" stroke="none"/>
<path d="M18 74C18 36 82 36 82 74Z" fill="var(--paint, #59be68)"/>
<path d="M35 50L50 45L65 50L60 66H40Z" fill="#00000018" stroke-width="3.5"/>
<path d="M35 50L23 56M65 50L77 56M40 66L33 74M60 66L67 74" fill="none" stroke-width="3.2"/>
<rect x="14" y="71" width="72" height="11" rx="5.5" fill="#f6d67a"/>
<circle cx="91" cy="48" r="3.5" fill="#562e20" stroke="none"/>
<path d="M90 57Q96 58 98 54" fill="none" stroke-width="3.2"/>`,

  frog: `<circle cx="35" cy="36" r="17" fill="var(--paint, #62c956)"/>
<circle cx="81" cy="36" r="17" fill="var(--paint, #62c956)"/>
<ellipse cx="58" cy="68" rx="42" ry="30" fill="var(--paint, #62c956)"/>
<ellipse cx="58" cy="80" rx="28" ry="14" fill="#fff2b2" stroke="none"/>
<circle cx="35" cy="36" r="10" fill="#ffffff"/>
<circle cx="81" cy="36" r="10" fill="#ffffff"/>
<circle cx="36" cy="36" r="4.8" fill="#562e20" stroke="none"/>
<circle cx="80" cy="36" r="4.8" fill="#562e20" stroke="none"/>
<circle cx="30" cy="65" r="5" fill="#ff9db288" stroke="none"/>
<circle cx="86" cy="65" r="5" fill="#ff9db288" stroke="none"/>
<path d="M38 66Q58 81 78 66" fill="none" stroke-width="4.5"/>`,

  whale: `<path d="M52 29Q48 14 38 15M56 29Q60 14 70 15M54 29V11" fill="none" stroke="#6cd4ff" stroke-width="5"/>
<path d="M12 68C12 37 46 31 66 44C78 52 83 62 93 58C95 48 103 44 107 49C105 56 101 61 98 64C103 68 107 72 106 79C99 81 94 76 91 71C80 86 58 92 38 90C20 88 12 79 12 68Z" fill="var(--paint, #4fa8eb)"/>
<path d="M15 73Q39 71 57 88Q34 92 20 84Q15 80 15 73Z" fill="#fff7dc" stroke="none"/>
<path d="M27 76V86M39 77V88M50 81V87" stroke="#562e20" stroke-width="3.2"/>
<circle cx="32" cy="59" r="4" fill="#562e20" stroke="none"/>
<path d="M20 71Q31 76 42 71" fill="none" stroke-width="3.8"/>`,

  lion: `<path d="M58 12L66 20L77 16L81 26L93 27L92 38L102 44L97 54L104 64L95 72L98 83L87 86L84 97L73 95L66 104L58 98L50 104L43 95L32 97L29 86L18 83L21 72L12 64L19 54L14 44L24 38L23 27L35 26L39 16L50 20Z" fill="var(--paint, #ffbe3b)"/>
<path d="M58 12L66 20L77 16L81 26L93 27L92 38L102 44L97 54L104 64L95 72L98 83L87 86L84 97L73 95L66 104L58 98L50 104L43 95L32 97L29 86L18 83L21 72L12 64L19 54L14 44L24 38L23 27L35 26L39 16L50 20Z" fill="#00000024"/>
<circle cx="35" cy="36" r="10" fill="var(--paint, #ffbe3b)"/>
<circle cx="81" cy="36" r="10" fill="var(--paint, #ffbe3b)"/>
<circle cx="58" cy="60" r="28" fill="var(--paint, #ffbe3b)"/>
<ellipse cx="58" cy="70" rx="14" ry="11" fill="#fff4cc" stroke="none"/>
<path d="M52 63H64L58 70Z" fill="#562e20" stroke="none"/>
<path d="M58 70Q53 76 48 73M58 70Q63 76 68 73" fill="none" stroke-width="3.6"/>
<circle cx="46" cy="54" r="3.8" fill="#562e20" stroke="none"/>
<circle cx="70" cy="54" r="3.8" fill="#562e20" stroke="none"/>`,

  chick: `<path d="M46 92V104M46 101L39 104M46 101L52 104M70 92V104M70 101L64 104M70 101L77 104" fill="none" stroke="#ff8330" stroke-width="5"/>
<ellipse cx="22" cy="64" rx="11" ry="16" transform="rotate(24 22 64)" fill="var(--paint, #ffd83b)"/>
<ellipse cx="94" cy="64" rx="11" ry="16" transform="rotate(-24 94 64)" fill="var(--paint, #ffd83b)"/>
<path d="M54 24Q50 11 58 14Q64 9 63 23" fill="var(--paint, #ffd83b)"/>
<ellipse cx="58" cy="60" rx="34" ry="34" fill="var(--paint, #ffd83b)"/>
<circle cx="44" cy="54" r="4.2" fill="#562e20" stroke="none"/>
<circle cx="72" cy="54" r="4.2" fill="#562e20" stroke="none"/>
<circle cx="35" cy="63" r="4.8" fill="#ff947888" stroke="none"/>
<circle cx="81" cy="63" r="4.8" fill="#ff947888" stroke="none"/>
<path d="M50 61L58 56L66 61L58 71Z" fill="#ff8330" stroke-width="3.8"/>`,

  butterfly: `<path d="M54 35Q44 16 35 19M62 35Q72 16 81 19" fill="none" stroke-width="4"/>
<path d="M54 55C36 22 9 27 12 52C14 68 35 67 52 63Z" fill="var(--paint, #ff7eb6)"/>
<path d="M62 55C80 22 107 27 104 52C102 68 81 67 64 63Z" fill="var(--paint, #ff7eb6)"/>
<path d="M53 63C34 65 18 76 24 91C30 103 49 95 55 76Z" fill="var(--paint, #ff7eb6)"/>
<path d="M63 63C82 65 98 76 92 91C86 103 67 95 61 76Z" fill="var(--paint, #ff7eb6)"/>
<circle cx="31" cy="48" r="8" fill="#ffe478" stroke="none"/>
<circle cx="85" cy="48" r="8" fill="#ffe478" stroke="none"/>
<circle cx="37" cy="82" r="5.5" fill="#fff5cc" stroke="none"/>
<circle cx="79" cy="82" r="5.5" fill="#fff5cc" stroke="none"/>
<ellipse cx="58" cy="61" rx="7" ry="26" fill="#6b3e2e"/>`,

  dinosaur: `<path d="M29 22C17 22 14 35 23 40L32 41V66C32 78 39 84 44 84V98H56V86H71V98H83V84C93 84 104 82 107 73C99 75 93 72 89 65C84 53 68 51 54 57V36C54 25 43 22 29 22Z" fill="var(--paint, #5cc46b)"/>
<circle cx="65" cy="67" r="5" fill="#ffffff44" stroke="none"/>
<circle cx="77" cy="72" r="4" fill="#ffffff44" stroke="none"/>
<circle cx="54" cy="73" r="3.5" fill="#ffffff44" stroke="none"/>
<circle cx="30" cy="31" r="3.5" fill="#562e20" stroke="none"/>
<path d="M20 35Q26 39 32 36" fill="none" stroke-width="3.2"/>`,

  snail: `<path d="M14 88Q14 75 29 75H76Q85 75 88 64Q92 54 100 57Q107 60 103 73Q99 88 81 88Z" fill="#f5d79b"/>
<path d="M94 58L91 41M101 60L106 44" fill="none" stroke-width="4"/>
<circle cx="91" cy="39" r="4.5" fill="#ffffff"/>
<circle cx="106" cy="42" r="4.5" fill="#ffffff"/>
<circle cx="91" cy="39" r="2" fill="#562e20" stroke="none"/>
<circle cx="106" cy="42" r="2" fill="#562e20" stroke="none"/>
<circle cx="49" cy="57" r="28" fill="var(--paint, #f29b4b)"/>
<path d="M49 57m-2 0a6 6 0 1 1 8 6a12 12 0 1 1-16-8a18 18 0 1 1 24 12" fill="none" stroke-width="4"/>`,

  // --- 11 Fruits ---
  grape: `<path d="M58 28Q60 15 51 9" fill="none" stroke-width="6"/>
<path d="M58 24Q64 9 86 15Q80 32 58 24" fill="#7ac943"/>
<g fill="var(--paint, #8e4bd6)">
  <circle cx="42" cy="41" r="13"/><circle cx="58" cy="40" r="13"/><circle cx="74" cy="41" r="13"/>
  <circle cx="49" cy="57" r="13"/><circle cx="67" cy="57" r="13"/>
  <circle cx="58" cy="73" r="13"/>
  <circle cx="58" cy="89" r="11.5"/>
</g>
<g fill="#ffffff4d" stroke="none">
  <circle cx="38" cy="37" r="3.5"/><circle cx="54" cy="36" r="3.5"/><circle cx="70" cy="37" r="3.5"/>
  <circle cx="45" cy="53" r="3.5"/><circle cx="63" cy="53" r="3.5"/><circle cx="54" cy="69" r="3.5"/>
</g>`,

  apple: `<path d="M57 37Q60 21 50 10" fill="none" stroke-width="7"/>
<path d="M58 29Q59 4 92 9Q87 35 58 29" fill="#80c842"/>
<path d="M57 37C21 15 2 48 17 83Q31 117 57 104C92 121 106 73 104 56Q98 20 57 37" fill="var(--paint, #fa463a)"/>
<path d="M27 61Q29 44 42 46" stroke="#fff0c3" fill="none" stroke-width="9"/>`,

  banana: `<path d="M15 74Q76 94 84 26L81 12L96 10L98 30Q116 73 72 98Q38 115 11 83Z" fill="var(--paint, #ffd933)"/>
<path d="M21 84Q80 101 95 47" fill="none" stroke="#0000001f" stroke-width="7"/>
<path d="M12 80L20 86M84 15L95 13" stroke-width="9"/>`,

  strawberry: `<path d="M58 32C30 30 20 55 34 80C44 97 53 105 58 105C63 105 72 97 82 80C96 55 86 30 58 32Z" fill="var(--paint, #f5424e)"/>
<path d="M58 28L40 20L46 34L32 37L47 41L58 34L69 41L84 37L70 34L76 20Z" fill="#6bc445"/>
<path d="M58 26V13" fill="none" stroke-width="5.5"/>
<g fill="#ffe885" stroke="none">
  <ellipse cx="44" cy="54" rx="2.6" ry="4"/><ellipse cx="58" cy="52" rx="2.6" ry="4"/><ellipse cx="72" cy="54" rx="2.6" ry="4"/>
  <ellipse cx="49" cy="70" rx="2.6" ry="4"/><ellipse cx="67" cy="70" rx="2.6" ry="4"/>
  <ellipse cx="58" cy="86" rx="2.6" ry="4"/>
</g>`,

  pear: `<path d="M58 26Q60 13 52 8" fill="none" stroke-width="6"/>
<path d="M59 22Q66 8 86 15Q79 30 59 22" fill="#6bc445"/>
<path d="M58 26C44 26 40 43 37 54C30 66 24 76 31 91C38 104 51 106 58 106C65 106 78 104 85 91C92 76 86 66 79 54C76 43 72 26 58 26Z" fill="var(--paint, #a6d644)"/>
<path d="M40 72Q41 85 50 91" fill="none" stroke="#ffffff66" stroke-width="7"/>`,

  watermelon: `<path d="M12 45C15 92 50 106 77 95C96 87 106 67 104 45Z" fill="#4db85c"/>
<path d="M20 45C23 82 51 94 74 85C89 79 97 63 96 45Z" fill="#fff9e6" stroke="none"/>
<path d="M25 45C28 76 52 87 72 79C85 74 91 60 91 45Z" fill="var(--paint, #f74d59)"/>
<g fill="#562e20" stroke="none">
  <ellipse cx="43" cy="58" rx="3" ry="5" transform="rotate(-18 43 58)"/>
  <ellipse cx="58" cy="61" rx="3" ry="5"/>
  <ellipse cx="73" cy="58" rx="3" ry="5" transform="rotate(18 73 58)"/>
  <ellipse cx="51" cy="72" rx="2.8" ry="4.5" transform="rotate(-10 51 72)"/>
  <ellipse cx="66" cy="72" rx="2.8" ry="4.5" transform="rotate(10 66 72)"/>
</g>`,

  pineapple: `<path d="M58 43L42 15L54 27L58 8L62 27L74 15L58 43" fill="#55ba4c"/>
<path d="M53 43L27 25L45 36M63 43L89 25L71 36" fill="#55ba4c"/>
<ellipse cx="58" cy="73" rx="29" ry="33" fill="var(--paint, #ffbe2e)"/>
<path d="M37 56L72 91M49 45L83 79M34 75L61 102M79 56L44 91M67 45L33 79M82 75L55 102" fill="none" stroke="#562e2055" stroke-width="3.2"/>`,

  peach: `<path d="M58 31V15" fill="none" stroke-width="6"/>
<path d="M59 25Q68 10 88 18Q80 33 59 25" fill="#7ac943"/>
<path d="M58 36C41 24 18 39 20 66C22 90 46 104 58 105C70 104 94 90 96 66C98 39 75 24 58 36Z" fill="var(--paint, #ff9866)"/>
<path d="M58 36Q67 56 59 80" fill="none" stroke="#562e2055" stroke-width="4"/>
<path d="M34 55Q37 43 47 44" fill="none" stroke="#ffffff66" stroke-width="7"/>`,

  lemon: `<path d="M59 29Q69 12 87 19Q80 34 59 29" fill="#7ac943"/>
<path d="M16 58C24 31 50 24 72 28C88 31 96 44 103 54C107 58 107 62 103 66C95 79 79 92 54 91C32 90 20 77 13 67C9 62 11 59 16 58Z" fill="var(--paint, #ffe338)"/>
<path d="M34 49Q52 38 72 42" fill="none" stroke="#ffffff70" stroke-width="7"/>
<g fill="#562e2044" stroke="none">
  <circle cx="72" cy="73" r="2.5"/><circle cx="81" cy="67" r="2.5"/><circle cx="63" cy="77" r="2.2"/>
</g>`,

  mango: `<path d="M57 25Q58 13 51 9" fill="none" stroke-width="6"/>
<path d="M58 22Q67 9 86 17Q78 31 58 22" fill="#6bc445"/>
<path d="M56 26C35 27 22 49 27 74C32 97 56 108 75 101C92 94 94 79 84 68C75 58 84 36 69 28C65 26 60 26 56 26Z" fill="var(--paint, #ff9d2e)"/>
<path d="M39 51Q42 38 54 39" fill="none" stroke="#ffffff66" stroke-width="7"/>`,

  orange: `<path d="M58 28V14" fill="none" stroke-width="6"/>
<path d="M59 23Q68 9 88 16Q80 31 59 23" fill="#6bc445"/>
<circle cx="58" cy="66" r="37" fill="var(--paint, #ff8c24)"/>
<path d="M34 54Q39 40 53 41" fill="none" stroke="#ffffff66" stroke-width="7"/>
<g fill="#562e2044" stroke="none">
  <circle cx="73" cy="78" r="2.5"/><circle cx="80" cy="70" r="2.5"/><circle cx="65" cy="83" r="2.2"/>
</g>`,
};

const numberColors: Record<number, string> = {
  1: "#ff6b57",
  2: "#ffb82e",
  3: "#4cc264",
  4: "#3e9bf0",
  5: "#a15ce6",
};

export const numberArt: Record<number, string> = {
  1: `<path d="M50 32L37 42Q31 46 35 53Q39 59 46 55L50 52V83H40Q33 83 33 91Q33 99 40 99H77Q84 99 84 91Q84 83 77 83H67V24Q67 16 59 16Q53 16 50 22Z" fill="${numberColors[1]}"/>
<path d="M56 26V80" fill="none" stroke="#ffffff55" stroke-width="5"/>`,

  2: `<path d="M31 42Q32 16 59 16Q84 16 84 39Q84 53 71 65L53 82H78Q85 82 85 91Q85 99 78 99H36Q28 99 28 91Q28 85 34 80L58 57Q67 48 67 39Q67 31 58 31Q48 31 46 43Q45 49 38 49Q31 49 31 42Z" fill="${numberColors[2]}"/>
<path d="M44 27Q57 21 71 29" fill="none" stroke="#ffffff55" stroke-width="5"/>`,

  3: `<path d="M32 34Q35 16 58 16Q82 16 82 36Q82 48 71 54Q85 60 85 75Q85 100 57 100Q34 100 30 82Q29 75 37 74Q44 73 46 80Q48 85 57 85Q67 85 67 74Q67 63 54 63H49Q42 63 42 55Q42 48 49 48H54Q65 48 65 37Q65 30 57 30Q49 30 47 36Q45 42 38 41Q31 40 32 34Z" fill="${numberColors[3]}"/>
<path d="M45 25Q59 20 71 28" fill="none" stroke="#ffffff55" stroke-width="5"/>`,

  4: `<path d="M62 17Q69 17 72 22Q75 26 75 31V64H82Q89 64 89 72Q89 80 82 80H75V91Q75 99 66 99Q58 99 58 91V80H32Q24 80 24 71Q24 66 28 61L55 21Q58 17 62 17ZM58 64V41L42 64Z" fill="${numberColors[4]}"/>
<path d="M66 27V88" fill="none" stroke="#ffffff55" stroke-width="5"/>`,

  5: `<path d="M38 17H77Q84 17 84 25Q84 33 77 33H51L49 47Q54 44 61 44Q85 44 85 71Q85 100 57 100Q35 100 31 83Q30 76 38 75Q45 74 47 80Q49 85 57 85Q68 85 68 71Q68 58 56 58Q49 58 44 63Q39 67 34 64Q30 61 31 55L34 24Q35 17 38 17Z" fill="${numberColors[5]}"/>
<path d="M43 24H74" fill="none" stroke="#ffffff55" stroke-width="5"/>`,
};

export function numberGlyph(count: number): SVGSVGElement {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<svg class="number-glyph" data-number="${count}" viewBox="0 0 116 116" fill="none" stroke="#562e20" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${numberArt[count] ?? ""}</svg>`;
  return wrap.firstElementChild as SVGSVGElement;
}

const pipoHeadShell = `<g class="head-ear-l">
<path fill="#aa502b" d="M117 64C80 29 41 49 20 89C0 123 18 165 47 168Q67 170 92 131Z"/>
<path fill="#ca682d" stroke="none" d="M20 130Q5 78 72 54Q108 50 92 67Q53 55 20 130"/>
</g>
<path d="M68 129Q71 65 127 45Q118 28 141 27L160 30Q141 4 172 12Q198 17 200 42C252 44 291 89 284 145C281 196 235 220 177 219C112 219 58 194 68 129Z"/>
<path d="M73 134Q71 81 132 49Q115 25 170 37Q142 7 176 18Q193 23 196 45L185 42Q196 52 166 55Q91 72 73 134" fill="#ffd462" stroke="none"/>
<path d="M126 137Q173 146 166 72Q176 58 184 77Q181 135 226 142L214 180L130 182Z" fill="#ffdd87" stroke="none"/>
<g class="head-ear-r">
<path fill="#a84928" d="M230 56C239 39 270 49 291 65C325 88 345 135 321 157C302 176 269 162 257 130Q245 104 240 78"/>
<path d="M243 54C270 39 337 103 327 135Q301 70 243 54" stroke="none" fill="#d7752c"/>
</g>`;

const pipoMuzzle = `<g fill="#ff8750" stroke="none"><ellipse cx="99" cy="161" rx="15" ry="8"/><ellipse cx="242" cy="159" rx="15" ry="8"/></g>
<path fill="#fff1cd" stroke="none" d="M109 184Q108 158 143 155Q169 128 197 155Q233 158 230 186C225 224 113 224 109 184"/>`;

const pipoNose = `<path d="M170 165V155" stroke-width="6"/>
<path fill="#49232a" d="M153 151C147 138 189 136 187 149Q173 172 153 151"/>
<ellipse cx="164" cy="146" rx="7" ry="3" fill="#a36854" stroke="none"/>`;

const pipoEye = (x: number) => `<g transform="translate(${x} 129)">
<ellipse rx="22" ry="28" fill="#fffdf3" stroke-width="6"/>
<ellipse cx="2" cy="2" rx="17" ry="22" fill="#422037" stroke="none"/>
<circle cx="8" cy="-7" r="7" fill="white" stroke="none"/>
</g>`;

export const headArt: Record<"yes" | "no", string> = {
  yes: `<path d="M47 19L58 8L69 19M47 97L58 108L69 97" fill="none" stroke="#24a456" stroke-width="6.5"/>
<g transform="translate(58 59) scale(0.235) translate(-172 -115)" stroke="#52291d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="#ffb332">
  <g class="head-face">${pipoHeadShell}
    <g class="head-features">${pipoMuzzle}
      <path d="M104 84Q118 68 134 75M205 74Q222 66 235 80" fill="none" stroke-width="10"/>
      <path d="M106 134Q124 108 144 134M196 134Q214 108 234 134" fill="none" stroke-width="11"/>
      <path fill="#63222a" d="M139 174Q154 181 170 166Q184 181 202 173C194 217 149 218 139 174Z" stroke-width="5"/>
      <path fill="#ff7780" stroke="none" d="M149 192Q166 177 193 192Q173 219 149 192"/>
      <path fill="#fff1cd" d="M129 170Q151 192 170 165Q194 190 211 168" stroke-width="6"/>
      ${pipoNose}
    </g>
  </g>
</g>`,

  no: `<path d="M16 47L5 58L16 69M100 47L111 58L100 69" fill="none" stroke="#e44240" stroke-width="6.5"/>
<g transform="translate(58 59) scale(0.235) translate(-172 -115)" stroke="#52291d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="#ffb332">
  <g class="head-face">${pipoHeadShell}
    <g class="head-features">${pipoMuzzle}
      <path d="M102 90Q117 75 133 78M236 90Q221 75 205 78" fill="none" stroke-width="10"/>
      ${pipoEye(126)}${pipoEye(215)}
      <path d="M142 184Q156 176 170 183Q184 190 198 181" fill="none" stroke="#63222a" stroke-width="10"/>
      ${pipoNose}
    </g>
  </g>
</g>`,
};

export function answerHead(kind: "yes" | "no"): SVGSVGElement {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<svg class="answer-head" data-head="${kind}" viewBox="0 0 116 116" fill="none" stroke="#562e20" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${headArt[kind]}</svg>`;
  return wrap.firstElementChild as SVGSVGElement;
}

export function roomPicture(id: string, colorHex?: string): SVGSVGElement {
  const wrap = document.createElement("div");
  const style = colorHex ? ` style="--paint:${colorHex}"` : "";
  wrap.innerHTML = `<svg class="room-art" data-item="${id}"${style} viewBox="0 0 116 116" fill="none" stroke="#562e20" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${roomArt[id] ?? ""}</svg>`;
  return wrap.firstElementChild as SVGSVGElement;
}
