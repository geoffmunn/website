// ── Calculator State ─────────────────────────────────────────────
var displayValue = '0';
var accumulator = null;
var currentOperator = null;
var waitingForOperand = false;
var memory = 0;
var angleUnit = 'deg'; // 'deg' or 'rad'

// ── Display Update ───────────────────────────────────────────────
function updateDisplay() {
  var el = document.getElementById('screen') || document.getElementById('display');
  if (el) el.textContent = displayValue;
}

function updateAngleIndicator() {
  var el = document.getElementById('angle-unit');
  if (el) el.textContent = angleUnit.toUpperCase();
}

// ── Input Handling ───────────────────────────────────────────────
function inputDigit(digit) {
  if (waitingForOperand) {
    displayValue = String(digit);
    waitingForOperand = false;
  } else {
    if (displayValue === '0' && digit !== '.') {
      displayValue = String(digit);
    } else {
      displayValue += String(digit);
    }
  }
  updateDisplay();
}

function inputDecimal() {
  if (waitingForOperand) {
    displayValue = '0.';
    waitingForOperand = false;
    updateDisplay();
    return;
  }
  if (displayValue.indexOf('.') === -1) {
    displayValue += '.';
  }
  updateDisplay();
}

function performOperation(nextOperator) {
  var inputValue = parseFloat(displayValue);

  if (currentOperator && waitingForOperand) {
    currentOperator = nextOperator;
    return;
  }

  if (accumulator === null) {
    accumulator = inputValue;
  } else if (currentOperator) {
    displayValue = String(compute(accumulator, inputValue, currentOperator));
    accumulator = parseFloat(displayValue);
    updateDisplay();
  }

  waitingForOperand = true;
  currentOperator = nextOperator;
}

function compute(a, b, op) {
  switch (op) {
    case 'add':      return a + b;
    case 'subtract':  return a - b;
    case 'multiply':  return a * b;
    case 'divide':    return b !== 0 ? a / b : 'Error';
    default:         return b;
  }
}

function performEquals() {
  if (!currentOperator || accumulator === null) return;

  var inputValue = parseFloat(displayValue);
  displayValue = String(compute(accumulator, inputValue, currentOperator));
  accumulator = null;
  currentOperator = null;
  waitingForOperand = true;
  updateDisplay();
}

function clearAll() {
  displayValue = '0';
  accumulator = null;
  currentOperator = null;
  waitingForOperand = false;
  updateDisplay();
}

function backspace() {
  if (waitingForOperand) return;
  displayValue = displayValue.slice(0, -1) || '0';
  updateDisplay();
}

// ── DOM Ready ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  /* initialised by build tasks */

  var displayEl = document.getElementById('screen') || document.getElementById('display');
  var angleUnitEl = document.getElementById('angle-unit');
  var buttons = document.querySelectorAll('.btn');

  if (!displayEl) return;

  updateDisplay();
  updateAngleIndicator();

  // Wire button clicks via delegation on the grid
  var btnGrid = document.getElementById('btn-grid');
  if (!btnGrid) return;

  btnGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn) return;

    var value = btn.getAttribute('data-value');
    var action = btn.getAttribute('data-action');

    // Digit or decimal
    if (value !== null) {
      if (value === '.') {
        inputDecimal();
      } else {
        inputDigit(value);
      }
      return;
    }

    // Operator / action buttons
    switch (action) {
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'divide':
        performOperation(action);
        break;
      case 'equals':
        performEquals();
        break;
      case 'clear':
        clearAll();
        break;
      case 'backspace':
        backspace();
        break;
      default:
        // Scientific actions handled in a later task
        break;
    }
  });
});
