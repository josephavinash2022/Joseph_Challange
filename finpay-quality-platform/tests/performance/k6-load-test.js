import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3100';

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '20s', target: 15 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: 'avinash@finpay.io', password: 'FinPay2026!' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  check(loginRes, { 'login succeeded': (r) => r.status === 200 });
  return { token: loginRes.json('token') };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.token}`,
  };

  const accountsRes = http.get(`${BASE_URL}/api/accounts`, { headers });
  check(accountsRes, {
    'GET /api/accounts status 200': (r) => r.status === 200,
  });

  const gqlRes = http.post(
    `${BASE_URL}/graphql`,
    JSON.stringify({ query: '{ accounts { id balance } }' }),
    { headers }
  );
  check(gqlRes, {
    'POST /graphql status 200': (r) => r.status === 200,
  });

  sleep(0.5);
}
