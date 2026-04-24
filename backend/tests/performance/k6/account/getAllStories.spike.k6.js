import http from 'k6/http';
import { check, sleep } from 'k6';

const API_URL = __ENV.API_URL || 'http://localhost:3000';
const ACCOUNT_IDS = [1, 2, 3, 4, 5];

export const options = {
  stages: [
    { duration: '20s', target: 400 },
    { duration: '20s', target: 400 },

    { duration: '10s', target: 1000 },
    { duration: '20s', target: 1000 },
    { duration: '10s', target: 400 },
    { duration: '20s', target: 400 },

    { duration: '10s', target: 4600 },
    { duration: '20s', target: 4600 },
    { duration: '10s', target: 400 },
    { duration: '20s', target: 400 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
};

export default function () {
  const accountId =
    ACCOUNT_IDS[Math.floor(Math.random() * ACCOUNT_IDS.length)];

  const res = http.get(`${API_URL}/api/account/${accountId}/story`);

  check(res, {
    'status is 2xx': (r) => Math.floor(r.status / 100) === 2,
  });

  sleep(Math.random() * 5);
}
