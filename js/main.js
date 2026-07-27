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
    var result = compute(accumulator, inputValue, currentOperator);
    displayValue = sanitizeResult(result);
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
  var opSymbol = { add: '+', subtract: '−', multiply: '×', divide: '÷', power: '^' };
  var opStr = opSymbol[currentOperator] || currentOperator;
  updateHistory(accumulator + ' ' + opStr + ' ' + inputValue + ' =');

  var result = compute(accumulator, inputValue, currentOperator);
  displayValue = sanitizeResult(result);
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

// ── Memory Operations ────────────────────────────────────────────
function memoryClear() {
  memory = 0;
}

function memoryRecall() {
  displayValue = String(memory);
  waitingForOperand = true;
  updateDisplay();
}

function memoryAdd() {
  memory += parseFloat(displayValue) || 0;
}

function memorySubtract() {
  memory -= parseFloat(displayValue) || 0;
}

// ── Angle Mode Toggle ────────────────────────────────────────────
function toggleAngleUnit() {
  angleUnit = angleUnit === 'deg' ? 'rad' : 'deg';
  updateAngleIndicator();
}

// ── History Display ──────────────────────────────────────────────
function updateHistory(text) {
  var el = document.getElementById('history');
  if (el) el.textContent = text;
}

// ── Clear Entry (partial clear) ──────────────────────────────────
function clearEntry() {
  displayValue = '0';
  updateDisplay();
}

// ── Toggle Sign (+/-) ───────────────────────────────────────────
function toggleSign() {
  var val = parseFloat(displayValue);
  if (val !== 0) {
    displayValue = String(-val);
    updateDisplay();
  }
}

// ── Reciprocal (1/x) ────────────────────────────────────────────
function reciprocal() {
  var val = parseFloat(displayValue);
  if (val === 0) {
    displayValue = 'Error';
  } else {
    displayValue = String(parseFloat((1 / val).toPrecision(12)));
  }
  waitingForOperand = true;
  updateDisplay();
}

// ── Inverse Trig ─────────────────────────────────────────────────
function performInverseTrig(action) {
  var inputValue = parseFloat(displayValue);
  var result;

  switch (action) {
    case 'asin':
      if (inputValue < -1 || inputValue > 1) {
        result = 'Error';
      } else {
        result = fromRadians(Math.asin(inputValue));
      }
      break;
    case 'acos':
      if (inputValue < -1 || inputValue > 1) {
        result = 'Error';
      } else {
        result = fromRadians(Math.acos(inputValue));
      }
      break;
    case 'atan':
      result = fromRadians(Math.atan(inputValue));
      break;
    default:
      return;
  }

  if (typeof result === 'number') {
    result = parseFloat(result.toPrecision(12));
  }
  displayValue = String(result);
  waitingForOperand = true;
  updateDisplay();
}

// ── Parentheses Handling ─────────────────────────────────────────
var parenBuffer = '';

function handleParenOpen() {
  if (waitingForOperand) {
    parenBuffer = '(';
    displayValue = '(';
    waitingForOperand = false;
  } else {
    parenBuffer += '(';
    displayValue += '(';
  }
  updateDisplay();
}

function handleParenClose() {
  parenBuffer += ')';
  displayValue += ')';
  updateDisplay();
}

// ── Display Formatting ───────────────────────────────────────────
function sanitizeResult(value) {
  if (value === 'Error' || value === 'Infinity' || value === '-Infinity' || isNaN(parseFloat(value))) {
    return 'Error';
  }
  return String(value);
}

// ── Keyboard Support ─────────────────────────────────────────────
function handleKeyboard(e) {
  var key = e.key;

  // Digits
  if (key >= '0' && key <= '9') {
    e.preventDefault();
    inputDigit(key);
    return;
  }

  // Decimal
  if (key === '.') {
    e.preventDefault();
    inputDecimal();
    return;
  }

  // Operators
  if (key === '+') { e.preventDefault(); performOperation('add'); return; }
  if (key === '-') { e.preventDefault(); performOperation('subtract'); return; }
  if (key === '*') { e.preventDefault(); performOperation('multiply'); return; }
  if (key === '/') { e.preventDefault(); performOperation('divide'); return; }

  // Equals / Enter
  if (key === '=' || key === 'Enter') {
    e.preventDefault();
    performEquals();
    return;
  }

  // Clear
  if (key === 'Escape') {
    e.preventDefault();
    clearAll();
    return;
  }

  // Backspace
  if (key === 'Backspace') {
    e.preventDefault();
    backspace();
    return;
  }

  // Parentheses
  if (key === '(') { e.preventDefault(); handleParenOpen(); return; }
  if (key === ')') { e.preventDefault(); handleParenClose(); return; }

  // Scientific shortcuts
  if (key === '^') { e.preventDefault(); performScientific('power'); return; }
  if (key === '!') { e.preventDefault(); performScientific('factorial'); return; }
  if (key === '%') { e.preventDefault(); performScientific('percent'); return; }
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

  // Track whether user has entered anything (for AC/C toggle)
  var hasInput = false;

  btnGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn) return;

    var value = btn.getAttribute('data-value');
    var action = btn.getAttribute('data-action');

    // Digit or decimal
    if (value !== null) {
      hasInput = true;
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
        if (hasInput) {
          clearEntry();
          hasInput = false;
        } else {
          clearAll();
        }
        break;
      case 'backspace':
        backspace();
        hasInput = false;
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
        performScientific(action);
        break;
      case 'paren-open':
        handleParenOpen();
        break;
      case 'paren-close':
        handleParenClose();
        break;
      case 'asin':
      case 'acos':
      case 'atan':
        performInverseTrig(action);
        break;
      case 'memory-clear':
        memoryClear();
        break;
      case 'memory-recall':
        memoryRecall();
        break;
      case 'memory-add':
        memoryAdd();
        break;
      case 'memory-subtract':
        memorySubtract();
        break;
      case 'toggle-sign':
        toggleSign();
        break;
      case 'reciprocal':
        reciprocal();
        break;
      default:
        break;
    }
  });

  // Mode toggle button (DEG/RAD)
  var modeToggle = document.getElementById('mode-toggle');
  if (modeToggle) {
    modeToggle.addEventListener('click', function () {
      toggleAngleUnit();
    });
  }

  // Keyboard support
  document.addEventListener('keydown', handleKeyboard);
});
