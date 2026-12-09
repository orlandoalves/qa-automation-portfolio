import http from 'k6/http';
import { check, group, sleep } from 'k6';

// Load test for the public restful-booker demo API.
// Keep the load small: this is a shared practice API, not our own system.
const BASE_URL = __ENV.API_BASE_URL || 'https://restful-booker.herokuapp.com';

export const options = {
  scenarios: {
    browse_and_book: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 5 },
        { duration: '40s', target: 5 },
        { duration: '10s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{name:list}': ['p(95)<1500'],
    'http_req_duration{name:create}': ['p(95)<2000'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  group('list bookings', () => {
    const res = http.get(`${BASE_URL}/booking`, { tags: { name: 'list' } });
    check(res, {
      'list: status 200': (r) => r.status === 200,
      'list: returns an array': (r) => Array.isArray(r.json()),
    });
  });

  group('create and read a booking', () => {
    const payload = JSON.stringify({
      firstname: 'k6',
      lastname: `load-${__VU}-${__ITER}`,
      totalprice: 300,
      depositpaid: true,
      bookingdates: { checkin: '2026-12-20', checkout: '2026-12-22' },
    });
    const params = { headers: { 'Content-Type': 'application/json', Accept: 'application/json' } };

    const created = http.post(`${BASE_URL}/booking`, payload, { ...params, tags: { name: 'create' } });
    const ok = check(created, {
      'create: status 200': (r) => r.status === 200,
      'create: has bookingid': (r) => r.json('bookingid') > 0,
    });

    if (ok) {
      const id = created.json('bookingid');
      const read = http.get(`${BASE_URL}/booking/${id}`, { ...params, tags: { name: 'read' } });
      check(read, { 'read: status 200': (r) => r.status === 200 });
    }
  });

  sleep(1);
}
