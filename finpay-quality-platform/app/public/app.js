const state = {
  user: null,
  accounts: [],
  catalog: [],
  transactions: [],
  cart: [],
};

const el = (id) => document.getElementById(id);

function formatUsd(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function showStatus(message) {
  el('error-banner').classList.add('hidden');
  const banner = el('status-banner');
  banner.textContent = message;
  banner.classList.remove('hidden');
}

function showError(message) {
  el('status-banner').classList.add('hidden');
  const banner = el('error-banner');
  banner.textContent = message;
  banner.classList.remove('hidden');
}

function clearBanners() {
  el('status-banner').classList.add('hidden');
  el('error-banner').classList.add('hidden');
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed with ${res.status}`);
  }
  return data;
}

function renderAccounts() {
  const grid = el('accounts-grid');
  grid.innerHTML = state.accounts
    .map(
      (acc) => `
      <div class="card" data-testid="account-card-${acc.id}">
        <div class="muted">${acc.type} (${acc.id})</div>
        <h3>${acc.name}</h3>
        <p class="account-balance" data-testid="balance-${acc.id}">${formatUsd(acc.balance)}</p>
      </div>
    `
    )
    .join('');

  const fromSelect = el('from-account');
  const toSelect = el('to-account');
  const optionsHtml = state.accounts
    .map((acc) => `<option value="${acc.id}">${acc.name} (${formatUsd(acc.balance)})</option>`)
    .join('');
  fromSelect.innerHTML = optionsHtml;
  toSelect.innerHTML = optionsHtml;
  if (state.accounts.length > 1) {
    toSelect.value = state.accounts[1].id;
  }
}

function renderCatalog() {
  const grid = el('catalog-grid');
  grid.innerHTML = state.catalog
    .map(
      (item) => `
      <div class="card" data-testid="product-card-${item.id}">
        <div class="muted">${item.category}</div>
        <h3>${item.name}</h3>
        <p class="account-balance">${formatUsd(item.price)}</p>
        <button type="button" class="btn btn-secondary mt-16" data-add-product="${item.id}" data-testid="add-to-cart-${item.id}">
          Add to Cart
        </button>
      </div>
    `
    )
    .join('');

  grid.querySelectorAll('[data-add-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.getAttribute('data-add-product');
      const existing = state.cart.find((c) => c.productId === productId);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({ productId, quantity: 1 });
      }
      renderCart();
      showStatus('Item added to cart.');
    });
  });
}

function renderCart() {
  const count = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  el('cart-count').textContent = String(count);

  const container = el('cart-items');
  if (state.cart.length === 0) {
    container.innerHTML = '<p class="muted">Your cart is currently empty.</p>';
    el('cart-subtotal').textContent = '$0.00';
    return;
  }

  let subtotal = 0;
  container.innerHTML = state.cart
    .map((entry) => {
      const product = state.catalog.find((p) => p.id === entry.productId);
      const lineTotal = product.price * entry.quantity;
      subtotal += lineTotal;
      return `
        <div class="cart-row" data-testid="cart-row-${product.id}">
          <span>${product.name} × ${entry.quantity}</span>
          <span>
            <strong>${formatUsd(lineTotal)}</strong>
            <button type="button" class="btn btn-secondary" data-remove-product="${product.id}" data-testid="remove-${product.id}">Remove</button>
          </span>
        </div>
      `;
    })
    .join('');

  el('cart-subtotal').textContent = formatUsd(subtotal);
  container.querySelectorAll('[data-remove-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-product');
      state.cart = state.cart.filter((i) => i.productId !== id);
      renderCart();
    });
  });
}

function renderLedger() {
  const tbody = el('ledger-body');
  tbody.innerHTML = state.transactions
    .map(
      (txn) => `
      <tr data-testid="txn-row-${txn.id}">
        <td>${txn.id}</td>
        <td>${txn.type}</td>
        <td>${txn.description}</td>
        <td>${formatUsd(txn.amount)}</td>
        <td>${txn.status}</td>
      </tr>
    `
    )
    .join('');
}

async function loadPortalData() {
  const [accountsRes, catalogRes, txnsRes] = await Promise.all([
    apiFetch('/api/accounts'),
    apiFetch('/api/catalog'),
    apiFetch('/api/transactions'),
  ]);
  state.accounts = accountsRes.accounts;
  state.catalog = catalogRes.items;
  state.transactions = txnsRes.transactions;
  renderAccounts();
  renderCatalog();
  renderCart();
  renderLedger();
}

function setAuthenticatedUI(user) {
  state.user = user;
  if (user) {
    el('login-section').classList.add('hidden');
    el('portal-section').classList.remove('hidden');
    el('user-controls').classList.remove('hidden');
    el('welcome-user').textContent = `Signed in as ${user.name}`;
  } else {
    el('login-section').classList.remove('hidden');
    el('portal-section').classList.add('hidden');
    el('user-controls').classList.add('hidden');
    el('welcome-user').textContent = '';
  }
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    clearBanners();
    const target = btn.getAttribute('data-tab');
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.add('hidden'));
    el(`tab-${target}`).classList.remove('hidden');
  });
});

el('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanners();
  try {
    const email = el('email-input').value.trim();
    const password = el('password-input').value;
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthenticatedUI(data.user);
    await loadPortalData();
    showStatus('Successfully signed in.');
  } catch (err) {
    showError(err.message);
  }
});

el('logout-btn').addEventListener('click', async () => {
  await apiFetch('/api/auth/logout', { method: 'POST' });
  state.cart = [];
  setAuthenticatedUI(null);
  showStatus('Signed out.');
});

el('transfer-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanners();
  try {
    const payload = {
      fromAccountId: el('from-account').value,
      toAccountId: el('to-account').value,
      amount: Number(el('transfer-amount').value),
      memo: el('transfer-memo').value,
    };
    await apiFetch('/api/transfers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    el('transfer-amount').value = '';
    el('transfer-memo').value = '';
    await loadPortalData();
    showStatus(`Transfer of ${formatUsd(payload.amount)} completed.`);
  } catch (err) {
    showError(err.message);
  }
});

el('checkout-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanners();
  try {
    const promoCode = el('promo-input').value.trim();
    const data = await apiFetch('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({
        items: state.cart,
        promoCode: promoCode || undefined,
        paymentAccountId: 'chk-101',
      }),
    });
    state.cart = [];
    el('promo-input').value = '';
    await loadPortalData();
    showStatus(`Order ${data.order.id} confirmed! Paid ${formatUsd(data.order.total)}.`);
  } catch (err) {
    showError(err.message);
  }
});

(async function bootstrap() {
  try {
    const me = await apiFetch('/api/auth/me');
    setAuthenticatedUI(me.user);
    await loadPortalData();
  } catch {
    setAuthenticatedUI(null);
  }
})();
