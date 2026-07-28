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
  var gridEl = document.getElementById('mine-grid');
  var messageEl = document.getElementById('message');
  var timerEl = document.getElementById('timer');
  var minesLeftEl = document.getElementById('mines-left');
  var restartBtn = document.getElementById('restart-btn');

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

  // ── Display / render ──────────────────────────────────────────────

  function updateDisplay() {
    if (!gridEl) return;
    gridEl.innerHTML = '';
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        var data = board[r][c];

        if (data.revealed) {
          cell.classList.add('revealed');
          if (data.mine) {
            cell.classList.add('mine');
            cell.textContent = '💣';
          } else if (data.adjacent > 0) {
            cell.textContent = data.adjacent;
            cell.classList.add('num-' + data.adjacent);
          }
        } else if (data.flagged) {
          cell.classList.add('flagged');
          cell.textContent = '🚩';
        }

        gridEl.appendChild(cell);
      }
    }

    // Update counters
    if (minesLeftEl) minesLeftEl.textContent = MINES - flagCount;
  }

  function setMessage(text) {
    if (messageEl) messageEl.textContent = text;
  }

  // ── Reveal logic ──────────────────────────────────────────────────

  function revealCell(r, c) {
    if (gameOver) return;
    var data = board[r][c];
    if (data.revealed || data.flagged) return;

    if (firstClick) {
      placeMines(r, c);
      firstClick = false;
    }

    data.revealed = true;

    if (data.mine) {
      gameOver = true;
      revealAllMines();
      setMessage('Game Over!');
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

  function revealAllMines() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        if (board[r][c].mine) board[r][c].revealed = true;
      }
    }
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
      setMessage('You Win!');
    }
  }

  // ── Init ──────────────────────────────────────────────────────────

  function initGame() {
    createBoard();
    gameOver = false;
    firstClick = true;
    flagCount = 0;
    updateDisplay();
    setMessage('Click a cell to start');
  }

  initGame();
});
