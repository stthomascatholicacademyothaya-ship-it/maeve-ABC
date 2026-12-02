// Inline SVG icon system. The sprite lives in index.html (<svg id="iconSprite">).
export const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

export const THEME_ICON = Object.freeze({
  desert: "desert", forest: "tree", city: "building", mountain: "mountain", water: "wave",
  castle: "castle", paw: "paw", heart: "heart", compass: "compass",
});

/** Friendly mascot "Pip". Inline (not <use>) so CSS can animate the eyes and antenna. */
export const mascot = (cls = "") => `
<svg class="mascot ${cls}" viewBox="0 0 120 120" role="img" aria-label="Pip, your friendly guide">
  <g class="m-antenna"><path d="M60 26 C58 14 64 8 70 6" fill="none" stroke="#b9553a" stroke-width="5" stroke-linecap="round"/>
    <path class="m-star" d="M72 0l3 6 6.5 1-4.8 4.5 1.2 6.5L72 15l-5.900 3 1.2-6.500L62.500 7l6.500-1z" fill="#ffc94d"/></g>
  <ellipse cx="60" cy="70" rx="44" ry="42" fill="#f08a68"/>
  <ellipse cx="60" cy="84" rx="28" ry="22" fill="#ffd9c7"/>
  <g class="m-eyes"><ellipse cx="44" cy="62" rx="10" ry="12" fill="#fff"/><ellipse cx="76" cy="62" rx="10" ry="12" fill="#fff"/>
    <circle cx="46" cy="64" r="5.500" fill="#2f3a37"/><circle cx="78" cy="64" r="5.500" fill="#2f3a37"/>
    <circle cx="48" cy="61.500" r="1.800" fill="#fff"/><circle cx="80" cy="61.500" r="1.800" fill="#fff"/></g>
  <circle cx="30" cy="80" r="7" fill="#ff9d9d" opacity=".55"/><circle cx="90" cy="80" r="7" fill="#ff9d9d" opacity=".55"/>
  <path d="M48 82 Q60 96 72 82" fill="none" stroke="#2f3a37" stroke-width="5" stroke-linecap="round"/>
</svg>`;
