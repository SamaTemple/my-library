// Decorative trinket SVGs (currently unused in main UI but kept for completeness)

function FramedPuppyTrinket() {
      return (
        <svg width="66" height="82" viewBox="0 0 66 82" xmlns="http://www.w3.org/2000/svg" aria-label="Framed Puppy">
          <rect x="4" y="6" width="58" height="72" rx="4" fill="#d9a89c" stroke="#8f544a" strokeWidth="3" />
          <rect x="10" y="12" width="46" height="60" rx="2" fill="#2c5e6f" />
          <ellipse cx="22" cy="40" rx="6" ry="12" fill="#8d5524" transform="rotate(-12 22 40)" />
          <ellipse cx="44" cy="40" rx="6" ry="12" fill="#8d5524" transform="rotate(12 44 40)" />
          <circle cx="33" cy="42" r="14" fill="#c68642" />
          <ellipse cx="33" cy="48" rx="7" ry="5" fill="#f1d3b3" />
          <circle cx="28" cy="40" r="2.1" fill="#1e0f0a" />
          <circle cx="38" cy="40" r="2.1" fill="#1e0f0a" />
          <ellipse cx="33" cy="46" rx="2.6" ry="1.8" fill="#1e0f0a" />
          <path d="M29 51 Q33 54 37 51" stroke="#1e0f0a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    }

    function SaltLampTrinket() {
      return (
        <svg width="56" height="78" viewBox="0 0 56 78" xmlns="http://www.w3.org/2000/svg" className="salt-glow" aria-label="Salt Lamp">
          <ellipse cx="28" cy="70" rx="18" ry="6" fill="#4e2a1e" />
          <path d="M16 68 Q12 44 22 24 Q28 10 34 22 Q44 44 40 68 Z" fill="#ffb347" opacity="0.95" />
          <path d="M22 66 Q20 46 28 28 Q35 44 34 66 Z" fill="#ffd9a0" opacity="0.85" />
        </svg>
      );
    }

    function MarbleBustTrinket() {
      return (
        <svg width="58" height="84" viewBox="0 0 58 84" xmlns="http://www.w3.org/2000/svg" aria-label="Marble Bust">
          <rect x="14" y="68" width="30" height="10" rx="2" fill="#d4d4d8" />
          <path d="M18 68 L22 50 L36 50 L40 68 Z" fill="#e4e4e7" />
          <path d="M14 54 Q29 44 44 54 L42 68 L16 68 Z" fill="#f4f4f5" />
          <rect x="25" y="38" width="8" height="14" fill="#e4e4e7" />
          <ellipse cx="29" cy="28" rx="11" ry="14" fill="#fafafa" />
          <path d="M19 24 Q29 10 39 24 Q36 18 29 18 Q22 18 19 24 Z" fill="#d4d4d8" />
        </svg>
      );
    }

    function DetectiveSilhouetteTrinket() {
      return (
        <svg width="62" height="78" viewBox="0 0 62 78" xmlns="http://www.w3.org/2000/svg" aria-label="Detective Silhouette">
          <ellipse cx="31" cy="70" rx="20" ry="5" fill="#18181b" opacity="0.55" />
          <path d="M16 70 Q18 44 31 44 Q44 44 46 70 Z" fill="#27272a" />
          <circle cx="31" cy="34" r="10" fill="#18181b" />
          <path d="M12 29 Q31 23 50 29 L42 26 Q31 12 20 26 Z" fill="#18181b" />
          <circle cx="44" cy="46" r="7" fill="none" stroke="#f9a8d4" strokeWidth="2.5" />
          <line x1="49" y1="51" x2="55" y2="57" stroke="#f9a8d4" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

window.FramedPuppyTrinket = FramedPuppyTrinket;
window.SaltLampTrinket = SaltLampTrinket;
window.MarbleBustTrinket = MarbleBustTrinket;
window.DetectiveSilhouetteTrinket = DetectiveSilhouetteTrinket;
