// Two browser-only exercises using fictional data.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const switches = document.querySelectorAll('.demo-switch button');
  for (const button of switches) {
    button.addEventListener('click', () => {
      for (const option of switches) {
        const active = button === option;
        option.setAttribute('aria-pressed', String(active));
        byId(option.getAttribute('aria-controls')).hidden = !active;
      }
    });
  }

  // Record an order ID only after a successful reservation. A corrected
  // order can then be retried without repeating earlier reservations.
  const initialStock = 12;
  const batch = [
    { id: 'A101', copies: 2 },
    { id: 'A102', copies: 1 },
    { id: 'A101', copies: 2 },
    { id: 'A103', copies: 0 }
  ];
  const accepted = new Set();
  let available = initialStock;

  function reserve({ id, copies }) {
    if (!Number.isInteger(copies) || copies < 1) return 'Invalid quantity';
    if (accepted.has(id)) return 'Duplicate';
    if (copies > available) return 'Out of stock';
    available -= copies;
    accepted.add(id);
    return 'Reserved';
  }

  const rows = batch.map(order => {
    const row = byId('order-list').insertRow();
    row.insertCell().textContent = order.id;
    const quantity = row.insertCell();
    const result = row.insertCell();
    return { quantity, result };
  });
  const editor = document.createElement('select');
  editor.setAttribute('aria-label', 'Copies for order A103');
  for (const n of [0, 1, 2, 3, 10]) editor.add(new Option(String(n), String(n)));
  rows[3].quantity.append(editor);

  function showStock() {
    byId('stock-count').textContent = available + ' available';
    byId('reserved').textContent = (initialStock - available) + ' reserved';
  }

  function reset() {
    accepted.clear();
    available = initialStock;
    editor.disabled = false;
    editor.value = '0';
    rows.forEach(({ quantity, result }, i) => {
      if (!quantity.contains(editor)) quantity.textContent = batch[i].copies;
      result.textContent = 'Pending';
      result.className = '';
    });
    byId('order-result').textContent = 'Spot the repeated ID and the zero quantity. Process the batch to see which orders reserve stock.';
    byId('process').textContent = 'Process orders →';
    showStock();
  }

  editor.addEventListener('change', () => {
    rows[3].result.textContent = 'Pending';
    rows[3].result.className = '';
    byId('order-result').textContent = 'Run the batch with the new quantity. Only orders that have not yet reserved stock can change the total.';
    if (accepted.size) byId('process').textContent = 'Retry batch →';
  });

  byId('process').addEventListener('click', () => {
    const before = available;
    const outcomes = batch.map((order, i) => {
      const result = reserve(i === 3 ? { ...order, copies: Number(editor.value) } : order);
      rows[i].result.textContent = result;
      rows[i].result.className = result === 'Reserved' ? 'ok' : result === 'Duplicate' ? 'skipped' : 'review';
      return result;
    });
    editor.disabled = accepted.has('A103');
    showStock();
    const delta = before - available;
    const prefix = delta ? delta + (delta === 1 ? ' copy reserved. ' : ' copies reserved. ') : 'No change to stock. ';
    const hint = editor.disabled
      ? 'All three unique orders are booked. Replay the batch to check that the total stays the same.'
      : 'Set A103 to 1, 2 or 3 copies and try again. Previously accepted orders will be skipped.';
    byId('order-result').textContent = prefix + (outcomes.every(s => s === 'Duplicate')
      ? 'Every order ID has already been processed. This is called idempotency.'
      : hint);
    byId('process').textContent = 'Replay batch ↻';
  });
  byId('reset-orders').addEventListener('click', reset);
  reset();

  // The dependencies here are explicit; nothing is deployed or fetched.
  const services = [
    { name: 'Storefront', uses: ['shop', 'shared'] },
    { name: 'Order service', uses: ['orders', 'shared'] },
    { name: 'Dispatch service', uses: ['dispatch'] }
  ];
  function plan() {
    const changes = new Set(Array.from(document.querySelectorAll('.file-list input:checked'), el => el.value));
    const list = byId('service-plan');
    list.replaceChildren();
    let affected = 0;
    for (const service of services) {
      const direct = service.uses.some(key => key !== 'shared' && changes.has(key));
      const pricing = service.uses.includes('shared') && changes.has('shared');
      const deploy = direct || pricing;
      if (deploy) affected++;
      const row = document.createElement('div');
      const name = document.createElement('strong');
      const action = document.createElement('span');
      const reason = document.createElement('small');
      name.textContent = service.name;
      action.textContent = deploy ? 'Test & deploy' : 'Skip';
      action.className = deploy ? 'ok' : 'skipped';
      reason.textContent = direct && pricing ? 'Service code and shared pricing changed.'
        : direct ? 'Service code changed.' : pricing ? 'Uses the shared pricing module.' : 'No relevant changes.';
      row.append(name, action, reason);
      list.append(row);
    }
    const hint = changes.has('shared') ? 'Pricing affects the storefront and orders. Dispatch only needs a release if its own code changes.'
      : changes.has('docs') ? 'Documentation changes don’t require a service release.'
      : 'Select shared/pricing.py to see how one file can affect two services.';
    byId('release-result').textContent = affected + ' of 3 services selected. ' + hint;
  }
  document.querySelector('.file-list').addEventListener('change', plan);
  plan();
  byId('lab').hidden = false;
})();
