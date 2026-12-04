import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const searchDuration = new Trend('search_req_duration', true);

export const options = {
  stages: [
    { duration: '10s', target: 100 },
    { duration: '30s', target: 100 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    search_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:4000';

const SEARCH_QUERIES = [
  'q=Systems&page=1&pageSize=10',
  'q=Clean&page=1&pageSize=10',
  'q=Algorithms&page=1&pageSize=10',
  'q=Database&available=true&page=1&pageSize=10',
  'q=Security&sort=year&page=1&pageSize=10',
  'q=Khoa%20hoc&page=1&pageSize=10',
  'category=Software%20Engineering&page=1&pageSize=10',
  'category=Databases&available=true&sort=title&page=1&pageSize=10',
];

export default function () {
  const query = SEARCH_QUERIES[(__VU + __ITER) % SEARCH_QUERIES.length];
  const res = http.get(`${BASE_URL}/api/books?${query}`, {
    tags: { name: 'GET /api/books' },
  });

  searchDuration.add(res.timings.duration);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'returns items array': (r) => {
      try {
        const body = r.json();
        return Array.isArray(body?.items) && typeof body?.pagination?.total === 'number';
      } catch {
        return false;
      }
    },
  });

  sleep(0.1);
}
