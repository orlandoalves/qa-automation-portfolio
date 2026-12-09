import { test, expect, type APIRequestContext } from '@playwright/test';

// Public demo API: https://restful-booker.herokuapp.com (credentials are published for practice)
const ADMIN = {
  username: process.env.API_USER ?? 'admin',
  password: process.env.API_PASSWORD ?? 'password123',
};

interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

const newBooking = (): Booking => ({
  firstname: 'Orlando',
  lastname: `QA-${Date.now()}`,
  totalprice: 450,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-20', checkout: '2026-12-27' },
  additionalneeds: 'Breakfast',
});

async function getToken(request: APIRequestContext): Promise<string> {
  const res = await request.post('/auth', { data: ADMIN });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.token, 'auth should return a token').toBeTruthy();
  return body.token as string;
}

function expectBookingShape(b: Booking): void {
  expect(typeof b.firstname).toBe('string');
  expect(typeof b.lastname).toBe('string');
  expect(typeof b.totalprice).toBe('number');
  expect(typeof b.depositpaid).toBe('boolean');
  expect(b.bookingdates.checkin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(b.bookingdates.checkout).toMatch(/^\d{4}-\d{2}-\d{2}$/);
}

test.describe.serial('Booking API - full CRUD flow', () => {
  let bookingId: number;
  let token: string;
  const payload = newBooking();

  test.beforeAll(async ({ request }) => {
    token = await getToken(request);
  });

  test('health check responds', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });

  test('creates a booking and returns it with an id', async ({ request }) => {
    const start = Date.now();
    const res = await request.post('/booking', { data: payload });
    const elapsed = Date.now() - start;

    expect(res.status()).toBe(200);
    expect(elapsed, 'response time budget').toBeLessThan(5000);

    const body = await res.json();
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking).toEqual(payload);
    expectBookingShape(body.booking);
    bookingId = body.bookingid;
  });

  test('reads the created booking', async ({ request }) => {
    const res = await request.get(`/booking/${bookingId}`);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(payload);
  });

  test('finds the booking by name filter', async ({ request }) => {
    const res = await request.get('/booking', {
      params: { firstname: payload.firstname, lastname: payload.lastname },
    });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingId);
  });

  test('rejects update without authentication', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, { data: { ...payload, totalprice: 1 } });
    expect(res.status()).toBe(403);
  });

  test('partially updates the booking with a token', async ({ request }) => {
    const res = await request.patch(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: { totalprice: 500, additionalneeds: 'Late checkout' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.totalprice).toBe(500);
    expect(body.additionalneeds).toBe('Late checkout');
    expect(body.firstname).toBe(payload.firstname);
  });

  test('deletes the booking and it is no longer found', async ({ request }) => {
    const del = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(del.status()).toBe(201);

    const get = await request.get(`/booking/${bookingId}`);
    expect(get.status()).toBe(404);
  });
});

test('auth rejects invalid credentials', async ({ request }) => {
  const res = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ reason: 'Bad credentials' });
});
