/* ==========================================================================
   Case File: The Poisoned River — Noir SVG Portraits & Opening Comic Cutscene
   Strictly crisp vector noir portraits (navy/charcoal + cyan/amber/green
   functional accents) with zero external URLs or xmlns links.
   Exposes window.RIV.art
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  const SUSPECTS = [
    {
      id: 'farm',
      name: 'The Farm',
      owner: 'Harlan Greaves',
      business: 'Silver Valley Agro',
      clearedBy: 1,
      alibiClue: 'Bulk fertiliser compound (NH₄NO₃) is soluble salt — cannot supply metallic copper flakes found in sediment.'
    },
    {
      id: 'construction',
      name: 'Construction Site',
      owner: 'Marcus Cole',
      business: 'Cole Riverfront Excavations',
      clearedBy: 2,
      alibiClue: 'Excavation silt is a muddy suspension that settles in 15 min; toxic green sample stays dissolved with zero Tyndall beam.'
    },
    {
      id: 'laundry',
      name: 'Commercial Laundry',
      owner: 'Vera Lin',
      business: 'Crystal Press Laundries',
      clearedBy: 3,
      alibiClue: 'Detergent salt crystallizes out of solution cleanly at 15 °C; emerald toxin stays dissolved in cold water.'
    },
    {
      id: 'recycler',
      name: 'The Metal Recycler',
      owner: 'Nadia Okafor',
      business: 'Ironworks Scrap & Smelt',
      clearedBy: 4,
      alibiClue: 'Coolant tracer gave Rf = 0.85 on chromatography, whereas the Silver River dye matched Rf = 0.65.'
    },
    {
      id: 'dyeworks',
      name: 'The Dye Works',
      owner: 'Viktor Krol',
      business: 'Emerald Textile Dye Works',
      culprit: true,
      alibiClue: 'Acid Emerald dye has Rf = 0.65 AND upstream diffusion plume places midnight release directly at Dye Works outfall at 01:00 AM.'
    }
  ];

  function portraitSVG(kind, expr = 'teach') {
    if (kind === 'investigator') {
      return `<svg viewBox="0 0 80 80" role="img" aria-label="Investigator silhouette portrait">
        <rect width="80" height="80" rx="8" fill="#0b1120"/>
        <circle cx="40" cy="40" r="34" fill="#131c2e" stroke="#06b6d4" stroke-width="2"/>
        <path d="M16 74 L24 48 L56 48 L64 74 Z" fill="#020617" stroke="#334155" stroke-width="1.5"/>
        <path d="M30 48 L40 62 L50 48" fill="none" stroke="#06b6d4" stroke-width="2"/>
        <ellipse cx="40" cy="34" rx="11" ry="13" fill="#020617"/>
        <path d="M18 25 L62 25 L52 15 L28 15 Z" fill="#1e293b" stroke="#06b6d4" stroke-width="1.5"/>
        <rect x="31" y="31" width="18" height="5" rx="2" fill="#06b6d4" opacity="0.85"/>
      </svg>`;
    }
    if (kind === 'vance') {
      const accent = expr === 'alert' ? '#f59e0b' : expr === 'brief' ? '#22c55e' : '#06b6d4';
      return `<svg viewBox="0 0 80 80" role="img" aria-label="Dr. Elena Vance portrait">
        <rect width="80" height="80" rx="8" fill="#0b1120"/>
        <circle cx="40" cy="40" r="34" fill="#131c2e" stroke="${accent}" stroke-width="2"/>
        <path d="M16 74 L22 50 L58 50 L64 74 Z" fill="#f8fafc" stroke="#334155" stroke-width="1.5"/>
        <path d="M32 50 L40 66 L48 50" fill="#0e7490"/>
        <circle cx="40" cy="34" r="13" fill="#f3d2b3"/>
        <path d="M26 35 C26 18 54 18 54 35 L54 44 L49 38 L31 38 L26 44 Z" fill="#1e293b"/>
        <rect x="30" y="30" width="9" height="6" rx="1.5" fill="none" stroke="#06b6d4" stroke-width="1.8"/>
        <rect x="41" y="30" width="9" height="6" rx="1.5" fill="none" stroke="#06b6d4" stroke-width="1.8"/>
        <line x1="39" y1="33" x2="41" y2="33" stroke="#06b6d4" stroke-width="1.8"/>
        <path d="M35 41 Q40 ${expr === 'alert' ? '39' : '44'} 45 41" fill="none" stroke="#475569" stroke-width="1.8"/>
      </svg>`;
    }
    const styles = {
      farm: { bg: '#1c2a1f', trim: '#f59e0b', skin: '#e8c29e', hair: '#78350f', hat: 'straw' },
      construction: { bg: '#262119', trim: '#d97706', skin: '#d8ab82', hair: '#334155', hat: 'hardhat' },
      laundry: { bg: '#162536', trim: '#06b6d4', skin: '#f1d5c2', hair: '#0f172a', hat: 'bun' },
      recycler: { bg: '#251f2b', trim: '#94a3b8', skin: '#8d5524', hair: '#18181b', hat: 'goggles' },
      dyeworks: { bg: '#0c2419', trim: '#22c55e', skin: '#d9d9d9', hair: '#111827', hat: 'collar' }
    };
    const st = styles[kind] || styles.farm;
    return `<svg viewBox="0 0 80 80" role="img" aria-label="${kind} suspect portrait">
      <rect width="80" height="80" rx="8" fill="${st.bg}"/>
      <path d="M16 76 L22 50 L58 50 L64 76 Z" fill="#0f172a" stroke="${st.trim}" stroke-width="2"/>
      <circle cx="40" cy="36" r="13" fill="${st.skin}"/>
      ${st.hat === 'hardhat' ? `<path d="M25 30 C25 18 55 18 55 30 Z" fill="#f59e0b" stroke="#0f172a" stroke-width="1.8"/><rect x="22" y="29" width="36" height="4" rx="2" fill="#d97706"/>` : ''}
      ${st.hat === 'straw' ? `<path d="M22 28 L58 28 L50 18 L30 18 Z" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>` : ''}
      ${st.hat === 'goggles' ? `<path d="M27 33 C27 19 53 19 53 33 Z" fill="#18181b"/><rect x="28" y="26" width="24" height="6" rx="3" fill="#06b6d4" stroke="#0f172a" stroke-width="1.5"/>` : ''}
      ${st.hat === 'bun' ? `<circle cx="40" cy="18" r="7" fill="${st.hair}"/><path d="M27 32 C27 20 53 20 53 32 Z" fill="${st.hair}"/>` : ''}
      ${st.hat === 'collar' ? `<path d="M27 32 C27 20 53 20 53 32 Z" fill="${st.hair}"/><polygon points="24,52 34,42 36,56" fill="#22c55e"/><polygon points="56,52 46,42 44,56" fill="#22c55e"/>` : ''}
      <circle cx="35" cy="35" r="1.8" fill="#0f172a"/>
      <circle cx="45" cy="35" r="1.8" fill="#0f172a"/>
      <line x1="35" y1="42" x2="45" y2="42" stroke="#0f172a" stroke-width="1.8"/>
    </svg>`;
  }

  function comicPanelSVG(idx) {
    if (idx === 0) {
      return `<svg viewBox="0 0 420 190" role="img" aria-label="Panel 1: Rainy midnight storm over Silver River">
        <defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070b14"/><stop offset="100%" stop-color="#172554"/></linearGradient></defs>
        <rect width="420" height="190" fill="url(#sky1)"/>
        <polygon points="0,120 70,70 150,95 240,65 340,92 420,60 420,190 0,190" fill="#0f172a"/>
        <path d="M0 142 Q120 124 220 145 T420 138 L420 190 L0 190 Z" fill="#1e293b"/>
        <path d="M90 154 Q180 142 290 156 T420 150 L420 176 Q260 180 110 166 Z" fill="#22c55e" opacity="0.55">
          <animate attributeName="opacity" values="0.35;0.75;0.35" dur="2.2s" repeatCount="indefinite"/>
        </path>
        <rect x="64" y="76" width="54" height="44" fill="#020617" stroke="#334155"/>
        <rect x="76" y="54" width="12" height="24" fill="#334155"/>
        <line x1="30" y1="10" x2="18" y2="55" stroke="#64748b" stroke-width="1.4" opacity="0.55"/>
        <line x1="140" y1="20" x2="128" y2="75" stroke="#64748b" stroke-width="1.4" opacity="0.55"/>
        <line x1="270" y1="12" x2="256" y2="68" stroke="#64748b" stroke-width="1.4" opacity="0.55"/>
        <line x1="360" y1="18" x2="346" y2="74" stroke="#64748b" stroke-width="1.4" opacity="0.55"/>
        <rect x="14" y="12" width="276" height="24" rx="4" fill="#f59e0b"/>
        <text x="22" y="28" font-size="11" font-weight="bold" fill="#0f172a">01:00 AM · SILVER RIVER INDUSTRIAL BEND</text>
      </svg>`;
    }
    if (idx === 1) {
      return `<svg viewBox="0 0 420 190" role="img" aria-label="Panel 2: Dawn headline and dying silver trout">
        <rect width="420" height="190" fill="#1e293b"/>
        <rect x="0" y="105" width="420" height="85" fill="#0f172a"/>
        <path d="M0 120 Q110 108 220 122 T420 115 L420 190 L0 190 Z" fill="#15803d" opacity="0.55"/>
        <ellipse cx="145" cy="146" rx="22" ry="7" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <polygon points="122,146 112,139 112,153" fill="#94a3b8"/>
        <text x="155" y="146" font-size="9" font-weight="bold" fill="#0f172a">×</text>
        <ellipse cx="290" cy="158" rx="18" ry="6" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
        <rect x="44" y="16" width="332" height="78" rx="4" fill="#faf7ef" stroke="#0f172a" stroke-width="2.5"/>
        <text x="210" y="34" text-anchor="middle" font-size="11" font-weight="bold" fill="#111827">SILVER RIVER GAZETTE · EXTRA</text>
        <line x1="60" y1="40" x2="360" y2="40" stroke="#111827" stroke-width="1.5"/>
        <text x="210" y="60" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#dc2626">TOXIC PLUME CLOSES WATER INTAKE!</text>
        <text x="210" y="79" text-anchor="middle" font-size="10.5" fill="#334155">5 upstream facilities under forensic investigation</text>
      </svg>`;
    }
    if (idx === 2) {
      return `<svg viewBox="0 0 420 190" role="img" aria-label="Panel 3: Dr. Elena Vance briefing at the Forensic Lab">
        <rect width="420" height="190" fill="#0b1220"/>
        <rect x="20" y="128" width="380" height="62" fill="#1e293b" stroke="#06b6d4" stroke-width="2"/>
        <circle cx="72" cy="74" r="34" fill="#131c2e" stroke="#06b6d4" stroke-width="2.5"/>
        <path d="M48 128 L56 92 L88 92 L96 128 Z" fill="#f8fafc"/>
        <circle cx="72" cy="70" r="14" fill="#f3d2b3"/>
        <path d="M57 70 C57 50 87 50 87 70 L87 82 L57 82 Z" fill="#1e293b"/>
        <rect x="61" y="66" width="10" height="6" fill="none" stroke="#06b6d4" stroke-width="1.8"/>
        <rect x="73" y="66" width="10" height="6" fill="none" stroke="#06b6d4" stroke-width="1.8"/>
        <polygon points="270,128 286,92 296,92 312,128" fill="#22c55e" opacity="0.85" stroke="#86efac" stroke-width="2"/>
        <polygon points="334,128 346,96 356,96 368,128" fill="#06b6d4" opacity="0.7" stroke="#67e8f9" stroke-width="2"/>
        <rect x="122" y="18" width="284" height="62" rx="10" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <text x="134" y="38" font-size="10.5" font-weight="bold" fill="#0e7490">Dr. Elena Vance (Lead Forensic Chemist):</text>
        <text x="134" y="55" font-size="10.2" fill="#0f172a">“Run the science tests on our bench first — then use</text>
        <text x="134" y="69" font-size="10.2" fill="#0f172a">hard chemistry evidence to eliminate suspects!”</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 420 190" role="img" aria-label="Panel 4: Suspect dossier board with 5 upstream facilities">
      <rect width="420" height="190" fill="#111827"/>
      <rect x="18" y="14" width="384" height="162" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="210" y="36" text-anchor="middle" font-size="12" font-weight="bold" fill="#f59e0b">SILVER RIVER CASE DOSSIER · 5 SUSPECTS</text>
      <g font-size="9" font-weight="bold" text-anchor="middle">
        <rect x="34" y="50" width="66" height="52" rx="4" fill="#0f172a" stroke="#22c55e"/><text x="67" y="74" fill="#f8fafc">The Farm</text><text x="67" y="90" fill="#f59e0b">ACTIVE</text>
        <rect x="108" y="50" width="66" height="52" rx="4" fill="#0f172a" stroke="#06b6d4"/><text x="141" y="74" fill="#f8fafc">Excavation</text><text x="141" y="90" fill="#f59e0b">ACTIVE</text>
        <rect x="182" y="50" width="66" height="52" rx="4" fill="#0f172a" stroke="#06b6d4"/><text x="215" y="74" fill="#f8fafc">Laundry</text><text x="215" y="90" fill="#f59e0b">ACTIVE</text>
        <rect x="256" y="50" width="66" height="52" rx="4" fill="#0f172a" stroke="#94a3b8"/><text x="289" y="74" fill="#f8fafc">Recycler</text><text x="289" y="90" fill="#f59e0b">ACTIVE</text>
        <rect x="330" y="50" width="60" height="52" rx="4" fill="#0f172a" stroke="#22c55e"/><text x="360" y="74" fill="#f8fafc">Dye Works</text><text x="360" y="90" fill="#f59e0b">ACTIVE</text>
      </g>
      <text x="210" y="134" text-anchor="middle" font-size="10" font-weight="bold" fill="#e2e8f0">1. Science Briefing &amp; Lab → 2. Case File → 3. Solve → 4. Check</text>
      <text x="210" y="154" text-anchor="middle" font-size="9.5" fill="#67e8f9">Investigate every clue to expose the culprit and restore Silver River!</text>
    </svg>`;
  }

  function openIntroComic(opts = {}) {
    const user = opts.user || { name: 'Investigator' };
    const onDone = opts.onDone || (() => {});
    const captions = [
      `Midnight · Silver River: Heavy rain lashes the valley while an unknown emerald plume spreads past Town Intake. Put on your lab coat, ${WAB.core.esc(user.name)}.`,
      'Dawn · Extra Edition: Residents spot dead trout near Town Intake. Five businesses stand upstream along Industrial Bend — and every owner denies responsibility.',
      'Silver River Forensics HQ: Dr. Elena Vance (Lead Forensic Chemist) briefs you: inspect particles, laser scattering, solubility curves, chromatography, and diffusion rates before charging anyone.',
      'Your Case Board is live: Science first, then Case File evidence, then eliminate innocent businesses one by one until the true culprit faces the Tribunal!'
    ];
    let step = 0;
    const bg = document.createElement('div');
    bg.className = 'sh-modal-bg';
    bg.id = 'rivIntroBg';
    bg.innerHTML = `<div class="sh-modal riv-intro-modal" role="dialog" aria-modal="true" aria-labelledby="rivIntroTitle">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">
        <h3 id="rivIntroTitle" style="margin:0">🕵️ Case Briefing: Midnight on Silver River</h3>
        <button type="button" class="btn mini" id="rivIntroSkip">Skip briefing</button>
      </div>
      <div class="riv-intro-stage" id="rivIntroStage"></div>
      <div class="comic-cap" id="rivIntroCap" style="border-radius:8px;margin-top:10px;border:1.5px solid var(--line)"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
        <span id="rivIntroDots" style="font-weight:700;color:var(--cyan)"></span>
        <button type="button" class="btn primary" id="rivIntroNext">Next Panel →</button>
      </div>
    </div>`;
    document.body.appendChild(bg);

    function draw() {
      bg.querySelector('#rivIntroStage').innerHTML = comicPanelSVG(step);
      bg.querySelector('#rivIntroCap').textContent = captions[step];
      bg.querySelector('#rivIntroDots').textContent = `Panel ${step + 1} of 4`;
      bg.querySelector('#rivIntroNext').textContent = step < 3 ? 'Next Panel →' : 'Open Case HQ →';
    }
    const finish = () => { bg.remove(); onDone(); };
    bg.querySelector('#rivIntroSkip').addEventListener('click', finish);
    bg.querySelector('#rivIntroNext').addEventListener('click', () => {
      if (step < 3) { step++; draw(); } else finish();
    });
    draw();
  }

  RIV.art = { SUSPECTS, portraitSVG, comicPanelSVG, openIntroComic };
})(window);
