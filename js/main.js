// Site script (classic, non-module) — build tasks add shared behaviour and page logic.
document.addEventListener('DOMContentLoaded', function () {
  /* Calculator logic */
  (function () {
    'use strict';

    var expressionEl = document.getElementById('expression');
    var resultEl     = document.getElementById('result');
    if (!expressionEl || !resultEl) return; // not on a calc page

    var currentExpr = '';
    var justEvaluated = false;

    /* ── Evaluate the expression string ── */
    function evaluate(expr) {
      var js = expr
        .replace(/\u00d7/g, '*')
        .replace(/\u00f7/g, '/')
        .replace(/\u2212/g, '-');

      js = js.replace(/sin\(/g, 'Math.sin(');
      js = js.replace(/cos\(/g, 'Math.cos(');
      js = js.replace(/tan\(/g, 'Math.tan(');
      js = js.replace(/log\(/g, 'Math.log10(');
      js = js.replace(/ln\(/g, 'Math.log(');
      js = js.replace(/\u221a\(/g, 'Math.sqrt(');
      js = js.replace(/\u03c0/g, 'Math.PI');
      js = js.replace(/\^/g, '**');

      // Handle percentage: convert "X%" to "(X/100)"
      js = js.replace(/([0-9.]+)%/g, '($1/100)');

      try {
        var result = Function('"use strict"; return (' + js + ')')();
        if (typeof result !== 'number' || !isFinite(result)) {
          return 'Error';
        }
        return parseFloat(result.toPrecision(12)).toString();
      } catch (e) {
        return 'Error';
      }
    }

    /* ── Update display ── */
    function updateDisplay() {
      expressionEl.textContent = currentExpr;
      if (currentExpr === '') {
        resultEl.textContent = '0';
      }
    }

    /* ── Live preview ── */
    function livePreview() {
      if (!currentExpr) {
        resultEl.textContent = '0';
        return;
      }
      var val = evaluate(currentExpr);
      if (val !== 'Error' && val !== currentExpr) {
        resultEl.textContent = val;
      }
    }

    /* ── Handle button action ── */
    function handleAction(action, value) {
      switch (action) {
        case 'input':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          if (value === '.') {
            var segments = currentExpr.split(/[+\-\*\/\(\)]/);
            var lastSeg = segments[segments.length - 1];
            if (lastSeg.indexOf('.') !== -1) return;
          }
          currentExpr += value;
          break;

        case 'operator':
          if (justEvaluated) {
            justEvaluated = false;
          }
          if (currentExpr && /[+\-\*\/]$/ .test(currentExpr)) {
            currentExpr = currentExpr.slice(0, -1);
          }
          currentExpr += value;
          break;

        case 'equals':
          var res = evaluate(currentExpr);
          resultEl.textContent = res;
          currentExpr = res === 'Error' ? '' : res;
          justEvaluated = true;
          break;

        case 'clear':
          currentExpr = '';
          justEvaluated = false;
          resultEl.textContent = '0';
          break;

        case 'delete':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
            resultEl.textContent = '0';
          } else {
            if (/^(sin|cos|tan|log|ln)\($/.test(currentExpr)) {
              currentExpr = currentExpr.replace(/(sin|cos|tan|log|ln)\($/, '');
            } else if (/^\u221a\($/.test(currentExpr)) {
              currentExpr = currentExpr.replace(/^\u221a\($/, '');
            } else {
              currentExpr = currentExpr.slice(0, -1);
            }
          }
          break;

        case 'sin':
        case 'cos':
        case 'tan':
        case 'log':
        case 'ln':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          currentExpr += action + '(';
          break;

        case 'sqrt':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          currentExpr += '\u221a(';
          break;

        case 'square':
          currentExpr += '^2';
          break;

        case 'pow':
          currentExpr += '^';
          break;

        case 'pi':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          currentExpr += '\u03c0';
          break;

        case 'e':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          currentExpr += 'e';
          break;

        case 'lparen':
          if (justEvaluated) {
            currentExpr = '';
            justEvaluated = false;
          }
          currentExpr += '(';
          break;

        case 'rparen':
          currentExpr += ')';
          break;

        case 'percent':
          currentExpr += '%';
          break;
      }

      updateDisplay();
      if (!justEvaluated) livePreview();
    }

    /* ── Event delegation on the keys grid ── */
    var keysEl = document.querySelector('.calc-keys');
    if (keysEl) {
      keysEl.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var value  = btn.getAttribute('data-value');
        handleAction(action, value);
      });
    }

    /* ── Keyboard support ── */
    document.addEventListener('keydown', function (e) {
      var key = e.key;

      if (/^[0-9]$/.test(key)) {
        handleAction('input', key);
      } else if (key === '.') {
        handleAction('input', '.');
      } else if (key === '+') {
        handleAction('operator', '+');
      } else if (key === '-') {
        handleAction('operator', '-');
      } else if (key === '*') {
        handleAction('operator', '*');
      } else if (key === '/') {
        e.preventDefault();
        handleAction('operator', '/');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleAction('equals');
      } else if (key === 'Backspace') {
        handleAction('delete');
      } else if (key === 'Escape' || key === 'Delete') {
        handleAction('clear');
      } else if (key === '(') {
        handleAction('lparen');
      } else if (key === ')') {
        handleAction('rparen');
      } else if (key === '^') {
        handleAction('pow');
      } else if (key === '%') {
        handleAction('percent');
      }
    });
  })();
});
