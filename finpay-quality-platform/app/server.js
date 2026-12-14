const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3100);
const PUBLIC_DIR = path.join(__dirname, 'public');

const DEMO_USER = {
  id: 'usr-001',
  email: 'avinash@finpay.io',
  password: 'FinPay2026!',
  name: 'Joseph Avinash',
  role: 'Senior QA Architect',
};

const CATALOG = [
  { id: 'prod-1', name: 'Executive Wool Blazer', category: 'Apparel', price: 240.0 },
  { id: 'prod-2', name: 'Leather Oxford Shoes', category: 'Footwear', price: 180.0 },
  { id: 'prod-3', name: 'Hardware Security Key', category: 'Security', price: 65.0 },
  { id: 'prod-4', name: 'Travel Noise-Canceling Headphones', category: 'Electronics', price: 320.0 },
];

function createInitialState() {
  return {
    accounts: [
      { id: 'chk-101', name: 'Primary Checking', type: 'CHECKING', balance: 5000.0 },
      { id: 'sav-202', name: 'High-Yield Savings', type: 'SAVINGS', balance: 12500.0 },
    ],
    transactions: [
      {
        id: 'txn-1000',
        type: 'DEPOSIT',
        fromAccountId: null,
        toAccountId: 'chk-101',
        amount: 5000.0,
        description: 'Opening payroll direct deposit',
        status: 'COMPLETED',
        createdAt: '2026-12-01T09:00:00.000Z',
      },
    ],
    sessions: new Map(),
  };
}

let state = createInitialState();

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization || '';
  let token = '';
  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req);
    token = cookies.finpay_session || '';
  }
  if (!token || !state.sessions.has(token)) {
    return null;
  }
  return state.sessions.get(token);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(reqPath, res) {
  const safePath = reqPath === '/' ? '/index.html' : reqPath;
  const fullPath = path.join(PUBLIC_DIR, safePath);
  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath)) {
    return false;
  }
  const ext = path.extname(fullPath);
  const mime =
    ext === '.html'
      ? 'text/html; charset=utf-8'
      : ext === '.css'
        ? 'text/css; charset=utf-8'
        : ext === '.js'
          ? 'application/javascript; charset=utf-8'
          : 'application/octet-stream';
  const data = fs.readFileSync(fullPath);
  res.writeHead(200, { 'Content-Type': mime });
  res.end(data);
  return true;
}

