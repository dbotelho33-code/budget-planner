const DEFAULT_CATEGORIES = [
  'Telus', 'Netflix', 'Internet', 'Home Insurance', 'Car Insurance',
  'Mortgage Insurance', 'Mortgage Payments', 'Enmax', 'Property Taxes',
  'GamePass', 'Groceries', 'Investments',
  '', '', '', '', ''
];

let currentDate = new Date();
currentDate.setDate(1);
let takeHome = 0;
let divIncome = 0;
let rows = [];

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function displayCurrentMonth() {
  const label = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  document.getElementById('current-month').textContent = label;
}

function getDefaultRows() {
  return DEFAULT_CATEGORIES.map(name => ({ name, amount: 0 }));
}

function renderExpenseRows() {
  const tbody = document.getElementById('expense-rows');
  tbody.innerHTML = '';
  rows.forEach((row, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="cat-name" data-index="${i}" value="${row.name}" placeholder="Category"></td>
      <td><input type="number" class="cat-amount" data-index="${i}" step="0.01" value="${row.amount || ''}" placeholder="0.00"></td>
      <td class="calc-pct" data-index="${i}">-</td>
      <td class="calc-ann" data-index="${i}">-</td>
    `;
    tbody.appendChild(tr);

    tr.querySelector('.cat-name').addEventListener('input', e => {
      rows[i].name = e.target.value;
      recalculate();
    });

    tr.querySelector('.cat-amount').addEventListener('input', e => {
      rows[i].amount = parseFloat(e.target.value) || 0;
      recalculate();
    });
  });
}

function recalculate() {
  let total = 0;

  rows.forEach((row, i) => {
    const val = row.amount || 0;
    total += val;

    const pct = takeHome > 0 ? ((val / takeHome) * 100).toFixed(2) + '%' : '-';
    const ann = `$${(val * 12).toFixed(2)}`;

    const pctEl = document.querySelector(`.calc-pct[data-index="${i}"]`);
    const annEl = document.querySelector(`.calc-ann[data-index="${i}"]`);
    if (pctEl) pctEl.textContent = pct;
    if (annEl) annEl.textContent = ann;
  });

  renderSummary(total);
  saveMonth();
}

function renderSummary(total) {
  const leftover = (takeHome + divIncome) - total;
  const tfoot = document.getElementById('summary-rows');
  tfoot.innerHTML = `
    <tr class="summary-total">
      <td>Total</td>
      <td>$${total.toFixed(2)}</td>
      <td>${takeHome > 0 ? ((total / takeHome) * 100).toFixed(2) + '%' : '-'}</td>
      <td>$${(total * 12).toFixed(2)}</td>
    </tr>
    <tr>
      <td>Div. Income</td>
      <td>$${divIncome.toFixed(2)}</td>
      <td></td>
      <td>$${(divIncome * 12).toFixed(2)}</td>
    </tr>
    <tr>
      <td>Take Home</td>
      <td>$${takeHome.toFixed(2)}</td>
      <td></td>
      <td>$${(takeHome * 12).toFixed(2)}</td>
    </tr>
    <tr class="summary-leftover">
      <td>Leftover</td>
      <td>$${leftover.toFixed(2)}</td>
      <td></td>
      <td>$${(leftover * 12).toFixed(2)}</td>
    </tr>
  `;
}

function saveMonth() {
  const key = getMonthKey(currentDate);
  localStorage.setItem(`budget-${key}`, JSON.stringify({ takeHome, divIncome, rows }));
}

function loadMonth() {
  displayCurrentMonth();
  const key = getMonthKey(currentDate);
  const saved = localStorage.getItem(`budget-${key}`);
  if (saved) {
    const payload = JSON.parse(saved);
    takeHome = payload.takeHome || 0;
    divIncome = payload.divIncome || 0;
    rows = payload.rows || getDefaultRows();
  } else {
    takeHome = 0;
    divIncome = 0;
    rows = getDefaultRows();
  }
  document.getElementById('take-home').value = takeHome || '';
  document.getElementById('div-income').value = divIncome || '';
  renderExpenseRows();
  recalculate();
}

document.getElementById('take-home').addEventListener('input', e => {
  takeHome = parseFloat(e.target.value) || 0;
  recalculate();
});

document.getElementById('div-income').addEventListener('input', e => {
  divIncome = parseFloat(e.target.value) || 0;
  recalculate();
});

document.getElementById('prev-month').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  loadMonth();
});

document.getElementById('next-month').addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  loadMonth();
});

loadMonth();
