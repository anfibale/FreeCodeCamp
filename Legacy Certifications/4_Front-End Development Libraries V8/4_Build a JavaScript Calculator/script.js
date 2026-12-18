const displayEl = document.getElementById('display');
const formulaEl = document.getElementById('formula-screen');

const isOperator = (char) => /[+\-*/]/.test(char);
const endsWithOperator = (expr) => /[+\-*/]$/.test(expr);
const endsWithNegativeSign = (expr) => /(?:^|[+\-*/])-$/.test(expr);

let currentInput = '0';
let formula = '';
let evaluated = false;

function updateScreens() {
  displayEl.innerText = currentInput;
  formulaEl.innerText = formula || '0';
}

function clearAll() {
  currentInput = '0';
  formula = '';
  evaluated = false;
  updateScreens();
}

function handleNumber(digit) {
  if (evaluated) {
    currentInput = digit;
    formula = digit === '0' ? '' : digit;
    evaluated = false;
    updateScreens();
    return;
  }

  if (isOperator(currentInput) || currentInput === '-') {
    currentInput = digit;
  } else if (currentInput === '0') {
    currentInput = digit;
  } else {
    currentInput += digit;
  }

  if (formula === '' || formula === '0') {
    formula = digit;
  } else if (/(?:^|[+\-*/])0$/.test(formula)) {
    formula = formula.slice(0, -1) + digit;
  } else {
    formula += digit;
  }

  updateScreens();
}

function handleDecimal() {
  if (evaluated) {
    currentInput = '0.';
    formula = '0.';
    evaluated = false;
    updateScreens();
    return;
  }

  if (isOperator(currentInput) || currentInput === '-') {
    currentInput = '0.';
    formula += '0.';
    updateScreens();
    return;
  }

  if (currentInput.includes('.')) {
    return;
  }

  currentInput += '.';
  if (formula === '') {
    formula = '0.';
  } else if (endsWithOperator(formula)) {
    formula += '0.';
  } else {
    formula += '.';
  }

  updateScreens();
}

function handleOperator(nextOp) {
  if (evaluated) {
    formula = `${currentInput}${nextOp}`;
    currentInput = nextOp;
    evaluated = false;
    updateScreens();
    return;
  }

  if (formula === '') {
    if (nextOp === '-') {
      formula = '-';
      currentInput = '-';
      updateScreens();
    } else {
      formula = `0${nextOp}`;
      currentInput = nextOp;
      updateScreens();
    }
    return;
  }

  if (endsWithNegativeSign(formula)) {
    if (nextOp !== '-') {
      formula = formula.replace(/[+\-*/]+-$/, nextOp);
      currentInput = nextOp;
      updateScreens();
    }
    return;
  }

  if (endsWithOperator(formula)) {
    if (nextOp === '-') {
      formula += '-';
      currentInput = '-';
      updateScreens();
    } else {
      formula = formula.replace(/[+\-*/]+$/, nextOp);
      currentInput = nextOp;
      updateScreens();
    }
    return;
  }

  formula += nextOp;
  currentInput = nextOp;
  updateScreens();
}

function evaluateFormula(rawExpr) {
  let cleanExpr = rawExpr.replace(/[+\-*/]+$/, '');
  if (!cleanExpr || cleanExpr === '-') return 0;

  // Tokenize numbers (including leading/post-operator unary minus) and operators
  const tokens = cleanExpr.match(/(?:^|[+\-*/])-\d+(?:\.\d+)?|\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens) return 0;

  const normalized = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (isOperator(tok) && normalized.length > 0 && isOperator(normalized[normalized.length - 1])) {
      normalized[normalized.length - 1] = tok;
    } else if (/^[+\-*/]-\d+(?:\.\d+)?$/.test(tok)) {
      const op = tok[0];
      const negNum = tok.slice(1);
      if (normalized.length > 0 && !isOperator(normalized[normalized.length - 1])) {
        normalized.push(op);
      }
      normalized.push(negNum);
    } else {
      normalized.push(tok);
    }
  }

  // First pass: * and /
  const mdStack = [];
  let i = 0;
  while (i < normalized.length) {
    const item = normalized[i];
    if (item === '*' || item === '/') {
      const left = Number(mdStack.pop());
      const right = Number(normalized[i + 1]);
      const res = item === '*' ? left * right : left / right;
      mdStack.push(String(res));
      i += 2;
    } else {
      mdStack.push(item);
      i += 1;
    }
  }

  // Second pass: + and -
  let total = Number(mdStack[0]);
  for (let j = 1; j < mdStack.length; j += 2) {
    const op = mdStack[j];
    const val = Number(mdStack[j + 1]);
    if (op === '+') total += val;
    if (op === '-') total -= val;
  }

  if (!Number.isFinite(total)) {
    return 'Error';
  }

  // Round to 10 decimal places to avoid floating-point artifacts while keeping >=4 decimals
  return Number(total.toFixed(10));
}

function handleEquals() {
  if (!formula) return;

  const result = evaluateFormula(formula);
  const resultStr = String(result);
  formula = `${formula.replace(/[+\-*/]+$/, '')}=${resultStr}`;
  currentInput = resultStr;
  evaluated = true;
  updateScreens();
}

document.getElementById('clear').addEventListener('click', clearAll);
document.getElementById('decimal').addEventListener('click', handleDecimal);
document.getElementById('equals').addEventListener('click', handleEquals);

document.querySelectorAll('.key-num').forEach((btn) => {
  if (btn.id === 'decimal') return;
  btn.addEventListener('click', () => handleNumber(btn.value));
});

document.querySelectorAll('.key-operator').forEach((btn) => {
  btn.addEventListener('click', () => handleOperator(btn.value));
});

updateScreens();




(function addBackToHubButton() {
  if (document.querySelector('.fcc-back-btn')) return;

  const bar = document.createElement('div');
  bar.className = 'fcc-hub-bar';

  const link = document.createElement('a');
  link.href = '../index.html';
  link.className = 'fcc-back-btn';
  link.textContent = '← Voltar aos Projetos';

  bar.appendChild(link);
  document.body.prepend(bar);
})();