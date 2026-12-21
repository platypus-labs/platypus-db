// What the platypus wears on a holiday (season.ts), drawn like its fedora: the same box on the
// dome of the head, with the brim or band near y 36; what rises higher overflows the box.
import type { Season } from "../season";

const WHITE = { fill: "#fbfbf8", stroke: "#c9c9c2" };
const GOLD = { fill: "#f2c230", stroke: "#9a7410" };

function parts(season: Season) {
  switch (season) {
    case "christmas":
      return (
        <>
          <path d="M12 34 C14 24 20 14 28 9 C22 9 12 13 5 21 C10 12 20 4 32 3.5 C42 3 49 10 52 34 Z" fill="#d42a2a" stroke="#7a1010" />
          <path d="M9 30 Q32 25 55 30 Q57.5 34.5 55 39 Q32 34 9 39 Q6.5 34.5 9 30 Z" {...WHITE} />
          <circle cx="5" cy="22" r="5" {...WHITE} />
        </>
      );
    case "newyear":
      return (
        <g transform="rotate(-14 32 36)">
          <path d="M18 36 L32 1 L46 36 Z" {...GOLD} />
          <path d="M24.2 20.5 L39.8 20.5 M21.4 27.5 L42.6 27.5 M27 13.5 L37 13.5" stroke="#7b3fb5" strokeWidth="2.6" />
          <ellipse cx="32" cy="36" rx="14.5" ry="2.6" fill="#d9a820" stroke="#9a7410" />
          <circle cx="32" cy="1" r="4.2" fill="#e8436a" />
        </g>
      );
    case "carnival":
      return (
        <>
          <path d="M14 34 C10 22 8 14 3 12 C14 8 26 14 32 30 Z" fill="#c92e5a" stroke="#5c1027" />
          <path d="M32 30 C38 14 50 6 61 10 C56 14 54 22 50 34 Z" fill="#2e9e6a" stroke="#0f4a2f" />
          <path d="M23 32 C25 18 29 6 32 -1 C35 6 39 18 41 32 Z" {...GOLD} />
          <path d="M12 31 Q32 37 52 31 L52 37 Q32 42 12 37 Z" fill="#4a3aa8" stroke="#221a5c" />
          <circle cx="3" cy="12" r="3" {...GOLD} />
          <circle cx="61" cy="10" r="3" {...GOLD} />
          <circle cx="32" cy="-1" r="3" fill="#c92e5a" stroke="#5c1027" />
        </>
      );
    case "easter":
      return (
        <>
          <path d="M21 33 C13 20 11 2 17 -10 C25 -3 29 15 28.5 31 Z" {...WHITE} />
          <path d="M20.5 27 C16 17 15 5 18 -4 C22 3 24.5 15 25 27 Z" fill="#f6b3c6" />
          <path d="M38 31 C39 14 45 -3 53 -8 C56 4 51 20 44 33 Z" {...WHITE} />
          <path d="M41 27 C43 15 47 3 51 -2 C52 7 49 18 45 27 Z" fill="#f6b3c6" />
          <path d="M11 37 Q32 24 53 37" fill="none" stroke="#e86f98" strokeWidth="3.2" strokeLinecap="round" />
        </>
      );
    case "halloween":
      return (
        <>
          <ellipse cx="32" cy="36" rx="31" ry="6" fill="#2a1f3a" stroke="#120c1c" />
          <path d="M48 35 C44 25 40 14 34 6 C31 1 26 -3 18 -4 C24 0 27 5 26 12 C24 20 20 28 16 35 Z" fill="#3b2b52" stroke="#120c1c" />
          <path d="M17 30.5 Q32 34.5 47 30.5 L48 35 Q32 39 16 35 Z" fill="#7b3fb5" />
          <rect x="28.5" y="31" width="7" height="6" rx="1" fill="none" stroke="#f0a030" strokeWidth="1.6" />
        </>
      );
  }
}

export function SeasonHat({ season }: { season: Season }) {
  return (
    <svg className="platypus-hat season-hat" viewBox="0 0 64 44" aria-hidden="true" focusable="false" strokeLinejoin="round">
      {parts(season)}
    </svg>
  );
}
