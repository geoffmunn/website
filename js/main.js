// Site script (classic, non-module) — build tasks add shared behaviour and page logic.
document.addEventListener('DOMContentLoaded', function () {
  /* initialised by build tasks */

  // ── Minesweeper: Core ──────────────────────────────────────────────

  // State variables
  var ROWS = 16;
  var COLS = 16;
  var MINES = 40;
  var board = [];
  var gameOver = false;
  var firstClick = true;
  var flagCount = 0;

  // DOM elements
  var gridEl = document.getElementById('board');
  var messageEl = document.getElementById('status-message');
  var timerEl = document.getElementById('timer');
  var minesLeftEl = document.getElementById('mine-count');
  var faceBtn = document.getElementById('face-btn');
  var newGameBtn = document.getElementById('new-game-btn');
  var difficultySelect = document.getElementById('difficulty');
  var faceEmoji = faceBtn ? faceBtn.querySelector('.face') : null;

  // Timer state
  var timerInterval = null;
  var seconds = 0;
  var gameStarted = false;

  // ── Board creation & helpers ───────────────────────────────────────

  function createBoard() {
    board = [];
    for (var r = 0; r < ROWS; r++) {
      board[r] = [];
      for (var c = 0; c < COLS; c++) {
        board[r][c] = {
          mine: false,
          revealed: false,
          flagged: false,
          adjacent: 0
        };
      }
    }
  }

  function placeMines(safeR, safeC) {
    var placed = 0;
    while (placed < MINES) {
      var r = Math.floor(Math.random() * ROWS);
      var c = Math.floor(Math.random() * COLS);
      // Keep a 3x3 safe zone around first click
      if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
      if (board[r][c].mine) continue;
      board[r][c].mine = true;
      placed++;
    }
    // Calculate adjacency counts
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (board[r][c].mine) continue;
        var count = 0;
        forEachNeighbor(r, c, function (nr, nc) {
          if (board[nr][nc].mine) count++;
        });
        board[r][c].adjacent = count;
      }
    }
  }

  function forEachNeighbor(r, c, fn) {
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        var nr = r + dr;
        var nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          fn(nr, nc);
        }
      }
    }
  }

  // ── Difficulty settings ────────────────────────────────────────────

  function getDifficulty() {
    return difficultySelect ? difficultySelect.value : 'intermediate';
  }

  function applyDifficulty() {
    var diff = getDifficulty();
    if (diff === 'beginner') {
      ROWS = 9; COLS = 9; MINES = 10;
    } else if (diff === 'intermediate') {
      ROWS = 16; COLS = 16; MINES = 40;
    } else {
      ROWS = 16; COLS = 30; MINES = 99;
    }
    initGame();
  }

  // ── Timer ──────────────────────────────────────────────────────────

  function startTimer() {
    if (gameStarted) return;
    gameStarted = true;
    seconds = 0;
    clearInterval(timerInterval);
    timerInterval = setInterval(function () {
      seconds++;
      if (seconds >= 999) {
        stopTimer();
        seconds = 999;
      }
      if (timerEl) timerEl.textContent = String(seconds).padStart(3, '0');
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function resetTimer() {
    stopTimer();
    gameStarted = false;
    seconds = 0;
    if (timerEl) timerEl.textContent = '000';
  }

  // ── Display / render ──────────────────────────────────────────────

  function updateDisplay() {
    if (!gridEl) return;
    gridEl.innerHTML = '';
    gridEl.style.gridTemplateColumns = 'repeat(' + COLS + ', var(--cell-size))';
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.setAttribute('tabindex', '-1');
        cell.setAttribute('role', 'gridcell');
        var data = board[r][c];

        if (data.wrongFlag) {
          cell.classList.add('wrong-flag');
        } else if (data.revealed) {
          cell.classList.add('revealed');
          if (data.mine) {
            cell.classList.add('mine');
          } else if (data.adjacent > 0) {
            cell.textContent = data.adjacent;
            cell.setAttribute('data-number', data.adjacent);
          }
        } else if (data.flagged) {
          cell.classList.add('flagged');
        }

        gridEl.appendChild(cell);
      }
    }

    // Update counters — allow negative like classic Minesweeper
    if (minesLeftEl) minesLeftEl.textContent = String(Math.max(-99, MINES - flagCount)).padStart(3, '0');
  }

  function setMessage(text) {
    if (messageEl) {
      messageEl.textContent = text;
      messageEl.classList.remove('win', 'lose');
      if (text === 'You Win!') messageEl.classList.add('win');
      else if (text === 'Game Over!') messageEl.classList.add('lose');
    }
  }

  // ── Reveal logic ──────────────────────────────────────────────────

  function revealCell(r, c) {
    if (gameOver) return;
    var data = board[r][c];
    if (data.revealed || data.flagged) return;

    if (firstClick) {
      startTimer();
      placeMines(r, c);
      firstClick = false;
    }

    data.revealed = true;

    if (data.mine) {
      gameOver = true;
      stopTimer();
      revealAllMines();
      setMessage('Game Over!');
      if (faceEmoji) faceEmoji.textContent = '😵';
      updateDisplay();
      return;
    }

    // Flood-fill empty cells
    if (data.adjacent === 0) {
      forEachNeighbor(r, c, function (nr, nc) {
        revealCell(nr, nc);
      });
    }

    updateDisplay();
    checkWin();
  }

  function toggleFlag(r, c) {
    if (gameOver) return;
    var data = board[r][c];
    if (data.revealed) return;

    data.flagged = !data.flagged;
    flagCount += data.flagged ? 1 : -1;
    updateDisplay();
  }

  // ── Memory mode (one-click reveal when all mines are flagged) ──────

  function memoryReveal() {
    if (gameOver) return;
    // Count total flagged cells
    var totalFlags = 0;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (board[r][c].flagged) totalFlags++;
      }
    }
    // If flagged count equals mine count, reveal everything unflagged
    if (totalFlags === MINES) {
      var hitMine = false;
      for (var ri = 0; ri < ROWS; ri++) {
        for (var ci = 0; ci < COLS; ci++) {
          if (!board[ri][ci].flagged && !board[ri][ci].revealed) {
            if (board[ri][ci].mine) {
              hitMine = true;
              board[ri][ci].revealed = true;
            } else {
              board[ri][ci].revealed = true;
            }
          }
        }
      }
      if (hitMine) {
        gameOver = true;
        stopTimer();
        revealAllMines();
        highlightWrongFlags();
        setMessage('Game Over!');
        if (faceEmoji) faceEmoji.textContent = '😵';
      } else {
        checkWin();
      }
      updateDisplay();
    }
  }

  // ── Wrong-flag highlighting on loss ────────────────────────────────

  function highlightWrongFlags() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (board[r][c].flagged && !board[r][c].mine) {
          board[r][c].wrongFlag = true;
        }
      }
    }
  }

  // ── Chord: click a revealed number cell; if flagged neighbors match the number,
  // reveal all unflagged neighbors (classic Minesweeper clear operation)
  // (unchanged)

  function chordCell(r, c) {
    if (gameOver) return;
    var data = board[r][c];
    if (!data.revealed || data.adjacent === 0) return;

    // Count flagged neighbors
    var flaggedNeighbors = 0;
    forEachNeighbor(r, c, function (nr, nc) {
      if (board[nr][nc].flagged) flaggedNeighbors++;
    });

    // If flags match the number, reveal remaining neighbors
    if (flaggedNeighbors === data.adjacent) {
      forEachNeighbor(r, c, function (nr, nc) {
        if (!board[nr][nc].flagged && !board[nr][nc].revealed) {
          revealCell(nr, nc);
        }
      });
    }
  }

  function revealAllMines() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (board[r][c].mine) board[r][c].revealed = true;
      }
    }
    highlightWrongFlags();
  }

  function checkWin() {
    var unrevealedSafe = 0;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (!board[r][c].mine && !board[r][c].revealed) unrevealedSafe++;
      }
    }
    if (unrevealedSafe === 0) {
      gameOver = true;
      stopTimer();
      setMessage('You Win!');
      if (faceEmoji) faceEmoji.textContent = '😎';
      // Auto-flag remaining mines
      for (var ri = 0; ri < ROWS; ri++) {
        for (var ci = 0; ci < COLS; ci++) {
          if (board[ri][ci].mine && !board[ri][ci].flagged) {
            board[ri][ci].flagged = true;
            flagCount++;
          }
        }
      }
      updateDisplay();
    }
  }

  // ── Input handling ────────────────────────────────────────────────

  // Cell click delegation on the grid
  if (gridEl) {
    gridEl.addEventListener('click', function (e) {
      var cell = e.target.closest('.cell');
      if (!cell) return;
      var r = parseInt(cell.dataset.row, 10);
      var c = parseInt(cell.dataset.col, 10);
      // If clicking an already-revealed number cell, try chord/clear
      if (board[r] && board[r][c] && board[r][c].revealed) {
        chordCell(r, c);
      } else {
        revealCell(r, c);
      }
    });

    // Middle-click also triggers chord
    gridEl.addEventListener('mousedown', function (e) {
      if (e.button !== 1) return;
      e.preventDefault();
      var cell = e.target.closest('.cell');
      if (!cell) return;
      var r = parseInt(cell.dataset.row, 10);
      var c = parseInt(cell.dataset.col, 10);
      chordCell(r, c);
    });

    // Right-click to toggle flag
    gridEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      var cell = e.target.closest('.cell');
      if (!cell) return;
      var r = parseInt(cell.dataset.row, 10);
      var c = parseInt(cell.dataset.col, 10);
      toggleFlag(r, c);
    });
  }

  // Difficulty selector
  if (difficultySelect) {
    difficultySelect.addEventListener('change', applyDifficulty);
  }

  // New Game button
  if (newGameBtn) {
    newGameBtn.addEventListener('click', applyDifficulty);
  }

  // Face button (reset)
  if (faceBtn) {
    faceBtn.addEventListener('click', applyDifficulty);
  }

  // ── Keyboard navigation & support ────────────────────────────────

  // Arrow-key navigation across the grid
  if (gridEl) {
    gridEl.addEventListener('keydown', function (e) {
      if (gameOver) return;
      var cell = e.target.closest('.cell');
      if (!cell) return;
      var r = parseInt(cell.dataset.row, 10);
      var c = parseInt(cell.dataset.col, 10);
      var nr = r;
      var nc = c;
      var handled = false;

      switch (e.key) {
        case 'ArrowUp':    nr = Math.max(0, r - 1); handled = true; break;
        case 'ArrowDown':  nr = Math.min(ROWS - 1, r + 1); handled = true; break;
        case 'ArrowLeft':  nc = Math.max(0, c - 1); handled = true; break;
        case 'ArrowRight': nc = Math.min(COLS - 1, c + 1); handled = true; break;
        case 'Enter':
        case ' ':
          // Space/Enter on unrevealed → reveal; on revealed number → chord
          if (board[r][c] && board[r][c].revealed) {
            chordCell(r, c);
          } else {
            revealCell(r, c);
          }
          handled = true;
          break;
        case 'f':
        case 'F':
          toggleFlag(r, c);
          handled = true;
          break;
        case 'm':
        case 'M':
          memoryReveal();
          handled = true;
          break;
      }

      if (handled) {
        e.preventDefault();
      }

      // Move focus to the new cell
      if (nr !== r || nc !== c) {
        e.preventDefault();
        var target = gridEl.querySelector('[data-row="' + nr + '"][data-col="' + nc + '"]');
        if (target) {
          target.setAttribute('tabindex', '0');
          cell.setAttribute('tabindex', '-1');
          target.focus();
        }
      }
    });

    // Make the first cell focusable so keyboard users can enter the grid
    // (deferred until after initGame runs)
    setTimeout(function () {
      var first = gridEl.querySelector('[data-row="0"][data-col="0"]');
      if (first) first.setAttribute('tabindex', '0');
    }, 0);
  }

  // ── Init ──────────────────────────────────────────────────────────

  function initGame() {
    resetTimer();
    createBoard();
    gameOver = false;
    firstClick = true;
    flagCount = 0;
    updateDisplay();
    setMessage('');
    if (faceEmoji) faceEmoji.textContent = '😊';
  }

  initGame();
});
