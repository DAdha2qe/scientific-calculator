// State
let expression = '';
let result = '0';
let angleMode = 'deg'; // 'deg' or 'rad'
let history = [];

// DOM
const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const degBtn = document.getElementById('degBtn');
const radBtn = document.getElementById('radBtn');
const historyToggle = document.getElementById('historyToggle');
const historyPanel = document.getElementById('historyPanel');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

// Update display
function updateDisplay() {
    expressionEl.textContent = expression || '';
    resultEl.textContent = result;
}

// Convert degrees to radians if needed
function toRad(x) {
    return angleMode === 'deg' ? (x * Math.PI) / 180 : x;
}
function fromRad(x) {
    return angleMode === 'deg' ? (x * 180) / Math.PI : x;
}

// Factorial
function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

// Evaluate expression safely
function evaluate(expr) {
    try {
        // Replace math functions with JS equivalents
        let jsExpr = expr
            .replace(/π/g, 'Math.PI')
            .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, 'Math.E')
            .replace(/sin⁻¹\(/g, 'asin(')
            .replace(/cos⁻¹\(/g, 'acos(')
            .replace(/tan⁻¹\(/g, 'atan(')
            .replace(/sinh\(/g, 'sinh(')
            .replace(/cosh\(/g, 'cosh(')
            .replace(/tanh\(/g, 'tanh(')
            .replace(/sin\(/g, 'sin(')
            .replace(/cos\(/g, 'cos(')
            .replace(/tan\(/g, 'tan(')
            .replace(/ln\(/g, 'ln(')
            .replace(/log\(/g, 'log(')
            .replace(/√\(/g, 'sqrt(')
            .replace(/abs\(/g, 'abs(');

        // Build a custom evaluator using Function with math helpers
        const helpers = {
            sin: (x) => Math.sin(toRad(x)),
            cos: (x) => Math.cos(toRad(x)),
            tan: (x) => Math.tan(toRad(x)),
            asin: (x) => fromRad(Math.asin(x)),
            acos: (x) => fromRad(Math.acos(x)),
            atan: (x) => fromRad(Math.atan(x)),
            sinh: (x) => Math.sinh(x),
            cosh: (x) => Math.cosh(x),
            tanh: (x) => Math.tanh(x),
            ln: (x) => Math.log(x),
            log: (x) => Math.log10(x),
            sqrt: (x) => Math.sqrt(x),
            abs: (x) => Math.abs(x),
            fact: (x) => factorial(x),
            pi: Math.PI,
            e: Math.E
        };

        // Replace functions names in expression with helper calls
        // We'll tokenize simple cases. For robustness, use Function with helpers in scope.
        const fn = new Function(
            ...Object.keys(helpers),
            `return (${jsExpr
                .replace(/\^/g, '**')
                .replace(/(\d+(\.\d+)?)!/g, 'fact($1)')
                .replace(/π/g, 'pi')
                .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, 'e')
            });`
        );

        const val = fn(...Object.values(helpers));
        if (!isFinite(val) || isNaN(val)) return 'Error';
        // Round to avoid floating point issues
        return Math.round(val * 1e12) / 1e12;
    } catch (e) {
        return 'Error';
    }
}

// Append to expression
function append(str) {
    expression += str;
    updateDisplay();
}

// Handle button actions
function handleAction(action) {
    switch (action) {
        case 'clear':
            expression = '';
            result = '0';
            break;
        case 'backspace':
            expression = expression.slice(0, -1);
            break;
        case 'equals':
            if (!expression) return;
            const val = evaluate(expression);
            result = val;
            if (val !== 'Error') {
                addHistory(expression + ' = ' + val);
                expression = String(val);
            }
            break;
        case 'sin': append('sin('); break;
        case 'cos': append('cos('); break;
        case 'tan': append('tan('); break;
        case 'asin': append('asin('); break;
        case 'acos': append('acos('); break;
        case 'atan': append('atan('); break;
        case 'sinh': append('sinh('); break;
        case 'cosh': append('cosh('); break;
        case 'tanh': append('tanh('); break;
        case 'ln': append('ln('); break;
        case 'log': append('log('); break;
        case 'sqrt': append('√('); break;
        case 'sqr': append('^2'); break;
        case 'pow': append('^'); break;
        case 'inv': append('1/('); break;
        case 'pi': append('π'); break;
        case 'e': append('e'); break;
        case 'fact': append('!'); break;
        case 'exp': append('e^('); break;
        case 'abs': append('abs('); break;
        case 'percent': append('%'); break;
        case 'neg': append('-'); break;
        case 'open': append('('); break;
        case 'close': append(')'); break;
    }
    updateDisplay();
}

// History
function addHistory(entry) {
    history.unshift(entry);
    if (history.length > 20) history.pop();
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    history.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        historyList.appendChild(li);
    });
}

// Event listeners
document.querySelectorAll('[data-num]').forEach((btn) => {
    btn.addEventListener('click', () => append(btn.dataset.num));
});
document.querySelectorAll('[data-op]').forEach((btn) => {
    btn.addEventListener('click', () => append(btn.dataset.op));
});
document.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

// Mode switch
degBtn.addEventListener('click', () => {
    angleMode = 'deg';
    degBtn.classList.add('active');
    radBtn.classList.remove('active');
});
radBtn.addEventListener('click', () => {
    angleMode = 'rad';
    radBtn.classList.add('active');
    degBtn.classList.remove('active');
});

// History panel toggle
historyToggle.addEventListener('click', () => {
    historyPanel.classList.toggle('show');
});
clearHistoryBtn.addEventListener('click', () => {
    history = [];
    renderHistory();
});

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (/[0-9.]/.test(e.key)) append(e.key);
    else if (['+', '-', '*', '/'].includes(e.key)) append(e.key);
    else if (e.key === 'Enter') handleAction('equals');
    else if (e.key === 'Backspace') handleAction('backspace');
    else if (e.key === 'Escape') handleAction('clear');
    else if (e.key === '(' || e.key === ')') append(e.key);
});

// Init
updateDisplay();