function handleGraphql(query) {
  if (typeof query !== 'string' || !query.trim()) {
    return { status: 400, body: { errors: [{ message: 'GraphQL query string is required' }] } };
  }
  const normalized = query.replace(/\s+/g, ' ').trim();
  const data = {};
  let matched = false;

  if (normalized.includes('accounts')) {
    matched = true;
    data.accounts = state.accounts;
  }
  if (normalized.includes('transactions')) {
    matched = true;
    data.transactions = state.transactions;
  }
  const accountMatch = normalized.match(/account\s*\(\s*id\s*:\s*"([^"]+)"\s*\)/);
  if (accountMatch) {
    matched = true;
    data.account = state.accounts.find((a) => a.id === accountMatch[1]) || null;
  }

  if (!matched) {
    return {
      status: 400,
      body: { errors: [{ message: 'Unsupported GraphQL field requested' }] },
    };
  }
  return { status: 200, body: { data } };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const reqPath = url.pathname;

  if (req.method === 'GET' && reqPath === '/health') {
    return sendJson(res, 200, { status: 'ok', service: 'finpay-app', timestamp: new Date().toISOString() });
  }

  if (req.method === 'POST' && reqPath === '/api/test/reset') {
    const existingSessions = state.sessions;
    state = createInitialState();
    state.sessions = existingSessions;
    return sendJson(res, 200, { reset: true, accounts: state.accounts });
  }

  if (req.method === 'POST' && reqPath === '/api/auth/login') {
    try {
      const { email, password } = await readJsonBody(req);
      if (email !== DEMO_USER.email || password !== DEMO_USER.password) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }
      const token = crypto.randomUUID();
      const user = { id: DEMO_USER.id, email: DEMO_USER.email, name: DEMO_USER.name, role: DEMO_USER.role };
      state.sessions.set(token, user);
      return sendJson(
        res,
        200,
        { token, user },
        { 'Set-Cookie': `finpay_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax` }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && reqPath === '/api/auth/logout') {
    const cookies = parseCookies(req);
    if (cookies.finpay_session) {
      state.sessions.delete(cookies.finpay_session);
    }
    return sendJson(
      res,
      200,
      { loggedOut: true },
      { 'Set-Cookie': 'finpay_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' }
    );
  }

  if (req.method === 'GET' && reqPath === '/api/catalog') {
    return sendJson(res, 200, { items: CATALOG });
  }

  // Protected API routes
  if (reqPath.startsWith('/api/') || reqPath === '/graphql') {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'Authentication required' });
    }

    if (req.method === 'GET' && reqPath === '/api/auth/me') {
      return sendJson(res, 200, { user });
    }

    if (req.method === 'GET' && reqPath === '/api/accounts') {
      return sendJson(res, 200, { accounts: state.accounts });
    }

    if (req.method === 'GET' && reqPath === '/api/transactions') {
      return sendJson(res, 200, { transactions: state.transactions });
    }

    if (req.method === 'POST' && reqPath === '/api/transfers') {
      try {
        const { fromAccountId, toAccountId, amount, memo } = await readJsonBody(req);
        const numericAmount = Number(amount);
        if (!fromAccountId || !toAccountId) {
          return sendJson(res, 400, { error: 'Source and destination accounts are required' });
        }
        if (fromAccountId === toAccountId) {
          return sendJson(res, 400, { error: 'Source and destination accounts must be different' });
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
          return sendJson(res, 400, { error: 'Transfer amount must be greater than zero' });
        }
        if (numericAmount > 10000) {
          return sendJson(res, 400, { error: 'Single transfer exceeds $10,000 daily regulatory limit' });
        }

        const fromAccount = state.accounts.find((a) => a.id === fromAccountId);
        const toAccount = state.accounts.find((a) => a.id === toAccountId);
        if (!fromAccount || !toAccount) {
          return sendJson(res, 404, { error: 'Account not found' });
        }
        if (fromAccount.balance < numericAmount) {
          return sendJson(res, 422, { error: 'Insufficient funds in source account' });
        }

        fromAccount.balance = roundCurrency(fromAccount.balance - numericAmount);
        toAccount.balance = roundCurrency(toAccount.balance + numericAmount);

        const transaction = {
          id: `txn-${1000 + state.transactions.length}`,
          type: 'TRANSFER',
          fromAccountId,
          toAccountId,
          amount: roundCurrency(numericAmount),
          description: memo && String(memo).trim() ? String(memo).trim() : `Transfer to ${toAccount.name}`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        };
        state.transactions.unshift(transaction);

        return sendJson(res, 201, { transaction, accounts: state.accounts });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && reqPath === '/api/checkout') {
      try {
        const { items, promoCode, paymentAccountId = 'chk-101' } = await readJsonBody(req);
        if (!Array.isArray(items) || items.length === 0) {
          return sendJson(res, 400, { error: 'Cart cannot be empty' });
        }

        let subtotal = 0;
        const resolvedItems = [];
        for (const entry of items) {
          const product = CATALOG.find((p) => p.id === entry.productId);
          const qty = Number(entry.quantity || 1);
          if (!product || !Number.isInteger(qty) || qty <= 0) {
            return sendJson(res, 400, { error: 'Invalid cart item or quantity' });
          }
          subtotal = roundCurrency(subtotal + product.price * qty);
          resolvedItems.push({ productId: product.id, name: product.name, quantity: qty, unitPrice: product.price });
        }

        let discount = 0;
        const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : '';
        if (normalizedPromo) {
          if (normalizedPromo === 'SAVE10') {
            discount = roundCurrency(subtotal * 0.1);
          } else if (normalizedPromo === 'VIP25') {
            if (subtotal < 100) {
              return sendJson(res, 400, { error: 'VIP25 requires a minimum subtotal of $100' });
            }
            discount = 25.0;
          } else {
            return sendJson(res, 400, { error: 'Invalid promo code' });
          }
        }

        const total = roundCurrency(Math.max(0, subtotal - discount));
        const paymentAccount = state.accounts.find((a) => a.id === paymentAccountId);
        if (!paymentAccount) {
          return sendJson(res, 404, { error: 'Payment account not found' });
        }
        if (paymentAccount.balance < total) {
          return sendJson(res, 422, { error: 'Insufficient balance for retail checkout' });
        }

        paymentAccount.balance = roundCurrency(paymentAccount.balance - total);

        const transaction = {
          id: `txn-${1000 + state.transactions.length}`,
          type: 'CHECKOUT',
          fromAccountId: paymentAccount.id,
          toAccountId: null,
          amount: total,
          description: `Retail order (${resolvedItems.map((i) => `${i.name} x${i.quantity}`).join(', ')})`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        };
        state.transactions.unshift(transaction);

        return sendJson(res, 201, {
          order: {
            id: `ord-${Date.now()}`,
            items: resolvedItems,
            subtotal,
            discount,
            total,
            promoCode: normalizedPromo || null,
          },
          transaction,
          accounts: state.accounts,
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && reqPath === '/graphql') {
      try {
        const { query } = await readJsonBody(req);
        const result = handleGraphql(query);
        return sendJson(res, result.status, result.body);
      } catch (err) {
        return sendJson(res, 400, { errors: [{ message: err.message }] });
      }
    }

    return sendJson(res, 404, { error: 'API endpoint not found' });
  }

  if (req.method === 'GET' && serveStatic(reqPath, res)) {
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`FinPay Banking & Retail App listening on http://localhost:${PORT}`);
  });
}

module.exports = { server, createInitialState };
