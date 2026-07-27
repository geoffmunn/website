// ── Calculator State ─────────────────────────────────────────────
var displayValue = '0';
var accumulator = null;
var currentOperator = null;
var waitingForOperand = false;
var memory = 0;
var angleUnit = 'deg'; // 'deg' or 'rad'

// ── Display Update ───────────────────────────────────────────────
function updateDisplay() {
  var el = document.getElementById('display');
  if (el) el.textContent = displayValue;
}

function updateAngleIndicator() {
  var el = document.getElementById('angle-unit');
  if (el) el.textContent = angleUnit.toUpperCase();
}

// ── DOM Ready ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  /* initialised by build tasks */

  var displayEl = document.getElementById('display');
  var angleUnitEl = document.getElementById('angle-unit');
  var buttons = document.querySelectorAll('.calc-btn');

  if (!displayEl) return;

  updateDisplay();
  updateAngleIndicator();
});
