// ── Calculator State ─────────────────────────────────────────────
var displayValue = '0';
var accumulator = null;
var currentOperator = null;
var waitingForOperand = false;
var memory = 0;
var angleUnit = 'deg'; // 'deg' or 'rad'

// ── Scientific Operations ────────────────────────────────────────
function toRadians(angle) {
  return angleUnit === 'deg' ? angle * (Math.PI / 180) : angle;
}

function fromRadians(radians) {
  return angleUnit === 'deg' ? radians * (180 / Math.PI) : radians;
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) return 'Error';
  if (n > 170) return 'Infinity';
  if (n <= 1) return 1;
  var result = 1;
  for (var i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

function performScientific(action) {
  var inputValue = parseFloat(displayValue);
  var result;

  switch (action) {
    case 'sin':
      result = Math.sin(toRadians(inputValue));
      break;
    case 'cos':
      result = Math.cos(toRadians(inputValue));
      break;
    case 'tan':
      result = Math.tan(toRadians(inputValue));
      break;
    case 'log':
      result = Math.log10(inputValue);
      break;
    case 'ln':
      result = Math.log(inputValue);
      break;
    case 'sqrt':
      result = Math.sqrt(inputValue);
      break;
    case 'square':
      result = inputValue * inputValue;
      break;
    case 'cube':
      result = inputValue * inputValue * inputValue;
      break;
    case 'power':
      // Store base, wait for exponent
      accumulator = inputValue;
      currentOperator = 'power';
      waitingForOperand = true;
      updateDisplay();
      return;
    case 'factorial':
      result = factorial(inputValue);
      break;
    case 'pi':
      displayValue = String(Math.PI);
      updateDisplay();
      return;
    case 'e':
      displayValue = String(Math.E);
      updateDisplay();
      return;
    case 'percent':
      result = inputValue / 100;
      break;
    default:
      return;
  }

  // Round to avoid floating-point noise
  if (typeof result === 'number') {
    result = parseFloat(result.toPrecision(12));
  }
  displayValue = String(result);
  waitingForOperand = true;
  updateDisplay();
}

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
    case 'power':     return Math.pow(a, b);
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
      case 'sin':
      case 'cos':
      case 'tan':
      case 'log':
      case 'ln':
      case 'sqrt':
      case 'square':
      case 'cube':
      case 'power':
      case 'factorial':
      case 'pi':
      case 'e':
      case 'percent':
      case 'paren-open':
      case 'paren-close':
        performScientific(action);
        break;
      default:
        break;
    }
  });
});
