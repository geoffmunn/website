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

/**
 * Lines 44-58: Rebel Alliance Assessment
 *
 * For each building, calculate alignment score B using:
 *   B(J) = 3 - ABS(L(J) - G1) + ABS(L(J) - P1) + G(J)
 *   B    = INT(B(J) + G2 - P2), clamped to [1..5]
 *
 * D$ (visual indicator colour):
 *   Green  (U3$) — default, moderate alignment
 *   Red    (UM$) — B <= 1, strongly pro-rebel
 *   Neutral (UN$) — B >= 5, strongly pro-government
 *
 * Display: LEFT$(name, 1) + RIGHT$(name, LEN-1) + WF$(B)
 */
function renderRebelAssessment(G1, P1, G2, P2) {
  var section = document.getElementById('rebelAssessment');
  var tbody = document.querySelector('#buildingTable tbody');
  if (!section || !tbody) return;

  section.hidden = false;
  tbody.innerHTML = '';

  for (var i = 0; i < BUILDINGS.length; i++) {
    var bldg = BUILDINGS[i];

    // Line 50: B(J) = 3 - ABS(L(J)-G1) + ABS(L(J)-P1) + G(J)
    var score = 3 - Math.abs(bldg.L - G1) + Math.abs(bldg.L - P1) + bldg.G;

    // Line 52: B = INT(B(J) + G2 - P2), clamped
    var B = Math.floor(score + G2 - P2);
    var alignmentClass = 'alignment-green'; // Default U3$ = green

    if (B >= 5) {
      B = 5;
      alignmentClass = 'alignment-neutral'; // UN$ = government colour
    }
    if (B <= 1) {
      B = 1;
      alignmentClass = 'alignment-red'; // UM$ = rebel colour
    }

    // Line 55-57: LEFT$(name,1) + RIGHT$(name,LEN-1) + WF$(B)
    var firstLetter = bldg.name.charAt(0);
    var restName = bldg.name.substring(1);
    var moodText = WF$[B] || '';
    var moodClass = 'mood-' + moodText.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '');

    var row = document.createElement('tr');
    row.innerHTML =
      '<td><span class="alignment-indicator ' + alignmentClass + '"></span></td>' +
      '<td class="building-name">' + firstLetter + restName + '</td>' +
      '<td class="' + moodClass + '">' + moodText + '</td>';
    tbody.appendChild(row);
  }
}

/**
 * Random Activation Logic & Outcome Rendering (lines 443-495)
 *
 * Calculates the sum of surrounding M5 square values around a building at (Y,X),
 * generates a random threshold K, compares B against K, and renders the outcome
 * ('WISH TO BE NEUTRAL', 'VOTES TO JOIN THE REBELS!', 'SIDE WITH GOVT')
 * while updating internal score trackers P2/P3/G2/G3.
 */
