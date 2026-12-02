import http from 'k6/http';
import { check, sleep } from 'k6';
import { uuidv4 } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

/**
 * Staged Load Test for Crystal Tours & Travels (STAGING ONLY — NEVER RUN AGAINST PRODUCTION).
 * Stages: 10 -> 25 -> 50 simulated concurrent users.
 *
 * Usage:
 *   k6 run -e BASE_URL=https://staging.example.workers.dev load/staging-smoke.js
 */
export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '45s', target: 25 },
    { duration: '45s', target: 50 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<1500'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function stagingSmokeTest() {
  const homeRes = http.get(`${BASE_URL}/`);
  check(homeRes, { 'home 200': (r) => r.status === 200 });

  const contentRes = http.get(`${BASE_URL}/api/public/content`);
  check(contentRes, { 'public content 200': (r) => r.status === 200 });

  const vehiclesRes = http.get(`${BASE_URL}/api/public/vehicles`);
  check(vehiclesRes, { 'public vehicles 200': (r) => r.status === 200 });

  if (__ITER % 5 === 0) {
    const payload = JSON.stringify({
      fullName: `Load Test User ${__VU}`,
      phone: `98000${String((__VU * 1000 + __ITER) % 100000).padStart(5, '0')}`,
      tripType: 'LOCAL',
      pickupAddress: 'Bhawani Peth, Pune',
      destAddress: 'Pune Railway Station',
      pickupAt: '2028-12-10T10:00:00+05:30',
      passengers: 2,
    });

    const bookingRes = http.post(`${BASE_URL}/api/bookings`, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': uuidv4(),
      },
    });

    check(bookingRes, {
      'booking created or rate-limited cleanly': (r) =>
        r.status === 201 || r.status === 200 || r.status === 429,
    });
  }

  sleep(1);
}
