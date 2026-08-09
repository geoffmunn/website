// 'TAKEOVER'....WALWYN
// set up sound and colour codes. Anything starting with U is a sound or colour

/**
 * Sound effect constants — keys prefixed with 'U' map to audio URLs.
 * Used throughout the game for all sound playback.
 */
var SOUND_EFFECTS = {
  U1: 'assets/sounds/beep.wav',
  U2: 'assets/sounds/buzz.wav',
  U3: 'assets/sounds/chime.wav',
  U4: 'assets/sounds/click.wav',
  U5: 'assets/sounds/tone.wav'
};

/**
 * Colour code constants — keys prefixed with 'UC' map to hex colour values.
 */
var COLOUR_CODES = {
  UC1: '#ff0000', // Red
  UC2: '#00ff00', // Green
  UC3: '#0000ff', // Blue
  UC4: '#ffff00', // Yellow
  UC5: '#ff00ff'  // Magenta
};

// Global variables for sound and colour codes
var U1, U2, U3, U4, U5;       // Sound codes
var UC1, UC2, UC3, UC4, UC5; // Colour codes

// Game state variables
var UG;      // Government sound/colour pointer (POKE target)
var UF$;     // Colour string for intro text line 1
var U5$;     // Colour string for intro text line 3

/**
 * Line 7000: GOSUB 7000 — Set up global variables based on user input
 * Initialises sound and colour codes for the game
 */
function gosub7000() {
  U1 = SOUND_EFFECTS.U1;
  U2 = SOUND_EFFECTS.U2;
  U3 = SOUND_EFFECTS.U3;
  U4 = SOUND_EFFECTS.U4;
  U5 = SOUND_EFFECTS.U5;

  UC1 = COLOUR_CODES.UC1;
  UC2 = COLOUR_CODES.UC2;
  UC3 = COLOUR_CODES.UC3;
  UC4 = COLOUR_CODES.UC4;
  UC5 = COLOUR_CODES.UC5;

  UG = 0;   // Default government pointer
  UF$ = '<span style="color:' + COLOUR_CODES.UC2 + '">';  // Green colour tag
  U5$ = '</span>';  // Close colour tag

  return true;
}

// Government types (line 13-14)
var W$ = ['', 'COMMUNIST', 'SOCIALIST', 'LIBERAL', 'RIGHTWING', 'FASCIST'];
// Mood descriptors (lines 15-18)
var WF$ = ['', 'WILL', 'PROBABLY WILL', 'MIGHT', "PROBABLY WON'T", 'WILL NOT'];

/**
 * Buildings data (lines 61-75): name, L value, G multiplier, S factor.
 * Used by the rebellion-likelihood loop (lines 44-58).
 */
var BUILDINGS = [
  {name: 'GOVERNMENT BUILDING', L: 3, G: 2, S: 3},
  {name: 'RADIO STATION',        L: 3, G: 0, S: 3},
  {name: 'NEWSPAPER OFFICE',     L: 3, G: 0, S: 2},
  {name: 'POLICE STATION',       L: 4, G: 2, S: 5},
  {name: 'MILITARY HQ',          L: 5, G: 1, S: 8},
  {name: 'TRADES UNION',         L: 1, G: 0, S: 5},
  {name: 'XERXES PALACE',        L: 3, G: 6, S: 9},
  {name: 'UNIVERSITY',           L: 1, G:-2, S: 4},
  {name: 'AIRPORT',              L: 4, G: 1, S: 3},
  {name: 'HOSPITAL',             L: 3, G: 0, S: 2},
  {name: 'BANK',                 L: 3, G: 3, S: 1},
  {name: 'SHOPPING CENTRE',      L: 4, G: 2, S: 1},
  {name: 'CATHEDRAL',            L: 3, G:-1, S: 2},
  {name: 'FACTORY',              L: 2, G: 1, S: 3},
  {name: 'JAIL',                 L: 3, G:-2, S: 1}
];

/**
 * M5 — map squares array (line 35): 8 rows × 12 columns.
 * Values: +1 = government square, -1 = rebel square, 0 = neutral.
 */
var M5 = [];
for (var _r = 0; _r < 8; _r++) {
  M5[_r] = [];
  for (var _c = 0; _c < 12; _c++) {
    M5[_r][_c] = 0;
  }
}

/**
 * B5 — building subscript array (line 35): 8 rows × 12 columns.
 * Each cell holds the index (1-15) of the building placed on that square.
 */
var B5 = [];
for (var _r2 = 0; _r2 < 8; _r2++) {
  B5[_r2] = [];
  for (var _c2 = 0; _c2 < 12; _c2++) {
    B5[_r2][_c2] = 0;
  }
}

document.addEventListener('DOMContentLoaded', function () {
  // Line 10: GOSUB 7000
  gosub7000();

  var startBtn = document.getElementById('startGame');
  if (!startBtn) return;

  startBtn.addEventListener('click', function () {
    // Show initialisation status
    var statusSection = document.getElementById('status');
    var output = document.getElementById('output');
    statusSection.hidden = false;

    output.innerHTML =
      '<p>GOSUB 7000 — Initialising...</p>' +
      '<p>Sound codes: U1=' + U1 + ' U2=' + U2 + ' U3=' + U3 + ' U4=' + U4 + ' U5=' + U5 + '</p>' +
      '<p>Colour codes loaded.</p>';

    // --- Line 39: POKE UG, U1 ---
    UG = U1;

    // --- Lines 40-42: Game start intro text ---
    var introHTML = '';
    introHTML += '<p>' + UF$ + 'AT THE START OF HE GAME, WILL ANY OF </p>';
    introHTML += '<p>THE FOLLOWING BUILDINGS JOIN THE REBELS?</p>';
    introHTML += '<p>' + U5$ + '&nbsp;&nbsp;&nbsp;&nbsp;(MAKE A NOTE OF THE LIKELY TARGETS!)</p>';

    output.innerHTML += introHTML;

    // Show government types and moods
    var govSection = document.getElementById('govMoods');
    var govList = document.getElementById('govList');
    govSection.hidden = false;

    var html = '';
    for (var j = 1; j <= 5; j++) {
      html += '<dt>' + W$[j] + '</dt>';
      html += '<dd>' + WF$[j] + '</dd>';
    }
    govList.innerHTML = html;
  });
});