function activateBuilding(Y, X, J, state) {
  // Ensure state defaults exist
  if (!state) state = {P2: 0, P3: 0, G2: 0, G3: 0};

  // Lines 443-444: Sum the 8 surrounding M5 squares
  var B = 0;
  var neighbors = [
    [Y - 1, X],     // north
    [Y + 1, X],     // south
    [Y, X + 1],     // east
    [Y, X - 1],     // west
    [Y - 1, X - 1], // northwest
    [Y + 1, X + 1], // southeast
    [Y - 1, X + 1], // northeast
    [Y + 1, X - 1]  // southwest
  ];
  for (var i = 0; i < neighbors.length; i++) {
    var ny = neighbors[i][0];
    var nx = neighbors[i][1];
    // Clamp to map bounds
    if (ny >= 0 && ny < 8 && nx >= 0 && nx < 12) {
      B += M5[ny][nx];
    }
  }

  // Line 448: B = INT(B(J) + B/2 + G2 - P2), clamped to [1..5]
  // B(J) is the building's base score from BUILDINGS[J].S (the S factor)
  var buildingIndex = J || 0;
  var bldgScore = BUILDINGS[buildingIndex] ? BUILDINGS[buildingIndex].S : 0;
  B = Math.floor(bldgScore + B / 2 + state.G2 - state.P2);
  if (B < 1) B = 1;
  if (B > 5) B = 5;

  // Line 473: Generate random K between 2 and 4
  var K = Math.floor(Math.random() * 3) + 2;

  var outcomeText = '';
  var outcomeClass = '';
  var buildingName = BUILDINGS[buildingIndex] ? BUILDINGS[buildingIndex].name : 'UNKNOWN';

  // Check current M5 value at (Y,X) — already on your side?
  if (M5[Y][X] >= 0) {
    outcomeText = WF$[B] + ' JOIN THE REBELS.';
    outcomeClass = 'outcome-rebel';
  } else {
    // Lines 474-495: Compare B against K
    if (B < K) {
      // Line 480-486: Building votes to join the rebels
      outcomeText = buildingName + ' VOTES TO JOIN THE REBELS!';
      outcomeClass = 'outcome-rebel';
      state.P3 = state.P3 + BUILDINGS[buildingIndex].S;
      if (M5[Y][X] > 0) {
        state.G3 = state.G3 - BUILDINGS[buildingIndex].S;
      }
      M5[Y][X] = -1; // Set grid value to -1 (rebel)
      state.P2 = state.P2 + 0.125;
      state.G2 = state.G2 - 0.125;
    } else if (B > K) {
      // Line 490-496: Building sides with government
      outcomeText = buildingName + ' SIDES WITH THE GOVERNMENT FORCES.';
      outcomeClass = 'outcome-government';
      state.G3 = state.G3 + BUILDINGS[buildingIndex].S;
      if (M5[Y][X] < 0) {
        state.P3 = state.P3 - BUILDINGS[buildingIndex].S;
      }
      M5[Y][X] = 1; // Set grid value to 1 (government)
      state.G2 = state.G2 + 0.125;
      state.P2 = state.P2 - 0.125;
    } else {
      // Lines 476-479: Building wishes to be neutral
      outcomeText = buildingName + ' WISHES TO BE NEUTRAL FOR THE MOMENT.';
      outcomeClass = 'outcome-neutral';
      if (M5[Y][X] > 0) {
        state.G3 = state.G3 - BUILDINGS[buildingIndex].S;
        state.G2 = state.G2 - 0.15;
      }
      M5[Y][X] = 0; // Set grid value to 0 (neutral)
    }
  }

  // Render outcome to DOM
  var activationDiv = document.getElementById('activationOutcome');
  if (activationDiv) {
    activationDiv.className = 'activation-outcome ' + outcomeClass;
    activationDiv.innerHTML = '<p>' + outcomeText + '</p>' +
      '<p><strong>State:</strong> P2=' + state.P2.toFixed(3) +
      ' P3=' + state.P3 + ' G2=' + state.G2.toFixed(3) +
      ' G3=' + state.G3 + '</p>' +
      '<p><strong>Grid[' + Y + ',' + X + '] = ' + M5[Y][X] +
      ' | B = ' + B + ' | K = ' + K + '</strong></p>';
  }

  return state;
}

document.addEventListener('DOMContentLoaded', function () {
  // Difficulty / Government Stability selector
  var diffForm = document.getElementById('difficultyForm');
  if (diffForm) {
    diffForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var selected = diffForm.querySelector('input[name="difficulty"]:checked');
      if (!selected) return;

      var level = parseInt(selected.value, 10);
      var labels = [
        '',
        'Very Weak and About to Fall',
        'Weak and Unpopular',
        'Reasonably Secure',
        'Stable and Strong',
        'Very Secure and Highly Popular'
      ];

      var resultDiv = document.getElementById('difficultyResult');
      resultDiv.hidden = false;
      resultDiv.innerHTML =
        '<p><strong>Government stability set to: </strong>' + labels[level] + '</p>' +
        '<p>Stability level ' + level + '/5 — analysis ready.</p>';
    });
  }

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

    // --- Lines 44-58: Rebel Alliance Assessment ---
    // G1 = Government type, P1 = Player type, G2 = Gov popularity, P2 = Player popularity
    // Using default mid-point values since setup questions (GOSUB 6000) not yet implemented
    var G1 = 3; // Liberal government
    var P1 = 1; // Communist/rebel player
    var G2 = 3; // Mid-range government popularity
    var P2 = 3; // Mid-range player popularity

    renderRebelAssessment(G1, P1, G2, P2);
  });
});
