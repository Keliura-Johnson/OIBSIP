import './styles.css';
const display = document.querySelector('#result')!;
const expressionView = document.querySelector('#expression')!;
const statusView = document.querySelector('#status')!;
const keypad = document.querySelector('#keypad')!;
let expression = '';
let done = false;
const ops = ['+', '-', '*', '/'];
function render() {
  expressionView.textContent = expression || 'Ready for your first calculation';
  display.textContent = expression || '0';
}
function action(value: string) {
  statusView.textContent = '';
  if (value === 'clear') {
    expression = '';
    done = false;
    render();
    return;
  }
  if (value === 'delete') {
    expression = expression.slice(0, -1);
    done = false;
    render();
    return;
  }
  if (value === 'equals') {
    try {
      const tokens: number | string[] = [];
      let n = '';
      for (let i = 0; i < expression.length; i++) {
        const c = expression[i];
        if ('0123456789.'.includes(c)) {
          n += c;
          continue;
        }
        if (ops.includes(c)) {
          if (c === '-' && (i === 0 || ops.includes(expression[i - 1]))) {
            n += c;
            continue;
          }
          if (!n || n === '-') throw Error('Complete the expression first.');
          tokens.push(Number(n), c);
          n = '';
        }
      }
      if (!n || n === '-') throw Error('Enter a complete expression.');
      tokens.push(Number(n));
      const reduced: (number | string)[] = [tokens[0]];
      for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i],
          next = Number(tokens[i + 1]);
        if (op === '*' || op === '/') {
          const left = Number(reduced.pop());
          if (op === '/' && next === 0) throw Error('Cannot divide by zero.');
          reduced.push(op === '*' ? left * next : left / next);
        } else reduced.push(op, next);
      }
      let total = Number(reduced[0]);
      for (let i = 1; i < reduced.length; i += 2)
        total =
          reduced[i] === '+'
            ? total + Number(reduced[i + 1])
            : total - Number(reduced[i + 1]);
      if (!Number.isFinite(total))
        throw Error('Calculation is outside the supported range.');
      expression = Number.parseFloat(total.toPrecision(12)).toString();
      done = true;
      expressionView.textContent = 'Calculation complete';
      display.textContent = expression;
    } catch (error) {
      statusView.textContent =
        error instanceof Error ? error.message : 'Unable to calculate.';
    }
    return;
  }
  if (done && !ops.includes(value)) expression = '';
  done = false;
  if (value === '.') {
    const current = expression.split(/[+*/-]/).pop() || '';
    if (current.includes('.')) return;
    if (!current) expression += '0';
  }
  if (ops.includes(value)) {
    const last = expression.slice(-1);
    if (!expression && value !== '-') return;
    if (ops.includes(last)) {
      if (value === '-' && last !== '-') expression += value;
      else expression = expression.slice(0, -1) + value;
      render();
      return;
    }
  }
  expression += value;
  render();
}
keypad.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest(
    'button[data-action]'
  ) as HTMLButtonElement | null;
  if (button) action(button.dataset.action || '');
});
document.addEventListener('keydown', event => {
  if (/^[0-9.]$/.test(event.key) || ops.includes(event.key)) action(event.key);
  else if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    action('equals');
  } else if (event.key === 'Backspace') action('delete');
  else if (event.key === 'Escape') action('clear');
});
render();
