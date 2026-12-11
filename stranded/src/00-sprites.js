/* ==========================================================================
   Stranded — 16x16 Crisp Pixel-Art Sprite Generator
   All sprites drawn from compact 16x16 palette grids to crisp integer-scaled
   PNG data URIs (image-rendering: pixelated). Zero external network assets.
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  const PAL = {
    '.': null,
    'k': '#1e1915', // dark ink outline
    's': '#f2c6a0', // skin
    'S': '#d49a6a', // skin shadow
    'h': '#59331c', // hair brown
    'H': '#3c2010', // hair dark
    'r': '#c94a38', // bandana / red
    'b': '#2b6cb0', // shirt blue
    'B': '#1d4d82', // shirt dark
    'g': '#3b874b', // leaf green
    'G': '#245c30', // deep green
    'w': '#f8f5ec', // white / highlight
    'c': '#9ae6f5', // light cyan / glass / water
    'C': '#3182ce', // deep ocean blue
    'y': '#eab308', // brass / gold / egg yolk
    'Y': '#a16207', // dark brass / flame orange
    'o': '#f97316', // orange / fire / rust
    'd': '#8b5a2b', // driftwood / wood
    'D': '#5c3818', // dark wood / chocolate
    'm': '#94a3b8', // metal / silver
    'M': '#64748b', // dark stone / metal
    'p': '#f3e3b8'  // parchment / sand / dough
  };

  // Compact 16x16 grids
  const GRIDS = {
    maya_happy: [
      '.....hhhhhh.....',
      '....hHHHHHHh....',
      '...hrrrrrrrrh...',
      '...hssssssssk...',
      '...kskksskksk...',
      '...kssssssssk...',
      '...kSsrrrrsSk...',
      '....kssssssk....',
      '...kbbbbbbbbk...',
      '..ksbBBBBBBbsk..',
      '..kkbBBBBBBbkk..',
      '....kddddddk....',
      '....kddkkddk....',
      '....kdd..ddk....',
      '....kDD..DDk....',
      '................'
    ],
    maya_curious: [
      '.....hhhhhh.....',
      '....hHHHHHHh....',
      '...hrrrrrrrrh...',
      '...hssssssssk...',
      '...kskksskskk...',
      '...kssssssssk...',
      '...kSsskkssSk...',
      '....kssssssk....',
      '...kbbbbbbbbk..k',
      '..ksbBBBBBBbskcy',
      '...kbBBBBBBbkky.',
      '....kddddddk....',
      '....kddkkddk....',
      '....kdd..ddk....',
      '....kDD..DDk....',
      '................'
    ],
    maya_thinking: [
      '.....hhhhhh.....',
      '....hHHHHHHh....',
      '...hrrrrrrrrh...',
      '...hssssssssk...',
      '...ksSkssSssk...',
      '...kssssssssk...',
      '...kSsSkkssSk...',
      '....kssssssk....',
      '...kbbbbbbbbk...',
      '...ksBBBBBBsk...',
      '...kkBBBBBBkk...',
      '....kddddddk....',
      '....kddkkddk....',
      '....kdd..ddk....',
      '....kDD..DDk....',
      '................'
    ],
    maya_celebrating: [
      '.....hhhhhh.....',
      '....hHHHHHHh....',
      '...hrrrrrrrrh...',
      '...hssssssssk...',
      '...kskksskksk...',
      '...kssssssssk...',
      '.k.kSswkkwsSk.k.',
      'ksk.kssssssk.ksk',
      '.kbkbbbbbbbbkbk.',
      '..kkBBBBBBBBkk..',
      '....kBBBBBBk....',
      '....kddddddk....',
      '....kddkkddk....',
      '....kdd..ddk....',
      '....kDD..DDk....',
      '................'
    ],
    leo_teach: [
      '.....HHHHHH.....',
      '....hHHHHHHh....',
      '....hssssssk....',
      '...ksskkkkssk...',
      '...kskckkcksk...',
      '...kssssssssk...',
      '....ksskkssk....',
      '....kssssssk....',
      '...kggggggggk...',
      '..ksgGGGGGGgpp..',
      '..kkgGGGGGGkpk..',
      '....kddddddk....',
      '....kddkkddk....',
      '....kdd..ddk....',
      '....kDD..DDk....',
      '................'
    ],
    bottle: [
      '.......kk.......',
      '......kddk......',
      '......kcck......',
      '.....kcccck.....',
      '....kcwwwwck....',
      '...kcwppppwck...',
      '...kcwpDDpwck...',
      '...kcwppppwck...',
      '...kcwppppwck...',
      '...kcwppDDwck...',
      '...kcwppppwck...',
      '...kccwwwwcck...',
      '....kcccccck....',
      '....kCCCCCCk....',
      '.....kkkkkk.....',
      '................'
    ],
    chocolate: [
      '................',
      '..kkkkkkkkkkkk..',
      '..kDDDDDDDDDDk..',
      '..kDdDkDdDkDdk..',
      '..kDDDkDDDkDDk..',
      '..kkkkkkkkkkkk..',
      '..kDdDkDdDkDdk..',
      '..kDDDkDDDkDDk..',
      '..kppppppppppk..',
      '..krrrrrrrrrrk..',
      '..krrwwwwwwrrk..',
      '..krrrrrrrrrrk..',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................'
    ],
    seawater_jug: [
      '.....kkkkkk.....',
      '....kcccccck....',
      '....kccwwcck....',
      '.....kcccck.....',
      '...kkcccccckk...',
      '..kccCCCCCCcck..',
      '..kcCCCCCCCCck..',
      '..kcCCwCCwCCck..',
      '..kcCCCCCCCCck..',
      '..kcCCwCCCwCck..',
      '..kcCCCCCCCCck..',
      '..kCCCCCCCCCCk..',
      '...kCCCCCCCCk...',
      '....kkkkkkkk....',
      '................',
      '................'
    ],
    sugar_jar: [
      '....kkkkkkkk....',
      '...kddddddddk...',
      '....kkkkkkkk....',
      '...kcccccccck...',
      '...kcwwwwwwck...',
      '...kcwwwwwwck...',
      '...kcwmmmmwck...',
      '...kcwwwwwwck...',
      '...kcwwwwwwck...',
      '...kcwwwwwwck...',
      '...kcwwwwwwck...',
      '...kcccccccck...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................'
    ],
    candle_mould: [
      '.......oo.......',
      '......oyyo......',
      '.......kk.......',
      '....kkkkkkkk....',
      '....kyyyyyyk....',
      '....kyywwyyk....',
      '....kyyyyyyk....',
      '...kmmmmmmmmk...',
      '...kmMMMMMMmk...',
      '...kmMMMMMMmk...',
      '...kmMMMMMMmk...',
      '...kmMMMMMMmk...',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................'
    ],
    raw_fish: [
      '................',
      '................',
      '........kkkk....',
      '......kkmmmmkk..',
      '....kkmmmmmmmmk.',
      '..kkmmkmmmmmmmkk',
      '.kmmwwmmmmmmmmk.',
      '.kmmmmmmmmmmmmk.',
      '..kkmmmmmmmmkk..',
      '....kkkkmmmmk...',
      '........kkkk....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    egg: [
      '................',
      '......kkkk......',
      '.....kwwwwk.....',
      '....kwwwwwSk....',
      '...kwwwwwwSSk...',
      '...kwwwwwwSSk...',
      '...kwwyyyySSk...',
      '...kwyyyyyySk...',
      '...kwyyyyyySk...',
      '....kwwyySSk....',
      '.....kkkkkk.....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    rusty_knife: [
      '............kk..',
      '...........kmmk.',
      '..........kmmmk.',
      '.........kmmomk.',
      '........kmoomk..',
      '.......kmmomk...',
      '......kmommk....',
      '.....kmmmk......',
      '....kddkk.......',
      '...kdddk........',
      '..kDDdk.........',
      '..kkkk..........',
      '................',
      '................',
      '................',
      '................'
    ],
    flour_soda: [
      '....kkkkkkkk....',
      '...kppppppppk...',
      '..kpwwwwwwwwpk..',
      '..kpwccccccwpk..',
      '..kpwcwwwwcwpk..',
      '..kpwccccccwpk..',
      '..kpwwwwwwwwpk..',
      '..kpwwwwwwwwpk..',
      '..kppppppppppk..',
      '..kDDDDDDDDDDk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    citrus: [
      '......kggk......',
      '....kkGGGGkk....',
      '...kggggggggk...',
      '..kggwwggwwggk..',
      '..kgwggwwggwgk..',
      '..kggggggggggk..',
      '..kggwwggwwggk..',
      '..kgwggwwggwgk..',
      '...kggggggggk...',
      '....kkGGGGkk....',
      '......kkkk......',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    shelter: [
      '.......kk.......',
      '.....kkggkk.....',
      '...kkggggggkk...',
      '.kkggGGGGGGggkk.',
      'kggGGGGGGGGGGggk',
      'kdddddddddddddDk',
      '.kdd........ddk.',
      '.kdd..kkkk..ddk.',
      '.kdd..kDDk..ddk.',
      '.kdd..kDDk..ddk.',
      '.kdd..kDDk..ddk.',
      '.kdd..kDDk..ddk.',
      '.kDD..kkkk..DDk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................'
    ],
    lens_stand: [
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyyccccccyyk..',
      '..kyccwwwwccyk..',
      '..kycwcCCcwcyk..',
      '..kyccwwwwccyk..',
      '..kyyccccccyyk..',
      '...kkyyyyyykk...',
      '.....kkYYkk.....',
      '......kYYk......',
      '......kYYk......',
      '....kkYYYYkk....',
      '...kddddddddk...',
      '...kkkkkkkkkk...',
      '................',
      '................'
    ],
    solar_still: [
      '.......kk.......',
      '.....kkcckk.....',
      '...kkcwwwwckk...',
      '..kcwwccccwwck..',
      '.kccCCCCCCCCcck.',
      '.kcMMcCCCCcMMck.',
      '.kcMMckyykcMMck.',
      '.kcccckyykcccck.',
      '.kddddkyykddddk.',
      '.kDDDDkkkkDDDDk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    fire_pit: [
      '.......oo.......',
      '......oyyo......',
      '.....oywwyo.....',
      '....oyywwyyo....',
      '....koyyyyo.....',
      '...kddddddddk...',
      '..kMMdDDDDdMMk..',
      '.kMMMMddddMMMMk.',
      '.kMMkkMMMMkkMMk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    clay_oven: [
      '......kkkk......',
      '.....koooook....',
      '...kkoooooookk..',
      '..kooDDDDDDook..',
      '.kooDDppppDDook.',
      '.koDDppyyppDDok.',
      '.koDDppppppDDok.',
      '.kMMDDDDDDDDMMk.',
      '.kMMMMMMMMMMMMk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    multi_still: [
      '.....kkkkkk.....',
      '...kkcccccckk...',
      '..kcwwwwwwwwck..',
      '.kccMMMMMMMMcck.',
      '.kcMMccccccMMck.',
      '.kcMMyyyyyyMMck.',
      '.kcMMcCCCCcMMck.',
      '.kddddkyykddddk.',
      '.kDDDDkyykDDDDk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    signal_beacon: [
      '......yyyy......',
      '.....ywwwwy.....',
      '....yywwwwyy....',
      '.....koyyok.....',
      '.....kddddk.....',
      '....kddDDddk....',
      '...kdddDDdddk...',
      '...kMMdDDdMMk...',
      '..kMMMMddMMMMk..',
      '..kMMMMMMMMMMk..',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  };

  const CACHE = {};

  function renderURI(name, scale = 3) {
    const key = name + '@' + scale;
    if (CACHE[key]) return CACHE[key];
    const grid = GRIDS[name] || GRIDS.bottle;
    const cv = document.createElement('canvas');
    cv.width = 16 * scale;
    cv.height = 16 * scale;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < 16; y++) {
      const row = (grid[y] || '').padEnd(16, '.');
      for (let x = 0; x < 16; x++) {
        const col = PAL[row[x]];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
    const uri = cv.toDataURL('image/png');
    CACHE[key] = uri;
    return uri;
  }

  function imgHTML(name, alt = '', scale = 3, cls = '') {
    return `<img class="px-art ${cls}" src="${renderURI(name, scale)}" width="${16 * scale}" height="${16 * scale}" alt="${alt}">`;
  }

  STR.sprites = { GRIDS, PAL, renderURI, imgHTML };
})(window);
